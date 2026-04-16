#!/usr/bin/env node
// Trigger an Autonoma E2E run against any preview URL.
//
// Use this from CI when your deployment provider isn't Vercel and therefore
// can't use the GitHub Actions workflow's deployment_status pattern directly
// -- for example, Netlify preview builds, custom Render/Railway pipelines,
// or Kubernetes ephemeral namespaces.
//
// Example GitHub Actions step (wires env vars from secrets + the deploy
// target URL from the upstream job):
//
//   - name: Trigger Autonoma
//     env:
//       AUTONOMA_API_KEY: ${{ secrets.AUTONOMA_API_KEY }}
//       AUTONOMA_PROJECT_ID: ${{ secrets.AUTONOMA_PROJECT_ID }}
//       PREVIEW_URL: ${{ github.event.deployment_status.target_url }}
//       COMMIT_SHA: ${{ github.event.deployment_status.sha }}
//       BRANCH: ${{ github.head_ref || github.ref_name }}
//     run: node scripts/trigger-autonoma.js
//
// Exit codes:
//   0 - all tests passed
//   1 - test run failed, timed out, or API error

const API_BASE = process.env.AUTONOMA_API_BASE || "https://api.getautonoma.com";
const POLL_INTERVAL_MS = 10_000;
const OVERALL_TIMEOUT_MS = 20 * 60 * 1000; // 20 minutes

function die(message) {
  console.error(`[trigger-autonoma] ${message}`);
  process.exit(1);
}

function requireEnv(name) {
  const value = process.env[name];
  if (!value) die(`Missing required env var: ${name}`);
  return value;
}

async function triggerRun({ apiKey, projectId, previewUrl, commitSha, branch }) {
  const response = await fetch(`${API_BASE}/v1/runs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      project_id: projectId,
      preview_url: previewUrl,
      commit_sha: commitSha,
      branch,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    die(`Failed to create run: ${response.status} ${response.statusText}\n${body}`);
  }

  const data = await response.json();
  if (!data.run_id) die(`API response missing run_id: ${JSON.stringify(data)}`);
  return data.run_id;
}

async function fetchStatus({ apiKey, runId }) {
  const response = await fetch(`${API_BASE}/v1/runs/${runId}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!response.ok) {
    const body = await response.text();
    die(`Failed to fetch run status: ${response.status} ${response.statusText}\n${body}`);
  }
  return response.json();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const apiKey = requireEnv("AUTONOMA_API_KEY");
  const projectId = requireEnv("AUTONOMA_PROJECT_ID");
  const previewUrl = requireEnv("PREVIEW_URL");
  const commitSha = process.env.COMMIT_SHA || "";
  const branch = process.env.BRANCH || "";

  console.log(`[trigger-autonoma] Creating run against ${previewUrl}`);
  const runId = await triggerRun({ apiKey, projectId, previewUrl, commitSha, branch });
  console.log(`[trigger-autonoma] Created run ${runId}. Polling every ${POLL_INTERVAL_MS / 1000}s...`);

  const deadline = Date.now() + OVERALL_TIMEOUT_MS;
  let lastStatus = "";

  while (Date.now() < deadline) {
    const run = await fetchStatus({ apiKey, runId });
    if (run.status !== lastStatus) {
      console.log(`[trigger-autonoma] status=${run.status}`);
      lastStatus = run.status;
    }

    if (run.status === "complete") {
      const failed = run.failed_tests ?? 0;
      const passed = run.passed_tests ?? 0;
      console.log(`[trigger-autonoma] Run complete. passed=${passed} failed=${failed}`);
      if (run.report_url) console.log(`[trigger-autonoma] Report: ${run.report_url}`);
      process.exit(failed === 0 ? 0 : 1);
    }

    if (run.status === "failed" || run.status === "error" || run.status === "canceled") {
      console.error(`[trigger-autonoma] Run ended with status=${run.status}`);
      if (run.error_message) console.error(`[trigger-autonoma] ${run.error_message}`);
      if (run.report_url) console.error(`[trigger-autonoma] Report: ${run.report_url}`);
      process.exit(1);
    }

    await sleep(POLL_INTERVAL_MS);
  }

  die(`Timed out after ${OVERALL_TIMEOUT_MS / 1000}s waiting for run ${runId}`);
}

main().catch((err) => {
  die(err?.stack || err?.message || String(err));
});
