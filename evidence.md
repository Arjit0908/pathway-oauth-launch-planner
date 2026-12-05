# Evidence review

Checked against official documentation on 5 December 2026. These checks confirm selected claims, not a complete review of each provider's policies.

## Live research sample: Asana

Submitted Asana's public OAuth documentation and the use case “read project updates and create tasks when asked” to the live guide builder. The serverless route fetched the supplied OAuth page and four relevant pages on the same developer-docs host, then returned source-linked excerpts.

- The official OAuth guide says the app must be registered, the redirect URL configured, and requested permission scopes registered in the developer console. It also says the client secret must be protected. See [Asana OAuth](https://developers.asana.com/docs/oauth).
- The live scan found the important distribution boundary: review is not required just to obtain a token or to test an internal app; Asana says review is needed to make an app available in any workspace or list it in the public app directory. See [Publish your app](https://developers.asana.com/docs/publish-your-app).
- The distribution guide says apps can be limited to a specific workspace or shared with any workspace; public apps can separately be submitted for the app directory. See [Share your app](https://developers.asana.com/docs/share-your-app).
- The scan found no review turnaround estimate. Pathway leaves external wait unknown rather than treating the page's “updated about one month ago” metadata as a review timeline.
- Limitation observed: the first extraction pass matched incidental uses of “review” (such as reviewing a user's authorized-app list) and page-update metadata as evidence. I tightened the review and timeline patterns after seeing those false positives. The extraction can still miss context; verify the linked source before acting.
- A later permission-evidence pass also surfaced an Asana paragraph about administrative use cases because it mentioned projects and tasks. I tightened this panel so a result must come from text explicitly about scopes/permissions and overlap with a resource in the stated use case, or name a permission identifier. This reduces obvious keyword noise; it still does not prove which permission an API method needs. In this Asana run, exact scope names remained unverified.

## Name-only live research sample: Trello

Submitted “Trello” without a docs URL and asked for “read boards and create cards when a user asks.” The app found Atlassian’s Trello authorization documentation, followed relevant links, and produced a live guide. It surfaced that the selected authorization page includes older OAuth material and linked documentation for Trello OAuth 2.0; exact scopes and review timing remained unconfirmed. The guide therefore asks the developer to verify the permission names and leaves the external wait as source evidence/unknown rather than recommending a made-up scope or timeline. This sample also shows why discovery candidates and source excerpts need human confirmation: provider docs can contain multiple auth generations on related pages.

- **Source:** [Trello authorization guide](https://developer.atlassian.com/cloud/trello/guides/rest-api/authorization/), [Trello OAuth 2.0 getting started](https://developer.atlassian.com/cloud/trello/guides/rest-api/oauth-2-getting-started/).

## Google Drive

- Google says sensitive scopes require review and lists a sensitive-scope verification process that can take **up to 10 days**.
- For restricted scopes, Google says server-side access to or transmission of restricted data can require an annual security assessment by a Google-approved third party, and the verification process can take **several weeks**.
- The scope category depends on the exact scope, API method, and use case; therefore the guide does not promise one fixed approval time. The displayed “up to 10 days” is the sensitive-scope case, not a total worst-case estimate.
- **Sources:** [Sensitive scope verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification), [Restricted scope verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification), [Drive scope classifications](https://developers.google.com/workspace/drive/api/guides/api-specific-auth).

## Slack

- Slack's review guide currently lists at least **10 active workspaces**, a production-ready and tested app, a demonstration video for a new submission, and test access for reviewers.
- It describes preliminary feedback as up to **10 business days** and the new-app functional review as up to **10 weeks**. Slack says queue times vary and developers should use the estimate in their app settings when available.
- Correction learned: OAuth implementation and Marketplace listing are not the same gate. Unlisted distribution can support a pilot; Marketplace review is for listing and comes with additional prerequisites.
- Workspace-level caveat: Slack says members can install apps by default, but workspace owners can enable app approval or restrict installs. This local admin decision is separate from Slack Marketplace review.
- **Sources:** [Marketplace review process](https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide/), [Submission guidelines](https://docs.slack.dev/slack-marketplace/slack-marketplace-app-guidelines-and-requirements/), [OAuth installation](https://docs.slack.dev/authentication/installing-with-oauth/), [Slack workspace app approval](https://slack.com/help/articles/222386767-Manage-app-approval-for-your-workspace).

### Feature-to-scope sample check

Checked the new scope suggestions against Slack's official scope reference:

- Read public-channel message history → `channels:history`; the reference says it reads messages in public channels the app has been added to and supports `conversations.history` / `conversations.replies`.
- List public channels → `channels:read`; the reference describes basic public-channel information and supports `conversations.list`.
- Read private-channel history → `groups:history`; the reference says the app must be added to those private channels.
- Send messages as the app → `chat:write`; the reference says it sends messages as the Slack app.

The guide labels these as a common bot feature map, not an exhaustive permission set. It does not map direct messages, file access, event subscriptions, or user-token use cases.

- **Sources:** [Slack `channels:history`](https://docs.slack.dev/reference/scopes/channels.history/), [Slack `channels:read`](https://docs.slack.dev/reference/scopes/channels.read/), [Slack `groups:history`](https://docs.slack.dev/reference/scopes/groups.history/), [Slack `chat:write`](https://docs.slack.dev/reference/scopes/chat.write/).

## Notion

- Notion's OAuth authorization guide says an OAuth integration can start authorization after client credentials and a redirect URI are configured; Marketplace submission or review is **not required** for authorization.
- Notion's Marketplace listing guide says public connections can be used without listing, and says to expect a response within **5–10 business days** after listing submission.
- Choosing “Any workspace” versus selected workspaces is an installation-scope decision made during creation and cannot be changed later. The guide highlights it as an early decision.
- Correction learned: “public OAuth integration” does not mean “Marketplace listing approved.” The listing is separately managed.
- **Sources:** [Notion authorization overview](https://developers.notion.com/guides/authorization/overview), [Marketplace listing guide](https://developers.notion.com/guides/connections-and-tokens/public-integrations/marketplace-listing).

## Cross-provider OAuth security checklist

Added a general implementation checklist and checked its protocol-level claims against the OAuth 2.0 Security Best Current Practice (RFC 9700), with the PKCE mechanism linked to RFC 7636:

- RFC 9700 requires exact redirect-URI matching (with a localhost-port exception for native apps), requires clients to prevent CSRF, requires PKCE for public clients, and recommends PKCE for confidential clients.
- It also covers authorization-server mix-up defenses for clients connecting to multiple authorization servers and refresh-token replay protections for public clients.
- Pathway turns these into developer-owned checks. It does not infer provider-specific support, exception behavior, or token lifetime; those still need the provider docs and a real integration test.
- **Sources:** [RFC 9700, OAuth 2.0 Security Best Current Practice](https://www.rfc-editor.org/rfc/rfc9700.html), [RFC 7636, PKCE](https://www.rfc-editor.org/rfc/rfc7636.html).

## Not verified

- Hands-on effort ranges are product estimates, not provider measurements.
- No actual OAuth client was created, no provider review was submitted, and no private support team was contacted.
- Provider-name docs discovery is a candidate-finding aid, not an authoritative source-ranking service. Confirm the selected domain belongs to the provider before using its extracted statements.
- Exact scope eligibility, exceptional use cases, changing review queues, and a custom provider's approval process must be verified for the user's implementation before relying on the guide.
