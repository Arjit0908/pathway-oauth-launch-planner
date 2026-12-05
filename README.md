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
- **Make unfamiliar-provider research observable.** Enter a provider name and use case; Pathway searches public results, shows the selected page and alternate candidates, then scans it and up to four relevant same-host links. A small fallback list covers common providers if search blocks automated requests. Confirm the chosen page is official, or paste the right URL. It displays linked excerpts, keeps unsupported claims unknown, and warns about possible conflicting timelines.
- **Map a feature to scopes where evidence is strong.** The Slack guide lets a developer select common features and see related scopes, plain-language explanations, and official scope references. This is intentionally a small checked example; unknown providers do not receive invented exact scopes.
- **Separate pilot from public distribution.** The Slack guide shows workspace testing separately from Marketplace review so OAuth installation is not confused with directory approval.
- **Keep a shareable project snapshot.** Checklist completion and step owners save in browser storage. Share links include the current snapshot so a teammate can open it. There is no account-based, live team sync.
- **Show source freshness.** Guides display their last checked date, mark material older than 90 days, and rescan custom docs on request. The live scan flags differing timeline values for human review; this is a heuristic, not continuous policy monitoring.
- **Avoid collecting credentials.** The guide builder never asks for OAuth client secrets, account passwords, or test credentials.

## Demonstration paths

1. **Google Drive:** choose exact API scopes; sensitive/restricted scopes can require review, and restricted server-side data can trigger a separate security assessment.
2. **Slack:** OAuth setup can be piloted as an unlisted app; Marketplace distribution requires usage and readiness prerequisites plus a multi-stage review.
3. **Notion:** public OAuth can be set up and used without Marketplace submission; Marketplace listing is a distinct optional path.
4. **Unfamiliar provider:** choose **Build a guide**, enter a provider name and use case, and leave the docs URL blank to see provider-name discovery. Confirm the selected docs candidate and inspect the cited excerpts and unknowns. Paste the official URL if discovery misses it.

## Evidence and corrections

See [evidence.md](evidence.md) for source checks, important corrections, and remaining unknowns.

## Limitations

- The live guide builder is a small retrieval-and-extraction agent, not an LLM. Search results and fallback links are candidates, not proof of official ownership; confirm the selected provider docs page. Search providers can block automated requests, especially from serverless hosts; paste the official URL when this happens. It reads at most five public pages, follows relevant links on the same host, and uses simple text patterns; it can miss requirements, misread context, or extract a statement that needs qualification. Read the linked source before relying on a claim.
- The hands-on estimate for an unfamiliar app is a low-confidence planning heuristic. A timeline is shown only when matching text is found in scanned pages; absence of a quote does not mean no review or waiting period exists.
- This is a working prototype, not a production service. It has no authentication, shared server-side guide storage, assignments/notifications across teammates, scheduled source monitoring, provider support integrations, or robust evaluation suite. Saved guides, checklist state, and owners use local browser storage; share links send a snapshot in the URL. Do not put sensitive data in the use-case field.
- The ready-to-use library currently contains three evidence-checked provider guides (Google Drive, Slack, and Notion), not 100. Expanding to 100 requires maintaining 100 reviewed source sets; the unfamiliar-provider flow is the live fallback and does not pretend to fill that library.
- Exact feature-to-scope mapping is currently verified only for a few common Slack bot actions. The generic live researcher extracts permission-related text but does not safely infer exact scope names from arbitrary use cases.
- Freshness dates and age warnings do not detect changes on their own. Rechecking is manual; possible conflicts are pattern-based flags that need a human to inspect the source context.
- Fixed guides cover one typical path each. Google requirements depend on exact scopes, user type, exceptions, and data flow. Slack's review timeline and current submission criteria can change. Marketplace eligibility and approval remain provider decisions.
- Hands-on estimates are directional estimates for a small first integration, not commitments. Provider-published review estimates are shown separately.
- Custom drafts are saved in local browser storage. A share link includes the app name, docs URL, and stated use case in its query string so another browser can reopen the draft; avoid putting sensitive information in that use case field.
