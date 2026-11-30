# CodeForge AI

CodeForge is a GitHub Pages coding-agent prototype: inspect a repository, ask an AI to implement a task across files, review editable proposed changes, then create a branch and pull request.

## Features
- Repository context inspection through GitHub API
- Iterative tool-driven agent workflow (file listing, reading and text search)\n- AI-generated multi-file implementation proposals
- Review/edit proposed file contents and choose which files to include
- Branch + pull-request workflow (never writes directly to the base branch)
- Cloudflare Worker proxy keeps the AI provider key server-side
- GitHub Actions deploys the static frontend to Pages and checks JS syntax

## Deploy the frontend
1. Open **Settings → Pages** in this repository.
2. Select **GitHub Actions** as the deployment source.
3. Push to `main` or run **Deploy CodeForge AI to GitHub Pages** manually from the Actions tab.
4. The deployed page should be available at the repository's GitHub Pages URL.

## Deploy the AI Worker
Install Wrangler and log into Cloudflare:
```sh
cd worker
npm install -g wrangler
wrangler login
wrangler secret put AI_API_KEY
wrangler deploy
```
Keep provider credentials in Worker secrets, never in the frontend or repository. Enter the deployed Worker URL in CodeForge Settings.

## GitHub permissions
Use a fine-grained personal access token limited to this repository with Contents read/write and Pull requests read/write. This starter stores it in browser session storage. A production version should use a GitHub App and server-side installation-token exchange.

## Usage
1. Configure the Worker URL, GitHub token, repository and base branch.
2. Describe a task.
3. CodeForge inspects repository files and sends relevant context to the AI.
4. Review the proposed files, edit them in the review UI, and select files to include.
5. Create a separate branch and PR, then run tests and review the diff before merging.

## Actions workflows
- **Deploy CodeForge AI to GitHub Pages** deploys the root static site on pushes to `main`.
- **CodeForge checks** validates JS syntax and required files on pushes and pull requests.

## Limitations and security
- This is a prototype, not a fully autonomous secure coding environment.
- The model does not execute tests, build projects or run generated code; its agent tools operate on the supplied text context only.
- Repository text and AI output should be treated as untrusted. Carefully review all generated changes.
- Binary and large files are skipped during context gathering.
- GitHub token session storage is not a security boundary; use a narrowly scoped token and revoke it when finished.
- Worker endpoint needs authentication, rate limiting and restricted origins before production use.
