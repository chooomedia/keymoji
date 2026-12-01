# n8n Community Credentials Setup

This setup is for self-hosted n8n Community Edition using **Personal → Credentials**. API keys should be stored as credentials, not as hardcoded values in the workflow.

## Credential Overview

Create or select these credentials in n8n:

| Credential name | Type | Used by |
| --- | --- | --- |
| `NewsAPI Header Auth` | Header Auth | `Fetch Current IT Security News` |
| `Gemini Header Auth` | Header Auth | Gemini HTTP Request nodes |
| `Publer Header Auth` | Header Auth | Publer HTTP Request nodes |
| `hcti_api` | Basic Auth | `Render: HTML->PNG (htmlcsstoimage)` |
| `Google Sheets account` | Google Sheets OAuth2 API | Sheet read/write nodes |
| `Google Drive account 2` | Google Drive OAuth2 API | Media upload/share nodes |

## NewsAPI Header Auth

Create:

```text
Personal → Credentials → New → Header Auth
Name: NewsAPI Header Auth
Header Name: X-Api-Key
Header Value: <your NewsAPI key>
```

Use it in:

```text
Fetch Current IT Security News
```

The workflow no longer sends `apiKey` as a query parameter.

## Gemini Header Auth

Create:

```text
Personal → Credentials → New → Header Auth
Name: Gemini Header Auth
Header Name: x-goog-api-key
Header Value: <your Google AI Studio / Gemini API key>
```

Use it in:

```text
AI: Generate Post Content (Gemini)
AI: Create News-Reactive Post
AI: Draft Blog Article (keymoji.wtf/blog)
AI: Generate Video Script (Gemini)
```

The workflow no longer stores `GEMINI_API_KEY` in a Set node.

## Publer Header Auth

Create:

```text
Personal → Credentials → New → Header Auth
Name: Publer Header Auth
Header Name: Authorization
Header Value: Bearer-API <your Publer API key>
```

Use it in:

```text
Check Already Scheduled in Publer
Schedule Post in Publer API
Fetch Publer Insights
```

The `Publer-Workspace-Id` header stays in the workflow because n8n HTTP Request nodes can only attach one generic auth credential at a time. The workspace ID is not the API secret.

For Phase 4 analytics, confirm that the Publer account plan and API key include access to analytics/insights endpoints before enabling `Fetch Publer Insights`. If analytics scope is unavailable, use the Publer export fallback described in `docs/CONTENT_MARKETING_ENGINE.md` and keep the API node disabled.

## htmlcsstoimage / HCTI Basic Auth

Create or verify:

```text
Personal → Credentials → New → Basic Auth
Name: hcti_api
Username: <HCTI user ID>
Password: <HCTI API key>
```

Use it in:

```text
Render: HTML->PNG (htmlcsstoimage)
```

## Google Sheets OAuth2

Create or select:

```text
Personal → Credentials → New → Google Sheets OAuth2 API
Name: Google Sheets account
```

Required access:

```text
Read/write access to the Keymoji Google Sheet
```

Used by:

```text
Read social_posts Sheet
Save News Post to Sheet
Save Blog Draft to Sheet (blog tab)
Update Sheet: Save Generated Draft
Update Sheet: Mark as Scheduled
Upsert content_performance
Import Publer Export Fallback
Store weekly_social_review
```

Phase 4 requires read/write access to the additional performance tabs:

```text
content_performance
search_console_queries
topic_opportunities
repost_queue
prompt_feedback
weekly_social_review
```

Use Google Sheets as the fallback import surface for Publer exports, Google Search Console exports, and native platform exports when direct APIs are not available.

## Google Search Console Access

Preferred Phase 4 path:

```text
Personal → Credentials → New → Google OAuth2 API
Name: Google Search Console account
Access: read-only Search Console query/page performance for the verified Keymoji property
```

Use it in:

```text
Import GSC Queries
```

If a dedicated Search Console credential is not available in the local n8n setup, use the export fallback:

1. Export query/page performance from Google Search Console without secrets.
2. Paste or import the file into a staging Google Sheet.
3. Let n8n normalize it into `search_console_queries` and `topic_opportunities`.

Do not store OAuth tokens, client secrets, API keys, or exported private credentials in workflow JSON, Sheet cells, Code nodes, or repo files.

## Google Drive OAuth2

Create or select:

```text
Personal → Credentials → New → Google Drive OAuth2 API
Name: Google Drive account 2
```

Required access:

```text
Upload files
Share files as anyone-reader
```

Used by:

```text
Upload: PNG->Google Drive
Share: Get Public Link
```

## Workflow Config Node

The workflow contains a non-secret Set node:

```text
Workflow Config
```

Fill these values manually after import:

```text
publerWId
publerInstagramAccountId
publerLinkedinAccountId
publerTiktokAccountId
publerFacebookAccountId
publerThreadsAccountId
publerBlueskyAccountId
analyticsSheetId
contentPerformanceTab
searchConsoleQueriesTab
topicOpportunitiesTab
repostQueueTab
promptFeedbackTab
weeklySocialReviewTab
brandRegistrySheetId
brandRegistryTab
contentRequestsTab
brandTemplatesTab
brandChannelPolicyTab
brandAssetLibraryTab
brandAnalyticsConfigTab
defaultBrandId
```

These are IDs, not API secrets. They are kept in the workflow because Publer needs them in request headers/body and n8n cannot attach multiple Header Auth credentials to the same HTTP Request node.

The Phase 4 analytics fields are non-secret routing/config values. `analyticsSheetId` should point to the Keymoji Google Sheet, and the tab-name fields must match `docs/PERFORMANCE_ANALYTICS_LOOP.md`.

The Phase 5 multi-brand fields are also non-secret routing/config values:

```text
brandRegistrySheetId = staging or copied Sheet ID that contains brand registry/intake tabs
brandRegistryTab = brand_registry
contentRequestsTab = content_requests
brandTemplatesTab = brand_templates
brandChannelPolicyTab = brand_channel_policy
brandAssetLibraryTab = brand_asset_library
brandAnalyticsConfigTab = brand_analytics_config
defaultBrandId = keymoji
```

Do not use these fields for credentials, OAuth tokens, API keys, Telegram bot tokens, webhook secrets, or private Drive folder secrets. They are only sheet IDs, tab names, and default routing values.

Bluesky scheduling through Publer needs `publerBlueskyAccountId` even when n8n already has Bluesky Header credentials for direct API calls. Header credentials do not identify the Publer account to schedule into.

X/Twitter is disabled by Keymoji policy and should not receive a Publer account mapping for automated scheduling.

## Future Intake Credentials

Telegram Bot credentials and any future research webhook credentials should be created separately in **Personal → Credentials** or protected n8n webhook auth, not stored in `Workflow Config`, Code nodes, Sticky notes, Sheet cells, local fixtures, or repo files.

Recommended separation:

```text
Telegram Bot credential: bot token and Telegram API access only
Research webhook credential: shared secret or protected auth for external research snapshots
Google Sheets credential: Sheet read/write only after staging tab review
Google Drive credential: media upload/share only after asset review
```

Phase 5 starts with local fixtures and manual/staging-only tests. Do not create live Telegram triggers, public research webhooks, Publer schedules, CMS posts, or real Google Sheet upserts until the brand registry, intake tabs, context bundle, and dry-run gates have been verified.

## Telegram Intake Credential

Current n8n credential metadata check on July 12, 2026 found:

```text
Credential type: telegramApi
Credential name: Telegram account
Credential id: <redacted>
```

The bot token itself must stay inside the n8n credential and must not be pasted into chat, workflow JSON, docs, Sheet cells, Code nodes, Sticky notes, or `.env`.

The `003` workflow includes:

```text
Telegram Trigger: Real Intake Allowlisted
Webhook: Telegram Smoke Intake
Route: Telegram Slash Command Only
Build: Telegram Help Response
```

Keep the real trigger disabled until these non-secret safety values are configured and reviewed:

```text
telegramEnabled = true only for a controlled staging pass
telegramChatAllowlist = allowed chat IDs and/or usernames
dryRun = true
handoffSmoke = false unless the 002 noExecute route is verified
```

Required before a real Telegram trigger test:

```text
Credential type/name/id: telegramApi / Telegram account / uUrOxGSU8AILinB1
Bot token: stored only via n8n Credential
Allowlisted chat IDs/usernames: provide explicit staging chat or user identifiers
Publishing semantics: Telegram approval remains approval_hint only
```

Command-only behavior:

```text
Normal text/caption without leading /: ignored_non_command, no Telegram reply, no intake, no writes
/help or /start: build dry-run help payload
/new, /meme, /research, /image, /status: route into intake only after allowlist validation
Unknown slash command: build unknown_command help hint only
```

Use `multi-brand-telegram-smoke-staging` for Telegram-like payload tests when the allowlist is missing or unclear. Smoke payloads do not bypass allowlist for intake; without a matching `telegramChatAllowlist` or `telegramUserAllowlist`, command intake is expected to return `blocked_not_allowlisted`. The help branch currently builds a dry-run response and does not live-send. A real `/help` send test still requires an explicit allowlisted chat/user and a reviewed Telegram Send Message branch using `telegramApi / Telegram account / uUrOxGSU8AILinB1`.

## MCP / Browser / External Agent Webhook Security

n8n does not have a Cursor Browser MCP node in the checked workflow environment. `003` therefore uses generic webhook contracts:

```text
multi-brand-mcp-research-staging
multi-brand-agent-intake-staging
```

These webhooks accept normalized intake fields only:

```text
brand_id
request_type
content_type
raw_text
source_url
research_snapshot_id
target_platforms
target_language
campaign_id
topic_id
requested_by
```

Recommended hardening before opening these routes beyond local/staging smoke tests:

```text
Use protected n8n webhook auth or a reverse-proxy allowlist
Require dryRun=true for staging tests
Do not accept embedded secrets, OAuth tokens, cookies, private screenshots, or raw browser storage dumps
Keep source_url and research_snapshot_id as references, not proof of claim truth
Store larger research artifacts outside workflow JSON and pass stable IDs only
```

Do not enable `handoffSmoke=true` until the `002` social engine has a confirmed early dry-run/no-write route that prevents Google Sheets, Drive, Brevo, Publer, and scheduling nodes from executing.

## Import Checklist

After importing the workflow:

1. Open each HTTP Request node that shows a missing credential.
2. Select the matching Personal credential by name.
3. Open `Workflow Config` and replace all `REPLACE_WITH_...` placeholders.
4. Test `Fetch Current IT Security News`.
5. Test one Gemini node.
6. Test `Render: HTML->PNG (htmlcsstoimage)`.
7. Test Google Drive upload/share.
8. Test Publer scheduled-post check.
9. Only then test Publer scheduling with a draft/test account.

## Safety Rule

Do not put raw API keys into:

```text
Set nodes
Code nodes
Sticky notes
HTTP query parameters
Manual headers
```

Use Personal credentials for secrets. Keep only non-secret IDs in `Workflow Config`.
