# CodeForge AI

CodeForge is a repository-aware coding-agent prototype for GitHub Pages. It uses a Cloudflare Worker as its AI proxy, provides iterative file-context tools, proposes multi-file changes, and creates a review PR.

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
Install Wrangler, authenticate, configure the provider key, and deploy:
```sh
cd worker
npm install -g wrangler
wrangler login
wrangler secret put AI_API_KEY
wrangler deploy
```
Configure the Worker URL in the frontend.

## Optional sandbox runner prototype
The runner files in `runner/` are an experimental, separate Docker-based service. They are **not yet wired into the Worker agent loop** and should not be exposed publicly. It uses Docker containers without network access, with CPU/memory/time limits. Mounting the Docker socket is a high-privilege operation; deploy it only on a dedicated host and never on a machine containing sensitive data. It requires Docker and a secret RUNNER_TOKEN. Before production, add authenticated access, request allowlists, origin protections, resource cleanup and a hardened isolation boundary.

## GitHub token
Use a fine-grained token restricted to the repository, with the minimum permissions required for Contents and Pull Requests. It is stored in browser session storage in this prototype; this is not a secure boundary. Consider revoking it after use.

## Limitations
- The agent only sees files supplied in the context snapshot.
- It does not have a general-purpose terminal connected yet; the runner prototype is not integrated.
- No live IDE, debugger, browser automation, package installation or networked execution.
- Review generated changes and run tests yourself.
- Worker authentication, rate limiting and restricted origins are needed before production.
