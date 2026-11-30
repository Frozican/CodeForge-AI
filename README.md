# CodeForge AI

A GitHub Pages frontend starter for an AI software engineer that inspects a repository, generates multi-file changes, and can create a branch and pull request.

## Architecture
- Static frontend (GitHub Pages)
- Cloudflare Worker AI proxy (API key stored as a Worker secret)
- GitHub REST API for repository inspection and branch/commit/PR creation

## Deploy the frontend
Push the root files to a repository and enable GitHub Pages for the branch/root.

## Deploy the AI Worker
Install Wrangler and log into Cloudflare:
```sh
cd worker
npm install -g wrangler
wrangler login
wrangler secret put AI_API_KEY
wrangler deploy
```
Store the provider key as a Worker secret only. Never put it in frontend files or wrangler.toml.
Paste the deployed Worker URL into CodeForge Settings.

## GitHub access
This starter uses a GitHub token held in browser session storage. Use a fine-grained token limited to the target repository and minimum Contents and Pull Requests permissions. A production deployment should use a GitHub App and server-side installation-token exchange.

## Flow
1. Configure backend, token, repository and base branch.
2. Describe a task.
3. CodeForge reads project text files.
4. The AI proposes complete file changes.
5. Review the changes and create a branch and PR.

## Limitations
- Early prototype; parser expects fenced blocks labelled file: path.
- Binary and large files are skipped.
- The model does not execute tests.
- Review generated changes before merging.
- GitHub Pages cannot securely access GitHub Actions secrets.
- Worker needs rate limiting, authentication and origin restrictions before production use.
- Session storage is not a full security boundary.
