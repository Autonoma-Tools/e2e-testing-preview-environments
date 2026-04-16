# E2E Testing on Preview Environments: The 4-Step Loop

Companion code for the Autonoma blog post 'E2E Testing on Preview Environments: The 4-Step Loop'. Production-ready GitHub Actions workflows for Playwright and Cypress that close the Preview Test Loop (Trigger → Execute → Report → Gate), Playwright configs for both standard and Deployment-Protection-enabled Vercel projects, and a zero-dependency Node script for triggering Autonoma runs on non-Vercel providers.

> Companion code for the Autonoma blog post: **[E2E Testing on Preview Environments: The 4-Step Loop](https://getautonoma.com/blog/e2e-testing-preview-environments)**

## Requirements

Node.js 20+. A GitHub repo with a deployment provider that emits GitHub deployment_status events (Vercel, Netlify, Cloudflare Pages, Render, Railway). Playwright or Cypress installed as dev dependencies in your app repo (pnpm add -D @playwright/test or npm install --save-dev cypress). Optional: Vercel Pro plan if Deployment Protection is enabled and you need Protection Bypass for Automation. Optional: Cypress Cloud subscription and CYPRESS_RECORD_KEY for parallelization.

## Quickstart

```bash
git clone https://github.com/Autonoma-Tools/e2e-testing-preview-environments.git
cd e2e-testing-preview-environments
Copy the workflow YAML into .github/workflows/ in your app repo. Add the required secrets (PLAYWRIGHT_TEST_USER_EMAIL, PLAYWRIGHT_TEST_USER_PASSWORD, VERCEL_AUTOMATION_BYPASS_SECRET if Deployment Protection is enabled, AUTONOMA_API_KEY for the Autonoma trigger path). Open a PR — the workflow fires automatically on every successful preview deployment and gates the merge on the E2E result.
```

## Project structure

```
.
├── .github/
│   └── workflows/
│       ├── e2e-preview.yml              # Playwright workflow (deployment_status trigger)
│       └── e2e-cypress-preview.yml      # Cypress workflow (deployment_status trigger)
├── examples/
│   └── trigger-autonoma-example.sh      # CLI wrapper for the Autonoma trigger script
├── scripts/
│   └── trigger-autonoma.js              # Zero-dep Node script for non-Vercel providers
├── playwright.config.ts                 # Standard Playwright config (env-based baseURL)
├── playwright.config.bypass.ts          # Variant with Vercel Deployment Protection bypass
├── package.json
├── LICENSE
└── README.md
```

- `.github/workflows/` — drop-in GitHub Actions workflows for Playwright and Cypress.
- `scripts/` — provider-agnostic helpers (Autonoma API trigger) for non-Vercel CI pipelines.
- `examples/` — runnable examples you can execute as-is.

## About

This repository is maintained by [Autonoma](https://getautonoma.com) as reference material for the linked blog post. Autonoma builds autonomous AI agents that plan, execute, and maintain end-to-end tests directly from your codebase.

If something here is wrong, out of date, or unclear, please [open an issue](https://github.com/Autonoma-Tools/e2e-testing-preview-environments/issues/new).

## License

Released under the [MIT License](./LICENSE) © 2026 Autonoma Labs.
