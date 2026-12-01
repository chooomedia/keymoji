# Multi-Brand Full-Channel Content Engine Blueprint

This blueprint extends the current Keymoji staging social workflow into a reusable, brand-routed content engine for multiple brands. It is intentionally plan-only: no n8n workflow activation, no live Publer scheduling, and no production Sheet writes are required to use this document.

## Audit Snapshot

Read-only n8n API audit on July 12, 2026:

- 32 workflows found.
- 19 workflows use webhooks.
- 12 workflows use Google Sheets.
- 5 workflows use Google Drive.
- 6 workflows use Brevo / Sendinblue.
- 4 workflows use LangChain agents.
- 4 workflows use Anthropic chat models.
- 2 workflows use Telegram nodes.
- 4 workflows use WordPress.
- No dedicated MCP or browser-MCP node was found in n8n.

Relevant reusable workflows and modules:

- `STAGING - Keymoji Social Media Content Engine v2`: safest base for the new engine. It is inactive, has dry-run and approval gates, keeps Publer scheduling disabled, includes Google Sheets, Gemini, HCTI rendering, Drive, Publer payload building, Brevo reporting, blog draft generation, and an analytics smoke branch.
- `Keymoji Social Media Content Engine v2`: production-like predecessor. Useful as a reference only because it is active and its Publer node is enabled.
- `Content Multiplier`: reusable ideas for RSS intake, LangChain/Gemini content generation, Publer scheduling, image generation, logo overlay, and Sheet logging.
- `cannachris-content-agent`: reusable ideas for Telegram notification, Anthropic agents, Google Sheets tools, social account lookup, TikTok/Instagram analytics, UTM preparation, Heygen/Synthesia video generation, Publer-like scheduling, and performance-aware content loops.
- `from-bluesky-to-medium-and-wordpress-content-creator`: reusable ideas for Bluesky-to-long-form repurposing, Anthropic agents, HTTP tools, Wikipedia/tool research, image generation via Stability/Flux, Drive storage, Medium, WordPress, Rank Math metadata, and CMS publishing.
- `flux-simple`: reusable pattern for image generation, optimization, Drive upload, and optional Sheet result logging.
- `freigfahrn-veo31-production`: reusable pattern for Google Sheet-driven video generation, Drive upload, Sheet status updates, and Telegram success/error notifications.
- `Followers Aggregator (Divi Webhook)`: reusable Publer metrics/account lookup pattern for analytics ingestion.
- `wordpress-internal-linker`, `internal-linker`, and `seo-keyword-seeder`: reusable SEO, keyword, internal-linking, and WordPress automation ideas.

## Strategic Direction

Build the engine around a canonical `content_request`, not around Keymoji-specific rows. Every intake channel should normalize into the same request shape, route through a brand registry, then move through research, draft, asset, validation, review, and distribution stages.

Target operating flow:

```text
intake -> normalize request -> brand registry lookup -> research/context snapshot
-> content plan -> draft generation -> asset generation/rendering -> validation
-> preview/review -> approved distribution payloads -> analytics feedback loop
```

The engine should never auto-publish by default. It should produce reviewed drafts, preview assets, platform payloads, and performance recommendations. Publishing or scheduling stays behind explicit brand-level and row-level approval gates.

## Brand Registry And Context Routing

Add a canonical `brand_registry` tab or config source. This becomes the routing layer for all brands.

Recommended fields:

```text
brand_id
brand_name
status
default_language
allowed_languages
primary_domains
owned_channels
enabled_platforms
disabled_platforms
x_twitter_enabled
publer_workspace_id
publer_account_map_json
google_drive_root_folder_id
content_sheet_id
cms_type
cms_config_key
brevo_list_or_sender_key
telegram_chat_allowlist
approval_policy
required_context_files
brand_context_url
claim_policy
meme_policy
ai_provider_policy
analytics_sources
created_at
updated_at
```

Context routing rules:

- Load the brand by `brand_id` before any generation.
- Load brand context, ICP, claim policy, content governance, social ops, and AIO/GEO rules into a compact `brand_context_bundle`.
- For Keymoji, map the existing `.agents` files into this bundle:
  - `.agents/product-marketing-context.md`
  - `.agents/content-governance-context.md`
  - `.agents/aio-geo-seo-context.md`
  - `.agents/social-ops-context.md`
- For new brands, use the same context contract even when the files live in Sheets, Drive, or a brand-context URL.
- If a required context is missing, create an intake task with `state=needs_context` instead of drafting.

## Intake Channels

All channels should write or emit the same normalized request.

Recommended `content_requests` fields:

```text
request_id
brand_id
request_type
content_type
raw_text
raw_media_urls
raw_media_drive_ids
voice_note_url
voice_note_transcript
caption
source_url
research_snapshot_id
target_platforms
target_language
campaign_id
topic_id
approval_hint
requested_by
intake_channel
intake_message_id
priority
due_date
state
review_status
created_at
updated_at
```

Recommended intake channels:

- Telegram bot: best for mobile-first ideas, screenshots, voice notes, quick captions, approval hints, and field collection through bot prompts.
- Generic webhook: best for Cursor, Claude, browser tools, external research agents, Zapier/Make, forms, or custom apps.
- Manual Sheet row: best for editorial planning, batch campaigns, and reviewer-friendly backlog management.
- Google Drive/mobile uploads: best for images, screen recordings, rough creative assets, and reference material.
- Browser/MCP research snapshots: best for structured source bundles collected outside n8n.

## Telegram Intake

Telegram is useful, but it should start as an intake and notification layer, not as an approval-free publishing interface.

Existing audit finding:

- n8n has Telegram nodes in `cannachris-content-agent` and `freigfahrn-veo31-production`.
- These are reusable as notification and message patterns.
- No dedicated `telegramTrigger` was observed in the audited workflow list. A new Telegram Trigger/Bot intake branch is still a realistic n8n addition.

Recommended Telegram flow:

```text
Telegram Trigger -> parse command text/caption -> ignore non-commands
-> route /help and /start to help response builder
-> route known slash commands through allowlist validation
-> normalize content_request only after command + allowlist checks
-> send confirmation only for real allowlisted Telegram chats
```

Required Telegram intake fields:

```text
brand_id
request_type
content_type
raw_media
voice_note
voice_note_transcript
caption
target_platforms
approval_hint
source_url
requested_by
telegram_chat_id
telegram_message_id
```

Supported staging commands:

```text
/help
/start
/new keymoji instagram,threads <brief>
/meme keymoji instagram,threads <idea>
/research keymoji linkedin,bluesky <topic or URL>
/image keymoji instagram <brief>
/status keymoji <request_id>
```

Safety rules:

- Only accept messages from allowlisted Telegram users or chats.
- Ignore normal Telegram text/caption messages that do not start with `/`; they must not build a response, enter intake, hand off, write, publish, or schedule.
- `/help` and `/start` build a dry-run help payload in staging. A live Telegram help send still requires an allowlisted chat/user and an explicitly reviewed Send Message node.
- Unknown slash commands return an `unknown_command` help hint only through the safe/dry-run path unless a future allowlisted live-send branch is reviewed.
- Treat Telegram approvals as `approval_hint`, not final approval, until role mapping is verified.
- Store media in brand-specific Drive folders.
- Never schedule from Telegram directly during staging.
- Voice transcription outputs should be reviewed like any other AI-generated text.

## MCP And Browser Research Interface

Current MCP reality:

- Cursor has a ready `cursor-ide-browser` MCP server for browser navigation, snapshots, screenshots, and CDP inspection.
- No Claude-specific MCP server was available in the current tool catalog.
- No n8n MCP node was found in the audited workflows.

Recommended approach:

- Do not couple n8n directly to Cursor or Claude-specific MCP assumptions.
- Define a generic `research_snapshot` webhook contract that any research tool can call.
- Cursor Browser MCP, Claude Desktop MCP, Perplexity exports, manual browser notes, or future agents can all emit the same JSON shape.

Recommended `research_snapshots` fields:

```text
research_snapshot_id
brand_id
request_id
source_tool
source_url
page_title
captured_at
summary
key_claims_json
quotes_json
screenshots_drive_ids
source_quality_score
source_published_at
rights_notes
recommended_content_angles
review_status
created_by
```

Generic webhook payload:

```json
{
  "brand_id": "keymoji",
  "request_id": "optional",
  "source_tool": "cursor-browser-mcp",
  "source_url": "https://example.com/source",
  "page_title": "Example Source",
  "captured_at": "2026-07-12T00:00:00.000Z",
  "summary": "Short factual summary.",
  "key_claims": [
    {
      "claim": "What the source supports",
      "evidence": "Quoted or paraphrased evidence",
      "needs_citation": true
    }
  ],
  "recommended_content_angles": ["social_post", "blog_article"],
  "rights_notes": "Use as cited source only, do not copy assets."
}
```

## Content Types

Support these content types as first-class request values:

```text
social_post
meme
template_image
custom_graphic
carousel
short_video_script
blog_article
newsletter_snippet
```

Each type needs a dedicated output contract:

- `social_post`: platform-native caption, hook, CTA, hashtags, alt text, source metadata, UTM fields.
- `meme`: meme template or original layout, joke premise, useful takeaway, rights status, meme safety status.
- `template_image`: approved template ID, headline, subtext, image variables, rendered preview URL.
- `custom_graphic`: creative brief, style constraints, generated asset URL, rights/provider metadata, alt text.
- `carousel`: slide count, slide headlines, slide body, CTA slide, preview URLs.
- `short_video_script`: scene list, hook, visual directions, voiceover, captions, manual-render notes.
- `blog_article`: title, slug, target query, search intent, sources, schema type, FAQ, internal links, CTA.
- `newsletter_snippet`: subject angle, intro, body snippet, CTA, source and review metadata.

## Creative Pipeline

Template and meme governance:

- Keep reusable templates in repo or a versioned Drive folder, not only inside n8n Code nodes.
- Use `template_library` for brand-safe templates and dimensions.
- Use `meme_library` for approved formats, rights, cooldowns, and blocked topics.
- Keep generated images and custom graphics behind review.

Recommended tabs:

```text
template_library
meme_library
asset_requests
asset_outputs
creative_reviews
```

Recommended creative flow:

```text
content_request -> choose asset strategy -> select template or image model
-> generate/render -> upload to Drive -> create preview -> validate
-> human review -> attach approved media to platform payloads
```

Image generation options:

- Reuse HCTI/htmlcsstoimage for deterministic template rendering.
- Reuse `flux-simple` and `from-bluesky-to-medium-and-wordpress-content-creator` patterns for Flux/Stability-style generation.
- Reuse `Content Multiplier` image and logo overlay ideas for branded outputs.
- Reuse `freigfahrn-veo31-production` and `cannachris-content-agent` only for video-generation patterns after separate provider and cost review.

## Validation Layers

Every draft should pass validation before preview or scheduling.

Validation stack:

```text
brand_context
icp_fit
content_governance
claim_evidence
source_quality
aio_geo_search_intent
social_ops_platform_fit
meme_safety
provocation_safety
duplicate_risk
asset_rights
performance_learning_safety
```

For Keymoji specifically:

- Use practical, qualified security language.
- Avoid absolute safety claims.
- Keep breach/news content calm and sourced.
- Keep memes away from victims, incidents, tragedy, layoffs, and active attacks.
- Keep X/Twitter disabled for automated scheduling.
- Do not let performance data override governance.

## Platform Payloads And Channel Policies

Add a `platform_policies` tab or per-brand JSON config.

Recommended fields:

```text
brand_id
platform
enabled
default_posting_mode
requires_media
max_caption_length
max_hashtags
link_policy
first_comment_policy
allowed_content_types
blocked_content_modes
publer_account_id
approval_required
notes
```

Default policy:

- X/Twitter is disabled by default for every brand unless `x_twitter_enabled=true` and a human-approved brand policy exists.
- Keymoji keeps X/Twitter disabled for automation even if other brands enable it.
- TikTok/Reels/Shorts should remain script/manual-render first until native video asset review is reliable.
- Publer scheduling is allowed only when brand, platform, row, media, review, and dry-run gates pass.

## Analytics Feedback Loop

Reuse the existing Keymoji Phase 4 analytics design as the multi-brand base.

Required tabs:

```text
content_performance
search_console_queries
topic_opportunities
repost_queue
prompt_feedback
weekly_social_review
```

Add `brand_id` to every analytics and learning table. Use the same loop across brands:

```text
publish -> collect metrics -> normalize -> score -> learn
-> adjust calendar/prompts/repost_queue -> review -> publish improved variants
```

Data sources:

- Publer Analytics API when account plan and scope allow it.
- Publer CSV/export fallback.
- GA4 and UTM events.
- Google Search Console query/page data.
- n8n execution metadata.
- Native platform exports for metrics Publer cannot provide.
- Manual reviewer notes.

Learning rules:

- Test one variable per brand per week.
- Do not transfer learnings across brands unless the ICP, platform, and content mode are compatible.
- Treat high-reach unsafe content as negative learning.
- Use `blocked_by_governance` when performance conflicts with brand policy.

## Abstractions Needed In The Current Keymoji Workflow

The current staging workflow should be abstracted in these areas before it becomes multi-brand:

- Replace Keymoji-specific config values with `brand_registry` lookups.
- Replace `social_posts` as the sole input with `content_requests` plus typed output tabs.
- Split draft generation from asset generation and scheduling.
- Move template selection into `template_library`.
- Move meme decisions into `meme_library`.
- Add `research_snapshots` as a neutral MCP/browser/external-agent intake.
- Add `platform_policies` so each brand controls platform enablement.
- Add `brand_id` to every generated draft, asset, analytics row, and Publer payload.
- Keep Keymoji `.agents` contexts as the first brand bundle, then generalize the context contract.

## New Sheet Tabs / Config Nodes

Minimum new tabs:

```text
brand_registry
platform_policies
content_requests
research_snapshots
template_library
asset_requests
asset_outputs
creative_reviews
```

Existing or already planned tabs to keep:

```text
social_posts
blog
news_candidates
meme_library
content_performance
search_console_queries
topic_opportunities
repost_queue
prompt_feedback
weekly_social_review
```

Recommended config nodes:

- `Load Brand Registry`
- `Resolve Brand Context`
- `Resolve Platform Policies`
- `Normalize Intake Request`
- `Validate Request Completeness`
- `Build Context Bundle`
- `Route Content Type`
- `Build Research Snapshot`
- `Validate Draft Quality`
- `Validate Asset Rights`
- `Build Preview Payload`
- `Build Platform Payloads`
- `Dry Run / Publish Gate`

## Phase 5 Local Intake Foundation

This repository now includes local smoke fixtures for the first safe multi-brand step:

```text
docs/fixtures/brand-registry-smoke.json
docs/fixtures/content-requests-smoke.json
scripts/validate-brand-intake-smoke.ts
```

These files are local-only. They do not activate n8n, write to Google Sheets, call Publer, create schedules, upload assets, or mutate external systems.

### Canonical Sheet Headers

Use these headers when creating staging Sheet tabs. Keep values as strings in Sheets unless the column name ends with `_json` or is clearly boolean.

`brand_registry`:

```text
brand_id
brand_name
status
default_language
allowed_languages
primary_domains
owned_channels
enabled_platforms
disabled_platforms
x_twitter_enabled
default_template_id
publer_workspace_id
publer_account_map_json
google_drive_root_folder_id
content_sheet_id
cms_type
cms_config_key
brevo_list_or_sender_key
telegram_chat_allowlist
approval_policy
required_context_files
brand_context_url
claim_policy
meme_policy
ai_provider_policy
analytics_sources
created_at
updated_at
```

`content_requests`:

```text
request_id
brand_id
request_type
content_type
raw_text
raw_media_urls
raw_media_drive_ids
voice_note_url
voice_note_transcript
caption
source_url
research_snapshot_id
target_platforms
target_language
campaign_id
topic_id
approval_hint
requested_by
intake_channel
intake_message_id
priority
due_date
state
review_status
created_at
updated_at
```

`brand_templates`:

```text
template_id
brand_id
template_name
template_path
dimensions
supported_content_types
status
review_required
updated_at
notes
```

`brand_channel_policy`:

```text
brand_id
platform
enabled
default_posting_mode
requires_media
max_caption_length
max_hashtags
link_policy
first_comment_policy
allowed_content_types
blocked_content_modes
publer_account_id_key
approval_required
notes
```

`brand_asset_library`:

```text
asset_id
brand_id
asset_type
asset_path
asset_url
allowed_templates
rights_status
status
review_status
notes
created_at
updated_at
```

Optional `brand_analytics_config`:

```text
brand_id
analytics_sheet_id_key
property_domain
utm_source_default
utm_medium_default
enabled_sources
review_status_default
notes
updated_at
```

### JSON Contract

The local fixture shape mirrors the Sheet tabs so n8n Code nodes can later consume either Sheet rows or checked-in smoke data:

```json
{
  "brand_registry": [],
  "brand_templates": [],
  "brand_channel_policy": [],
  "brand_asset_library": [],
  "brand_analytics_config": []
}
```

Content request fixtures use:

```json
{
  "content_requests": []
}
```

### Initial Keymoji Brand

The first brand record is:

```text
brand_id: keymoji
domain: keymoji.wtf
enabled platforms: instagram, linkedin, tiktok, threads, bluesky
disabled platforms: x, twitter, facebook
default template: keymoji-feed-1080x1080
default contexts: .agents/product-marketing-context.md, .agents/content-governance-context.md, .agents/aio-geo-seo-context.md, .agents/social-ops-context.md
```

X/Twitter stays disabled by default and must be removed from request targets even when an intake message includes `x` or `twitter`.

### Intake Routing Rules

1. Load `brand_registry` by `brand_id` before any draft, asset, or payload generation.
2. If the brand is missing, inactive, or lacks required context files, set the request to `blocked` or `needs_context`; do not draft.
3. Normalize requested platforms to lowercase and apply `brand_channel_policy`.
4. Remove disabled platforms, especially `x` and `twitter`, before any platform payload is built.
5. Route `social_post` to `social`.
6. Route `blog_article` and `newsletter_snippet` to `blog`.
7. Route `meme` to `meme`, with approved-library review required.
8. Route `template_image`, `custom_graphic`, and `carousel` to `custom_graphic`.
9. Route `short_video_script` to `video_script`; TikTok remains script/manual-render first.
10. Every accepted request starts as `review_status=needs_review`; publishing and scheduling remain separate approval-gated phases.

### Go / No-Go For New Brands

Go only when:

```text
[ ] brand_registry row exists with status=active
[ ] primary domain and owned channels are confirmed
[ ] required context files or brand_context_url exist
[ ] claim, meme, AI provider, and approval policies are documented
[ ] brand_channel_policy exists for every requested platform
[ ] X/Twitter is disabled unless a separate human-approved policy explicitly enables it for that brand
[ ] default template and asset rights are reviewed
[ ] staging Sheet tabs exist before any n8n Sheet write path is enabled
[ ] dryRun remains true for the first end-to-end pass
```

No-Go when any required context, channel policy, asset rights, approval owner, or staging Sheet tab is missing. No-Go also applies when the only available path would write to production Sheets, schedule via Publer, publish to CMS, or activate a workflow.

## Staging Orchestrator Status

Created locally and staged as the separate workflow `003-multi-brand-content-intake-orchestrator` / `STAGING - Multi-Brand Content Intake Orchestrator`.

Staging workflow ID: `i4zP61RTJIyCF6Jy`.

Final safety status after the July 12, 2026 command-only smoke pass:

```text
003 active: true
003 write nodes: none for Publer, Google Sheets, Google Drive, Brevo, CMS, or scheduling
002 target workflow: BAJKZGPN98It7CNv
002 Daily Trigger: disabled
002 Schedule Post in Publer API: disabled
X/Twitter default: disabled
Telegram non-commands: ignored_non_command, no intake, no handoff
Telegram help: dry-run help payload only unless live send is explicitly allowlisted/reviewed
```

Final intake webhook paths:

```text
multi-brand-content-intake-staging
multi-brand-mcp-research-staging
multi-brand-agent-intake-staging
multi-brand-telegram-smoke-staging
```

Final node structure:

```text
Webhook: MCP Research Snapshot
Webhook: External Agent Intake
Webhook: Telegram Smoke Intake
Telegram Trigger: Real Intake Allowlisted
Build: Telegram Command Context
Route: Telegram Slash Command Only
Route: Telegram Help Command
Route: Telegram Known Intake Command
Build: Telegram Ignored Non Command
Build: Telegram Help Response
Build: Telegram Unknown Command Help
Normalize: MCP Research Snapshot
Normalize: External Agent Intake
Normalize: Telegram Intake
Workflow Config
Build: Content Request
Inject: Brand Registry Fixture
Validate: Brand Intake Requests
Build: Social Engine Handoff Payloads
Route: Handoff Dry Run Enabled
HTTP: Handoff to 002 Social Engine Dry Run
Summarize: Intake Result
Route: Telegram Feedback Enabled
Telegram: Confirm Intake Received
Respond: Intake Result
Respond: Telegram Command Result
```

The real Telegram trigger is present for controlled staging, but effective Telegram intake and feedback still require explicit chat/user allowlisting. The testable path is the smoke webhook; smoke payloads do not bypass allowlist for intake, but may include temporary smoke allowlist fields to prove the allowlisted path without live sends.

### Webhook Payload Examples

MCP / browser research snapshot:

```json
{
  "dryRun": true,
  "intakeSmoke": true,
  "source": "cursor-mcp-research-smoke",
  "brand_id": "keymoji",
  "request_type": "research_snapshot",
  "content_type": "meme",
  "raw_text": "Use this research snapshot to draft a gentle privacy meme about password reuse.",
  "source_url": "https://example.com/privacy-password-reuse-source",
  "research_snapshot_id": "RS-SMOKE-BROWSER-003",
  "target_platforms": ["threads", "bluesky", "twitter"],
  "target_language": "en",
  "campaign_id": "km-security-habits-m2",
  "topic_id": "password-reuse",
  "requested_by": "cursor-browser-mcp-smoke"
}
```

External agent intake:

```json
{
  "dryRun": true,
  "intakeSmoke": true,
  "source": "external-agent-smoke",
  "brand_id": "keymoji",
  "request_type": "external_agent_intake",
  "content_type": "social_post",
  "raw_text": "Create a concise LinkedIn draft about local browser password generation and human review.",
  "source_url": "https://keymoji.wtf",
  "research_snapshot_id": "RS-AGENT-SMOKE-001",
  "target_platforms": ["linkedin", "x"],
  "target_language": "en",
  "campaign_id": "km-ext-launch-m1",
  "topic_id": "local-generation",
  "requested_by": "external-agent-smoke"
}
```

Telegram-like smoke intake command:

```json
{
  "dryRun": true,
  "intakeSmoke": true,
  "telegramSmoke": true,
  "source": "telegram-smoke-intake",
  "brand_id": "keymoji",
  "request_type": "telegram_idea",
  "content_type": "short_video_script",
  "message": {
    "message_id": 3003,
    "text": "/new keymoji instagram,threads Draft a command-only announcement for Keymoji.",
    "chat": { "id": "smoke-chat-only" },
    "from": { "username": "allowed-smoke-user" }
  },
  "telegram_chat_id": "smoke-chat-only",
  "telegram_username": "allowed-smoke-user",
  "telegramChatAllowlist": ["smoke-chat-only"],
  "target_platforms": ["tiktok", "instagram", "twitter"],
  "target_language": "en",
  "campaign_id": "km-ext-launch-m1",
  "topic_id": "extension-confirmation-flow",
  "requested_by": "telegram:allowed-smoke-user"
}
```

Non-command smoke payloads should use normal `message.text` without a leading `/` and are expected to return `ignored_non_command` with `intakeAttempted=false` and `handoffAttempted=false`.

Accepted payload fields for MCP/browser/external-agent sources:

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

### Social Engine Handoff Contract

`003` builds dry-run handoff payloads for `002`, but the HTTP node runs only when all of these are true:

```text
dryRun=true
handoffSmoke=true
validated request is not blocked
```

Target:

```text
https://n8n.chooomedia.com/webhook/keymoji-social-trigger-staging
```

Payload contract:

```text
targetSocialEngineWebhook: keymoji-social-trigger-staging
socialEngineWorkflowId: BAJKZGPN98It7CNv
handoff_contract_version: 2026-07-12.social-engine-dry-run
state: draft_preview
review_status: needs_review
dryRun: true
handoffSmoke: true
noExecute: true
noPublerWrite: true
noSheetWrite: true
noDriveWrite: true
noBrevoWrite: true
xTwitterEnabled: false
```

The July 12, 2026 handoff smoke was intentionally not executed. `002` has `dryRun=true`, disabled Daily Trigger, and disabled Publer scheduling, but it does not yet expose a dedicated `noExecute` handoff route before all Sheet/Drive/Brevo branches. Add or verify that route before enabling `handoffSmoke=true`.

### Latest Smoke Results

Staging executions for `003`:

```text
88754 MCP Research Snapshot webhook: success, handoff attempted=false
88755 External Agent Intake webhook: success, handoff attempted=false
88756 Telegram Smoke Intake webhook: success, handoff attempted=false
88834 Telegram non-command smoke: ignored_non_command, intakeAttempted=false, handoffAttempted=false
88835 Telegram /help smoke: help_response_built, responseSent=false, blocked_not_allowlisted
88836 Telegram /new smoke: command recognized as new_content_request, blocked_not_allowlisted, handoffAttempted=false
```

Expected validation behavior:

```text
MCP smoke: meme_generation, Threads allowed, Bluesky removed for content-type policy, Twitter removed by policy
External agent smoke: social_generation, LinkedIn allowed, X removed by policy
Telegram smoke: video_script_generation, TikTok and Instagram allowed, Twitter removed by policy
```

All command-only smoke responses reported zero Publer, Sheet, Drive, Brevo, and scheduled-post writes. X/Twitter remains policy-disabled.

## Safe Staging Expansion

Use the inactive `STAGING - Keymoji Social Media Content Engine v2` workflow for social distribution and the inactive `STAGING - Multi-Brand Content Intake Orchestrator` workflow for intake/routing only.

Safe sequence:

1. Duplicate staging into a new inactive blueprint workflow or work only in local JSON first.
2. Keep schedule trigger disabled.
3. Keep `dryRun=true`.
4. Keep Publer scheduling nodes disabled.
5. Add only sticky notes, disabled branches, or webhook-gated dry-run branches first.
6. Gate every test route by explicit fields such as:

```json
{
  "dryRun": true,
  "source": "cursor-multi-brand-blueprint",
  "blueprintOnly": true
}
```

7. Test with local fixtures or copied staging Sheets.
8. Confirm no Publer, CMS, Drive production folder, Brevo, or live Sheet writes happen from the new branch.
9. Enable one read-only or write-to-staging-sheet path at a time.
10. Move to production scheduling only after brand registry, platform policies, approvals, preview, and idempotent update keys are verified.

## 30 / 60 / 90 Day Plan

Days 1-30:

- Create `brand_registry`, `platform_policies`, `content_requests`, and `research_snapshots` in a staging Sheet.
- Add `brand_id` to existing Keymoji draft, blog, analytics, and asset rows.
- Build the generic webhook intake for research snapshots.
- Add Telegram intake as draft-only, allowlisted, and confirmation-only.
- Keep all publishing and scheduling disabled or dry-run gated.
- Port Keymoji `.agents` context into the first `brand_context_bundle`.

Days 31-60:

- Add `template_library`, `asset_requests`, `asset_outputs`, and `creative_reviews`.
- Move template governance out of large n8n Code nodes where practical.
- Add multi-brand content-type routing for social, blog, meme, carousel, image, and short-video-script outputs.
- Add preview links and reviewer actions.
- Reuse Flux/Stability/HCTI/Drive patterns only in staging asset folders.
- Start export-first performance imports per brand.

Days 61-90:

- Add brand-aware analytics scoring, `repost_queue`, and `prompt_feedback`.
- Add CMS draft output for WordPress/Medium only as `draft` or `needs_review`.
- Add Publer analytics API only if plan and scope are confirmed.
- Pilot one non-Keymoji brand in dry-run for two full weekly review cycles.
- Decide whether any brand can move from dry-run drafts to controlled approved scheduling.
- Document governance differences between brands before enabling live distribution.

## Priority Recommendation

Use immediately:

- Keymoji staging workflow as the safe base.
- Google Sheets as the operating database.
- Google Drive as asset storage.
- HCTI/htmlcsstoimage for deterministic template images.
- Gemini/Gemini HTTP patterns for draft generation.
- Brevo/Telegram notification patterns.
- Existing Phase 4 export-first analytics design.
- WordPress/Medium workflows as CMS draft references, not as immediate live publishers.

Abstract before reuse:

- Brand-specific config.
- Platform account mapping.
- Sheet schemas.
- Template and meme governance.
- Context loading.
- Publer payload building.
- Analytics IDs and UTM conventions.

Build new:

- Brand registry.
- Generic intake contract.
- Telegram trigger intake.
- Research snapshot webhook for MCP/browser/external tools.
- Template and asset libraries.
- Preview/review layer.
- Brand-aware analytics and learning loop.

Key risks and decisions:

- Publer analytics scope may be unavailable; keep export-first fallback.
- Telegram approval semantics can be risky; require role mapping before final approval.
- Image/video providers introduce rights, cost, and latency risk; start with previews and manual review.
- Browser/MCP integration should stay generic because the available MCP tools differ by environment.
- Cross-brand learnings can damage positioning if applied blindly; scope learnings by `brand_id`, ICP, content type, and platform.
- X/Twitter must remain disabled by default and only become available through explicit brand policy.
