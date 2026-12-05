# Pathway: OAuth launch planner

A focused take-home slice for developers planning a provider OAuth integration. It answers three questions early: what work is involved, what external review can delay launch, and what to do next.

## The OAuth setup in one picture

An OAuth app is the developer's registration with a provider. It tells the provider which integration is asking for access and where to send users back. Each user then connects their own provider account and grants the permissions they approve.

```mermaid
sequenceDiagram
    actor Developer
    participant Pathway as Pathway guide
    participant Console as Provider developer console
    actor User
    participant App as Your integration
    participant API as Provider API

    Developer->>Pathway: Enter app name or website and intended features
    Pathway-->>Developer: Research docs, steps, likely effort, blockers, and sources
    Developer->>Console: Register OAuth app and set redirect URL and permissions
    Developer->>App: Build the connect button and callback handling
    User->>App: Choose Connect provider
    App->>API: Send user to provider authorization page
    API-->>User: Show requested permissions and ask for consent
    User->>API: Approve or deny access
    API-->>App: Return authorization code to the registered redirect URL
    App->>API: Exchange code securely and request approved data
    API-->>App: Return data allowed by the user's permissions
    opt Public directory listing requires review
        Developer->>Console: Submit listing and any required review materials
        Console-->>Developer: Review decision and any requested changes
    end
```

Pathway helps the developer plan and verify the setup. The developer creates the OAuth app and handles provider-account actions; users authorize their own connections in the finished integration. A provider may let an app connect and test before requiring a separate review for public distribution.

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
- **Make unfamiliar-provider research observable.** Enter a provider name or public app website and a use case. A website URL starts by checking same-provider developer/docs links; a docs URL is scanned directly; name-only research searches public results and shows alternate candidates. The selected page and up to four relevant same-host pages are scanned. A small fallback list covers common providers if search blocks automated requests. Confirm the chosen page is official. Linked excerpts support the guide, unsupported claims stay unknown, and conflicting timeline statements are flagged.
- **Map a feature to scopes where evidence is strong.** The Slack guide lets a developer select common features and see related scopes, plain-language explanations, and official scope references. This is intentionally a small checked example; unknown providers do not receive invented exact scopes.
- **Make failure testing part of the plan.** Every guide now includes a checklist for exact redirect matching, state/PKCE, denied consent, credential handling, token expiry/revocation, scope changes, tenant/admin rules, API limits, and multi-provider identity. The OAuth security items link to RFC 9700 and RFC 7636. These are implementation checks, not claims that every provider supports identical behavior.
- **Show related permission evidence without pretending keyword overlap proves a scope.** Live research compares the stated use case with permission statements from the scanned docs, links the matching passages, and shows permission-like identifiers if the page explicitly contains them. The developer still confirms an exact permission against the API method they will call.
- **Separate pilot from public distribution.** The Slack guide shows workspace testing separately from Marketplace review so OAuth installation is not confused with directory approval.
- **Keep a shareable project snapshot.** Checklist completion and step owners save in browser storage. Share links include the current snapshot so a teammate can open it. There is no account-based, live team sync.
- **Show source freshness.** Guides display their last checked date, mark material older than 90 days, and provide an on-demand source comparison for linked pages. The first check saves a text fingerprint on that device; later checks show changed or unchanged page text. The live scan flags differing timeline values for human review. Neither is continuous policy monitoring.
- **Make the handoff explicit.** Pathway researches public pages and prepares checklist guidance. The developer signs into the provider console, creates and configures the OAuth client, tests the integration, and submits any required review. Pathway does not create provider apps or handle credentials.
- **Avoid collecting credentials.** The guide builder never asks for OAuth client secrets, account passwords, or test credentials.

## Demonstration paths

1. **Google Drive:** choose exact API scopes; sensitive/restricted scopes can require review, and restricted server-side data can trigger a separate security assessment.
2. **Slack:** OAuth setup can be piloted as an unlisted app; Marketplace distribution requires usage and readiness prerequisites plus a multi-stage review.
3. **Notion:** public OAuth can be set up and used without Marketplace submission; Marketplace listing is a distinct optional path.
4. **Unfamiliar provider:** choose **Build a guide**, enter a provider name or public app website and use case. For a website, watch Pathway find likely developer documentation; for a name, inspect provider-name search candidates. Confirm the selected source and inspect cited excerpts and unknowns. Paste a public docs URL if discovery misses it.

## Evidence and corrections

See [evidence.md](evidence.md) for source checks, important corrections, and remaining unknowns.

## Limitations

- The live guide builder is a small retrieval-and-extraction agent, not an LLM. Search results and discovered website links are candidates, not proof of official ownership; confirm the selected provider docs page. Search providers can block automated requests, especially from serverless hosts; paste the official URL when this happens. It reads at most five public pages, follows relevant links on the same host, and uses simple text patterns; it can miss requirements, misread context, or extract a statement that needs qualification. Read the linked source before relying on a claim.
- The hands-on estimate for an unfamiliar app is a low-confidence planning heuristic. A timeline is shown only when matching text is found in scanned pages; absence of a quote does not mean no review or waiting period exists.
- This is a working prototype, not a production service. It has no authentication, shared server-side guide storage, assignments/notifications across teammates, scheduled source monitoring, provider support integrations, or robust evaluation suite. Saved guides, checklist state, and owners use local browser storage; share links send a snapshot in the URL. Do not put sensitive data in the use-case field.
- The ready-to-use library currently contains three evidence-checked provider guides (Google Drive, Slack, and Notion), not 100. Expanding to 100 requires maintaining 100 reviewed source sets; the unfamiliar-provider flow is the live fallback and does not pretend to fill that library.
- Exact feature-to-scope mapping is currently verified only for a few common Slack bot actions. The generic live researcher extracts permission-related text but does not safely infer exact scope names from arbitrary use cases.
- The generic use-case comparison is lexical evidence ranking, not semantic understanding. A matching sentence can be incidental; no match means only that the scanned pages did not contain matching wording. Always open the source and verify API-method permissions.
- Source comparisons are manual, local to the current browser, and based on cleaned page text. A changed page does not necessarily mean a policy changed; inspect it. Inaccessible pages remain unverified. There is no scheduled monitoring or change notification.
- Fixed guides cover one typical path each. Google requirements depend on exact scopes, user type, exceptions, and data flow. Slack's review timeline and current submission criteria can change. Marketplace eligibility and approval remain provider decisions.
- Hands-on estimates are directional estimates for a small first integration, not commitments. Provider-published review estimates are shown separately.
- Custom drafts are saved in local browser storage. A share link includes the app name, docs URL, and stated use case in its query string so another browser can reopen the draft; avoid putting sensitive information in that use case field.
