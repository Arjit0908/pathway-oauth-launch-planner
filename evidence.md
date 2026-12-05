# Evidence review

Checked against official documentation on 5 December 2026. These checks confirm selected claims, not a complete review of each provider's policies.

## Live research sample: Asana

Submitted Asana's public OAuth documentation and the use case “read project updates and create tasks when asked” to the live guide builder. The serverless route fetched the supplied OAuth page and four relevant pages on the same developer-docs host, then returned source-linked excerpts.

- The official OAuth guide says the app must be registered, the redirect URL configured, and requested permission scopes registered in the developer console. It also says the client secret must be protected. See [Asana OAuth](https://developers.asana.com/docs/oauth).
- The live scan found the important distribution boundary: review is not required just to obtain a token or to test an internal app; Asana says review is needed to make an app available in any workspace or list it in the public app directory. See [Publish your app](https://developers.asana.com/docs/publish-your-app).
- The distribution guide says apps can be limited to a specific workspace or shared with any workspace; public apps can separately be submitted for the app directory. See [Share your app](https://developers.asana.com/docs/share-your-app).
- The scan found no review turnaround estimate. Pathway leaves external wait unknown rather than treating the page's “updated about one month ago” metadata as a review timeline.
- Limitation observed: the first extraction pass matched incidental uses of “review” (such as reviewing a user's authorized-app list) and page-update metadata as evidence. I tightened the review and timeline patterns after seeing those false positives. The extraction can still miss context; verify the linked source before acting.

## Google Drive

- Google says sensitive scopes require review and lists a sensitive-scope verification process that can take **up to 10 days**.
- For restricted scopes, Google says server-side access to or transmission of restricted data can require an annual security assessment by a Google-approved third party, and the verification process can take **several weeks**.
- The scope category depends on the exact scope, API method, and use case; therefore the guide does not promise one fixed approval time. The displayed “up to 10 days” is the sensitive-scope case, not a total worst-case estimate.
- **Sources:** [Sensitive scope verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification), [Restricted scope verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification), [Drive scope classifications](https://developers.google.com/workspace/drive/api/guides/api-specific-auth).

## Slack

- Slack's review guide currently lists at least **10 active workspaces**, a production-ready and tested app, a demonstration video for a new submission, and test access for reviewers.
- It describes preliminary feedback as up to **10 business days** and the new-app functional review as up to **10 weeks**. Slack says queue times vary and developers should use the estimate in their app settings when available.
- Correction learned: OAuth implementation and Marketplace listing are not the same gate. Unlisted distribution can support a pilot; Marketplace review is for listing and comes with additional prerequisites.
- **Sources:** [Marketplace review process](https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide/), [Submission guidelines](https://docs.slack.dev/slack-marketplace/slack-marketplace-app-guidelines-and-requirements/), [OAuth installation](https://docs.slack.dev/authentication/installing-with-oauth/).

## Notion

- Notion's OAuth authorization guide says an OAuth integration can start authorization after client credentials and a redirect URI are configured; Marketplace submission or review is **not required** for authorization.
- Notion's Marketplace listing guide says public connections can be used without listing, and says to expect a response within **5–10 business days** after listing submission.
- Choosing “Any workspace” versus selected workspaces is an installation-scope decision made during creation and cannot be changed later. The guide highlights it as an early decision.
- Correction learned: “public OAuth integration” does not mean “Marketplace listing approved.” The listing is separately managed.
- **Sources:** [Notion authorization overview](https://developers.notion.com/guides/authorization/overview), [Marketplace listing guide](https://developers.notion.com/guides/connections-and-tokens/public-integrations/marketplace-listing).

## Not verified

- Hands-on effort ranges are product estimates, not provider measurements.
- No actual OAuth client was created, no provider review was submitted, and no private support team was contacted.
- Exact scope eligibility, exceptional use cases, changing review queues, and a custom provider's approval process must be verified for the user's implementation before relying on the guide.
