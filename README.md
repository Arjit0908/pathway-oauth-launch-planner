# Pathway: OAuth launch planner

A focused take-home slice for developers planning a provider OAuth integration. It answers the early launch questions: what work is involved, what external review can delay launch, what to do next, and which facts have evidence.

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

The five built-in provider guides are static. Live research, private team rooms, and scheduled monitoring need the Vercel server and a connected private Blob store; the deployed project is configured for this. The scheduled check runs daily at 08:00 UTC.

```sh
npm install
npm run dev
```

Open the local URL printed by Vercel. Live documentation research needs no API key. For local private rooms and monitor status, connect a private Vercel Blob store and pull environment variables with the Vercel CLI; never commit `.env.local`. Static hosting shows only the curated guides.

## Publish

- **Live demo:** [pathway-oauth-launch-planner.vercel.app](https://pathway-oauth-launch-planner.vercel.app). Vercel is connected to this repository and deploys updates from `main`.
- **Source:** [Arjit0908/pathway-oauth-launch-planner](https://github.com/Arjit0908/pathway-oauth-launch-planner).
- **GitHub Pages:** the Actions workflow and Pages source are configured. GitHub Pages can host a static snapshot, but it cannot run the live research, private room, or scheduled source-check API. Use Vercel for the complete demo. No credentials or secrets belong in the repository.

## Product decisions

- **Start with the launch path, not OAuth code samples.** A builder deciding whether to support an app needs to know launch effort, waiting time, approval gates, and the immediate next action before implementation details.
- **Make work and waiting separate.** The time estimates distinguish hands-on setup from provider review. They are ranges/planning estimates, not service guarantees.
- **Show distribution choices.** Slack Marketplace listing and Notion Marketplace discovery are separate from OAuth authorization. Google requirements depend on scopes and data handling.
- **Treat evidence as part of the guide.** Each of the five fixed guides links to official documentation and states its checked facts and limits. Google Drive is scope-dependent; Trello preserves the conflict between two official review timelines.
- **Make unfamiliar-provider research observable.** Enter a provider name or public app website and a use case. A website URL starts by checking same-provider developer/docs links; a docs URL is scanned directly; name-only research searches public results and shows alternate candidates. The selected page and up to four relevant same-host pages are scanned. A small fallback list covers common providers if search blocks automated requests. Confirm the chosen page is official. Linked excerpts support the guide, unsupported claims stay unknown, and conflicting timeline statements are flagged.
- **Map a feature to scopes where evidence is strong.** The Slack guide lets a developer select common features and see related scopes, plain-language explanations, and official scope references. This is intentionally a small checked example; unknown providers do not receive invented exact scopes.
- **Make failure testing part of the plan.** Every guide now includes a checklist for exact redirect matching, state/PKCE, denied consent, credential handling, token expiry/revocation, scope changes, tenant/admin rules, API limits, and multi-provider identity. The OAuth security items link to RFC 9700 and RFC 7636. These are implementation checks, not claims that every provider supports identical behavior.
- **Put the launch decision first.** A compact guide summary shows whether a pilot can start, what public distribution changes, the main blocker, the next action, and how much confidence to place in the evidence. Unfamiliar-app research stays labeled unreviewed and unknowns stay explicit.
- **Show related permission evidence without pretending keyword overlap proves a scope.** Live research compares the stated use case with permission statements from the scanned docs, links the matching passages, and shows permission-like identifiers if the page explicitly contains them. The developer still confirms an exact permission against the API method they will call.
- **Separate pilot from public distribution.** The Slack guide shows workspace testing separately from Marketplace review so OAuth installation is not confused with directory approval.
- **Keep a shareable project snapshot.** A private Team room stores checklist completion, OAuth checks, and owners in Vercel Blob. Invite links keep their access key in the URL fragment and sync progress between browsers. This is link-based access, not named user accounts; anyone with the invite can edit.
- **Show source freshness.** Guides display their research date and provide on-demand page comparison. A Vercel Cron job checks two official pages per curated provider daily and stores the last result privately. Changed page text is an investigation prompt, not proof that requirements changed. The live scan also flags conflicting timelines.
- **Make the handoff explicit.** Pathway researches public pages and prepares checklist guidance. The developer signs into the provider console, creates and configures the OAuth client, tests the integration, and submits any required review. Pathway does not create provider apps or handle credentials.
- **Avoid collecting credentials.** The guide builder never asks for OAuth client secrets, account passwords, or test credentials.

## Demonstration paths

1. **Google Drive:** choose exact API scopes; sensitive/restricted scopes can require review, and restricted server-side data can trigger a separate security assessment.
2. **Slack:** OAuth setup can be piloted as an unlisted app; Marketplace distribution requires usage and readiness prerequisites plus a multi-stage review.
3. **Notion:** public OAuth can be set up and used without Marketplace submission; Marketplace listing is a distinct optional path.
4. **Asana:** internal tests do not need publication; sharing across organizations or directory listing triggers a separate review path. Select task/project scopes explicitly.
5. **Trello:** choose public/confidential client and token-refresh setup. The guide highlights conflicting Atlassian Marketplace review estimates.
6. **Unfamiliar provider (live demo: Linear):** choose **Build a guide**, enter a provider name or public app website and use case. Confirm the selected source and inspect cited excerpts and unknowns. Linear’s official OAuth docs were scanned live across five pages; exact approval requirements remained unknown.
4. **Unfamiliar provider:** choose **Build a guide**, enter a provider name or public app website and use case. For a website, watch Pathway find likely developer documentation; for a name, inspect provider-name search candidates. Confirm the selected source and inspect cited excerpts and unknowns. Paste a public docs URL if discovery misses it.

## Evidence and corrections

See [evidence.md](evidence.md) for source checks, important corrections, and remaining unknowns.

## Limitations

- The live guide builder is a small retrieval-and-extraction agent, not an LLM. Search results and discovered website links are candidates, not proof of official ownership; confirm the selected provider docs page. Search providers can block automated requests, especially from serverless hosts; paste the official URL when this happens. It reads at most five public pages, follows relevant links on the same host, and uses simple text patterns; it can miss requirements, misread context, or extract a statement that needs qualification. Read the linked source before relying on a claim.
- The hands-on estimate for an unfamiliar app is a low-confidence planning heuristic. A timeline is shown only when matching text is found in scanned pages; absence of a quote does not mean no review or waiting period exists.
- This is a take-home prototype, not a production service. Team rooms use private, bearer-link access, with no named accounts, roles, individual audit history, notifications, or room recovery/administration. A team-room link grants edit access to anyone who has it. Shared storage and scheduled checks use Vercel Blob and Vercel Cron; usage and availability depend on the Vercel project. Local saved guides still use browser storage. Do not enter sensitive data in provider use cases or owner names.
- The reviewed library contains five provider guides (Google Drive, Slack, Notion, Asana, and Trello), not 100. The scope is intentionally five well-checked examples plus live research for unfamiliar apps. Each guide should be re-reviewed when daily monitoring finds a source-text change.
- Exact feature-to-scope mapping is currently verified only for a few common Slack bot actions. The generic live researcher extracts permission-related text but does not safely infer exact scope names from arbitrary use cases.
- The generic use-case comparison is lexical evidence ranking, not semantic understanding. A matching sentence can be incidental; no match means only that the scanned pages did not contain matching wording. Always open the source and verify API-method permissions.
- Scheduled monitoring covers two selected official URLs per curated provider, not every linked source or live-generated guide. It compares cleaned page text and can be blocked by provider sites; changes are not automatically interpreted and no notification is sent. Open the original page and recheck the relevant requirement.
- Fixed guides cover one typical path each. Google requirements depend on exact scopes, user type, exceptions, and data flow. Slack's review timeline and current submission criteria can change. Marketplace eligibility and approval remain provider decisions.
- Hands-on estimates are directional estimates for a small first integration, not commitments. Provider-published review estimates are shown separately.
- Custom drafts are saved in local browser storage. A share link includes the app name, docs URL, and stated use case in its query string so another browser can reopen the draft; avoid putting sensitive information in that use case field.

## Shared progress and source checks

```mermaid
flowchart LR
    Owner[Developer creates team room] --> Invite[Private invite link]
    Invite --> UI1[Teammate A browser]
    Invite --> UI2[Teammate B browser]
    UI1 --> API[Workspace API]
    UI2 --> API
    API --> Blob[(Private Vercel Blob<br/>checklist + owners + ETag)]
    Cron[Vercel Cron<br/>daily at 08:00 UTC] --> Monitor[Fetch selected official docs]
    Monitor --> Blob
    UI1 --> Status[Read last source-check report]
    Status --> Blob
```

A room link is a bearer invitation: anyone who has it can see and edit that room. It is not an account system. The app stores only checklist state and owner labels, never provider credentials. Concurrent writes use ETags so stale writes receive a conflict response. Source checks run only on the five reviewed guides, against two selected official URLs per provider; changed text asks a human to inspect the source.

For local collaboration, connect a private Blob store to the Vercel project and pull its environment values into an ignored `.env.local`. The deployed project already has a private store and a sensitive `CRON_SECRET`; neither secret is in this repository. GitHub Pages can show the static guide shell but cannot run these APIs or the cron schedule.
