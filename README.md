# CodeForge AI

CodeForge is evolving toward a multi-step repository coding agent. The Worker agent now has an iterative inspect/search/read/self-review/submit workflow and submits complete file replacements for a human review stage. It still cannot run a terminal or tests in the current deployment.

CodeForge is a repository-aware coding-agent prototype for GitHub Pages. It uses a Cloudflare Worker as its AI proxy, provides iterative file-context tools, proposes multi-file changes, and creates a review PR.

## Agent workflow
- Multi-round model tool calls instead of a single response
- Repository path listing, file reading and literal search tools
- Plan, implementation, self-review and final submission stages
- Reviewable file replacements with a PR-oriented workflow
- Context snapshot prioritizes likely project entry points and excludes common generated/lock files

## Current agent capabilities
- Snapshot-based repository context reading and literal search
- Tool-call iteration and task planning
- Complete multi-file proposals and review
- PR-based change workflow
- Cloudflare Worker keeps provider key server-side

## Deploy the static frontend
1. Open **Settings → Pages** and select GitHub Actions.
2. Push to main or manually run the Pages workflow.
3. Pages publishes the static frontend.

## AI Worker
### No personal AI key mode (Workers AI)

The Worker is configured with the Cloudflare Workers AI binding. In this mode, the end user does not enter a model API key. You still need to deploy the Worker from a Cloudflare account with Workers AI available:

```sh
cd worker
npm install -g wrangler
wrangler login
wrangler deploy
```

Then set the deployed Worker URL in CodeForge Settings. No `AI_API_KEY` secret is required for this mode.

### Optional external provider

If you want to use an external provider instead, configure the Worker secret `AI_API_KEY` and the model/endpoint variables. Keep secrets out of the repository.

### GitHub Actions deployment

The workflow `.github/workflows/deploy-worker.yml` deploys the Worker when Worker files change or when manually triggered. Configure repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` first. The first deployment still requires an authorized Cloudflare account.

## Optional sandbox runner prototype
The runner files in `runner/` are an experimental, separate Docker-based service. They are **not yet wired into the Worker agent loop** and should not be exposed publicly. It uses Docker containers without network access, with CPU/memory/time limits. Mounting the Docker socket is a high-privilege operation; deploy it only on a dedicated host and never on a machine containing sensitive data. It requires Docker and a secret RUNNER_TOKEN. Before production, add authenticated access, request allowlists, origin protections, resource cleanup and a hardened isolation boundary.

## GitHub authorization
The current prototype still uses a manually supplied GitHub token. A true OAuth/device authorization flow requires configuring a GitHub OAuth App (including its public client ID and authorization settings); it is not implemented yet. Do not treat browser session storage as a secure token vault.

## Limitations
- The agent only sees files supplied in the context snapshot (currently a capped, prioritized snapshot).
- It does not have a general-purpose terminal connected yet; the runner prototype is not integrated.
- No live IDE, debugger, browser automation, package installation or networked execution.
- Review generated changes and run tests yourself.
- Worker authentication, rate limiting and restricted origins are needed before production.
