# Pathway: OAuth launch planner

A focused take-home slice for developers planning a provider OAuth integration. It answers three questions early: what work is involved, what external review can delay launch, and what to do next.

## Run locally

The built-in provider guides are static. The unfamiliar-provider live research route needs the Vercel development server because it fetches public documentation on the server side.

```sh
npm install
npm run dev
```

Open the local URL printed by Vercel. No API key or OAuth credentials are needed. If you only want to view the fixed guides, you can also serve the folder as static files; live research requires the API route.

## Publish

- **Live demo:** [pathway-oauth-launch-planner.vercel.app](https://pathway-oauth-launch-planner.vercel.app). Vercel is connected to this repository and deploys updates from `main`.
- **Source:** [Arjit0908/pathway-oauth-launch-planner](https://github.com/Arjit0908/pathway-oauth-launch-planner).
- **GitHub Pages:** the Actions workflow and Pages source are configured. The current Pages run produces its artifact but the final deploy step returns “Deployment failed, try again later”; check the [Actions page](https://github.com/Arjit0908/pathway-oauth-launch-planner/actions) for status. No credentials or secrets belong in the repository.

## Product decisions

- **Start with the launch path, not OAuth code samples.** A builder deciding whether to support an app needs to know launch effort, waiting time, approval gates, and the immediate next action before implementation details.
- **Make work and waiting separate.** The time estimates distinguish hands-on setup from provider review. They are ranges/planning estimates, not service guarantees.
- **Show distribution choices.** Slack Marketplace listing and Notion Marketplace discovery are separate from OAuth authorization. Google requirements depend on scopes and data handling.
- **Treat evidence as part of the guide.** Every fixed guide links to official documentation and includes the checked facts and scope limits. Google Drive is explicitly scope-dependent.
- **Make unfamiliar-provider research observable.** Enter a public docs URL and use case. A serverless research route reads that page and up to four relevant same-host documentation links, extracts OAuth, permissions, review, security, and timeline statements, and displays short linked excerpts. The guide separates retrieved evidence from generic implementation advice and keeps missing facts unknown.
- **Avoid collecting credentials.** The guide builder never asks for OAuth client secrets, account passwords, or test credentials.

## Demonstration paths

1. **Google Drive:** choose exact API scopes; sensitive/restricted scopes can require review, and restricted server-side data can trigger a separate security assessment.
2. **Slack:** OAuth setup can be piloted as an unlisted app; Marketplace distribution requires usage and readiness prerequisites plus a multi-stage review.
3. **Notion:** public OAuth can be set up and used without Marketplace submission; Marketplace listing is a distinct optional path.
4. **Unfamiliar provider:** choose **Build a guide**, enter a provider name, use case, and public OAuth/developer docs URL. Watch the live scan, then inspect the cited excerpts and any facts the scan could not find. Without a docs URL, the app creates a clearly unverified starter checklist.

## Evidence and corrections

See [evidence.md](evidence.md) for source checks, important corrections, and remaining unknowns.

## Limitations

- The live guide builder is a small retrieval-and-extraction agent, not an LLM. It does not search the web for the correct provider page: the user supplies the docs URL. It reads at most five public pages, follows only relevant links on the same host, and uses simple text patterns; it can miss requirements, misread context, or extract a statement that needs qualification. Read the linked source before relying on a claim.
- The hands-on estimate for an unfamiliar app is a low-confidence planning heuristic. A timeline is shown only when matching text is found in scanned pages; absence of a quote does not mean no review or waiting period exists.
- This take-home is not a production service: it has no authentication, shared server-side guide storage, provider support integrations, background jobs, or robust evaluation suite. Saved guides and checklist state use the current browser's local storage. Shared draft links carry the provider name, docs URL, and stated use case in the URL; do not put sensitive data in that field.
- Fixed guides cover one typical path each. Google requirements depend on exact scopes, user type, exceptions, and data flow. Slack's review timeline and current submission criteria can change. Marketplace eligibility and approval remain provider decisions.
- Hands-on estimates are directional estimates for a small first integration, not commitments. Provider-published review estimates are shown separately.
- Custom drafts are saved in local browser storage. A share link includes the app name, docs URL, and stated use case in its query string so another browser can reopen the draft; avoid putting sensitive information in that use case field.
