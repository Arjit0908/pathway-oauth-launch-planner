# Pathway: OAuth launch planner

A focused take-home slice for developers planning a provider OAuth integration. It answers three questions early: what work is involved, what external review can delay launch, and what to do next.

## Run locally

No build step, API key, or package installation is needed. Serve this folder with any static file server, then open `index.html`. For example, from the project folder:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. The guides and custom drafts are client-side; progress and saved guides use local browser storage.

## Publish

- **GitHub Pages:** push this repository's `main` branch to GitHub, then enable GitHub Pages with **GitHub Actions** as the source. The included workflow deploys the static files on each push. No credentials or secrets belong in the repository.
- **Vercel:** import the GitHub repository into Vercel and deploy with the default static output. No build command or environment variables are needed. `vercel.json` keeps clean URLs consistent.
- Both options can serve the same source. GitHub Pages provides the repository's public demo; Vercel provides a second hosted preview.

## Product decisions

- **Start with the launch path, not OAuth code samples.** A builder deciding whether to support an app needs to know launch effort, waiting time, approval gates, and the immediate next action before implementation details.
- **Make work and waiting separate.** The time estimates distinguish hands-on setup from provider review. They are ranges/planning estimates, not service guarantees.
- **Show distribution choices.** Slack Marketplace listing and Notion Marketplace discovery are separate from OAuth authorization. Google requirements depend on scopes and data handling.
- **Treat evidence as part of the guide.** Every fixed guide links to official documentation and includes the checked facts and scope limits. Google Drive is explicitly scope-dependent.
- **Let an unfamiliar app produce a useful draft without pretending to know.** The prototype asks for a provider name, docs URL, and use case, then creates a research checklist. It marks requirements and wait times unverified and points to a documentation page or search. It does not claim to have browsed or contacted the provider.
- **Avoid collecting credentials.** The guide builder never asks for OAuth client secrets, account passwords, or test credentials.

## Demonstration paths

1. **Google Drive:** choose exact API scopes; sensitive/restricted scopes can require review, and restricted server-side data can trigger a separate security assessment.
2. **Slack:** OAuth setup can be piloted as an unlisted app; Marketplace distribution requires usage and readiness prerequisites plus a multi-stage review.
3. **Notion:** public OAuth can be set up and used without Marketplace submission; Marketplace listing is a distinct optional path.
4. **Unfamiliar provider:** use **Build a guide** or search for a name such as `Linear`. The result is a draft with unknown wait time and a list of facts to verify.

## Evidence and corrections

See [evidence.md](evidence.md) for source checks, important corrections, and remaining unknowns.

## Limitations

- This is a static front-end prototype. Unknown-provider generation is a structured research draft, not a live LLM or web-crawling agent. It does not have a provider API, an LLM key, or a background source retriever.
- Fixed guides cover one typical path each. Google requirements depend on exact scopes, user type, exceptions, and data flow. Slack's review timeline and current submission criteria can change. Marketplace eligibility and approval remain provider decisions.
- Hands-on estimates are directional estimates for a small first integration, not commitments. Provider-published review estimates are shown separately.
- Custom drafts are saved in local browser storage. A share link includes the app name, docs URL, and stated use case in its query string so another browser can reopen the draft; avoid putting sensitive information in that use case field.
- This folder is the source repository for the prototype. Hosting and a public repository URL still require a deployment/repository account and credentials supplied by the owner.
