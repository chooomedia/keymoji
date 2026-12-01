# n8n Social Media Engine Audit

Workflow: `n8n-workflows/002-social-media-engine-v2.json`

This audit documents the current state of the social workflow and the required changes before it is used for a three-month content campaign.

## Immediate Security Fix

The workflow export previously stored API values in the `Creds` set node. The workflow now uses Personal credentials for API secrets:

```text
NewsAPI Header Auth
Gemini Header Auth
Publer Header Auth
hcti_api Basic Auth
Google Sheets OAuth2
Google Drive OAuth2
```

The former `Creds` node has been renamed to `Workflow Config` and should only contain non-secret IDs such as Publer workspace/account IDs. Detailed setup is documented in `docs/N8N_CREDENTIALS_SETUP.md`.

## Current Workflow Shape

```text
Trigger
Workflow Config
Read social_posts Sheet
Normalize Row
Fetch Current IT Security News
Check Already Scheduled in Publer
Deduplicate against scheduled Publer posts
Draft Generation filter for `state=draft|idea`
Build Prompt Input
Gemini copy generation through Personal credential
Parse and validate AI response
Save generated draft fields back to `social_posts`
Approved Scheduling filter for `state=approved` and `review_status=approved`
Split approved image/carousel vs video
Build HTML slide content
Render HTML to PNG through htmlcsstoimage
Download PNG
Upload to Google Drive
Share public Drive link
Format Publer payload
Schedule in Publer
Update Google Sheet
Create news-reactive social/blog drafts
Send Brevo report
```

## What Works

- There is already a Sheet-driven draft model through the `social_posts` tab.
- Publer scheduled posts are checked before scheduling.
- The workflow uses generated `KM-...` IDs for deduplication.
- The media path already renders HTML to PNG and uploads to Google Drive.
- The workflow can create social and blog drafts from news input.
- There is a video branch that generates a script instead of trying to auto-render video.
- The local workflow export now normalizes Sheet rows before AI prompt building and keeps only the approved row gate on the Publer scheduling path.

## Local Implementation Status

Implemented in `n8n-workflows/002-social-media-engine-v2.json`:

- `Normalize Row` keeps only the allowed social post fields before downstream processing.
- `Build Prompt Input` creates a compact `prompt_input`; the main Gemini content node no longer references raw Sheet rows or a `Creds` API key.
- Draft generation is limited to `state=draft` or `state=idea` and writes generated fields back with `review_status=needs_review` or `needs_fix`.
- `Parse AI Response` validates required fields and stores `validation_errors` instead of silently passing empty content.
- Scheduling is gated by `state=approved` and `review_status=approved` before the media/Publer branch.
- A final `Filter: Ready Publer Payload` blocks Publer calls when caption text, media URL, or mapped account IDs are missing.
- `Build: HTML Slide Content` keeps the October mask/reference assets and exposes `headline`, `emoji_bar`, `label`, and `post_number` as template variables.

## Emoji Bar Generation Status

Implemented locally in `n8n-workflows/002-social-media-engine-v2.json`:

- Draft generation now routes `Parse AI Response` through `Build: Keymoji Emoji Request` and `Parse: Keymoji Emoji Response` before the draft Sheet write.
- Approved image/carousel rendering now routes through `Normalize: Approved Emoji Bar` before `Build: HTML Slide Content`, so the rendered pill bar is always normalized to exactly 9 emojis.
- `Workflow Config` includes non-secret placeholders for `keymojiEmojiApiUrl`, `keymojiEmojiApiEnabled`, `keymojiEmojiApiTimeoutMs`, and `keymojiEmojiApiModel`. The HTTP shape is present as `HTTP: Generate Emoji Bar via Keymoji API`, but remains disabled until a real endpoint is configured.
- Because no dedicated `its.keymoji` emoji-bar endpoint is documented in the repo, the active local path uses `emoji_generation_source=fallback_keyword_mapper`: a deterministic keyword mapper based on headline, subtext, caption, pillar, content mode, and language. `emoji_locked=true` preserves an existing complete `emoji_bar`.

To verify before production:

- Publer's exact schedule payload shape and whether bulk scheduling is available or required. The workflow keeps the existing single-post schedule request and does not invent a bulk API contract.
- Because `Normalize Row` intentionally passes only the slim strategy fields, production scheduling needs a verified way to hydrate final approved caption/media fields before Publer if those fields are not already present in the approved branch.
- Google Sheet columns for `validation_errors`, `slide_headline`, `slide_subtext`, `emoji_bar`, `first_comment`, and `generated_at` must exist before the new draft update node is enabled.
- If approved rows do not contain final caption/template fields, the Publer-ready gate blocks scheduling until a hydration step is verified.


## Phase 1 Hardening Status

Implemented locally in `n8n-workflows/002-social-media-engine-v2.json`:

- `Workflow Config` now has non-secret `dryRun=true` by default plus `testModeLabel` for local safety. With dry-run enabled, the Publer API node is never reached.
- `Preflight: Approved Asset Payload` validates approved scheduling items before render/upload/scheduling and writes `preflight_status` plus `preflight_errors`. Draft/render-smoke style items can carry errors without being treated as a blocking production schedule.
- `Build Platform Payloads` creates platform-aware `platform_payloads` and the Publer bulk `publer_payload` from the approved media URL, copy, alt text, schedule time, and configured Publer account IDs. It now applies helper-based text limits and hashtag caps for Instagram, LinkedIn, TikTok, Facebook, Threads, and Bluesky.
- X/Twitter is explicitly disabled for Keymoji auto-scheduling. If a row requests `x` or `twitter`, the workflow returns `X/Twitter disabled by Keymoji policy` and does not add a Publer network/account for it.
- Bluesky is mapped through Publer when `publerBlueskyAccountId` is configured. Existing n8n Bluesky Header credentials are only for direct Bluesky API calls and do not replace the Publer account ID mapping.
- `Filter: Ready Publer Payload` now requires `dryRun=false`, passed preflight, approved state/review, media URL, at least one Publer account, and at least one network before Publer scheduling.

## Phase 2 Hardening Status

Implemented locally in `n8n-workflows/002-social-media-engine-v2.json`:

- `Score News Candidates` now processes multiple NewsAPI articles after `Fetch Current IT Security News`; it normalizes candidate fields and uses source allowlist, source blocklist, recency, Keymoji relevance, user usefulness, brand safety, and dedupe signals.
- The news branch no longer relies on `articles[0]`. Downstream news social/blog prompts read from the selected candidate only.
- The former fear-hook prompt has been replaced with a calm relevance hook -> user takeaway -> Keymoji tie-in pattern.
- Blog draft output now requests validation-friendly fields: `target_query`, `search_intent`, `faq_questions`, `sources`, `last_updated`, `author`, `schema_type`, `internal_links`, and `cta`.
- AI social validation blocks absolute security claims, fear mongering, invented statistics, invented quotes, and jokes about breaches or active incidents.

Remaining phases: candidate persistence to a dedicated `news_candidates` tab, approved `meme_library`, analytics/reposting loop, and production verification of the expanded blog/social sheet columns.

## Phase 3 Content Quality Validation

Target additions for `n8n-workflows/002-social-media-engine-v2.json`:

- Add `Validate Content Quality` after `Parse AI Response` on the draft-generation path.
- Score duplicate risk from `post_id`, `source_url`, `slide_headline`, `caption_en`, `caption_local`, `utm_content`, `duplicate_check_key`, existing Sheet rows, and Publer scheduled text when available.
- Score ICP fit against Keymoji-relevant terms: privacy, password, passkey, browser, extension, account safety, security awareness, and AI resistance, plus `primary_icp`.
- Score beginner clarity by sentence length, jargon density, and whether the copy states a plain user benefit.
- Score hook strength from curiosity, value, contrarian framing, social proof, and save/share triggers.
- Add claim-safety checks for absolute security promises, invented statistics, unsupported authority language, breach jokes, fear mongering, and hard factual claims without source context.
- Add meme gates: only allow `content_mode=meme`, an approved `meme_id`, or `meme_allowed=true`; block security-incident memes.
- Add provocation gates: only allow `contrarian_take` and `provocative_opinion`; keep max moderate provocation unless explicitly reviewed; require evidence for factual claims; block toxic bias and FUD.
- Preserve dry-run and Publer approval gates; extend preflight/ready checks so `content_quality_status=blocked` cannot reach scheduling.

Required output fields:

```text
content_quality_status
content_quality_score
content_quality_errors
content_quality_warnings
duplicate_risk_score
icp_fit_score
beginner_clarity_score
hook_strength_score
provocation_safety_status
meme_safety_status
```

Implementation status:

- Local validator node: implemented as `Validate Content Quality` after `Parse AI Response`.
- Duplicate detector: implemented with basic Sheet/Publer text signals; a future `content_history` or `content_performance` table should add stronger semantic dedupe.
- Meme/provocation gates: implemented conservatively by default.
- Preflight and Publer-ready gates: extended so `content_quality_status=blocked` cannot reach scheduling.
- Performance feedback loop: still pending; should read `content_performance` weekly and feed top hooks, saves, shares, install clicks, repost cooldowns, and rejection reasons back into future prompts.

## Phase 4 Export-First Smoke Status

Implemented locally in `n8n-workflows/002-social-media-engine-v2.json`:

- `Route: Analytics Export Smoke` only accepts a dry-run staging webhook with `analyticsSmoke=true` and `source=cursor-analytics-export-smoke`.
- `Inject: Publer Analytics Fixture`, `Compute: Performance Scores`, `Build: Repost Queue`, and `Build: Prompt Feedback` mirror the local Publer export smoke baseline without Publer, Google Sheets, Google Drive, email, or scheduling nodes.
- The smoke path keeps X/Twitter policy-disabled and includes a policy probe that returns `blocked_x_twitter_policy`.
- Local validation is documented in `docs/PERFORMANCE_ANALYTICS_LOOP.md`; staging import/test is the next controlled step and must keep the workflow inactive or dry-run-only.

## Phase 5 Multi-Brand Intake Plan

Phase 5 starts the multi-brand foundation without live distribution, scheduling, workflow activation, or production Sheet writes.

Implemented locally:

- `docs/fixtures/brand-registry-smoke.json` defines the first `keymoji` brand record plus `brand_templates`, `brand_channel_policy`, `brand_asset_library`, and `brand_analytics_config` smoke data.
- `docs/fixtures/content-requests-smoke.json` defines normalized intake examples for Telegram idea capture, mobile image upload, browser/MCP research snapshots, blog repurposing, short-video script requests, and a missing-brand blocker.
- `scripts/validate-brand-intake-smoke.ts` reads only local fixtures and verifies brand lookup, channel policy filtering, X/Twitter removal, content-type routing, and missing-brand blocking.
- `Workflow Config` now includes non-secret placeholders for `brandRegistrySheetId`, `brandRegistryTab`, `contentRequestsTab`, `brandTemplatesTab`, `brandChannelPolicyTab`, `brandAssetLibraryTab`, `brandAnalyticsConfigTab`, and `defaultBrandId`.
- The workflow export includes an unconnected sticky note named `Phase 5 Multi-Brand Intake Plan` only. It is documentation inside the workflow canvas, not an active branch.

Target Phase 5 node plan for a later staging-only import:

```text
Route: Brand Intake Smoke
Load Brand Registry
Normalize Intake Request
Resolve Brand Context
Resolve Platform Policies
Route Content Type
Build Preview Payload
Dry Run / Publish Gate
```

Safety boundaries:

- Keep the workflow inactive or manual-only for the first import.
- Keep `dryRun=true` and do not connect the Phase 5 route to Publer, Google Drive, Brevo, CMS, or production Sheet writes.
- Treat Telegram approvals as `approval_hint`, not final approval.
- Keep X/Twitter disabled for Keymoji and remove `x` or `twitter` from target platforms before payload building.
- Use staging or copied Sheets only after local fixture validation passes.

Follow-up staging workflow:

- `n8n-workflows/003-multi-brand-content-intake-orchestrator.json` defines the separate inactive `STAGING - Multi-Brand Content Intake Orchestrator` workflow so the Social Engine does not absorb more intake/research/brand-routing logic.
- Webhook path: `multi-brand-content-intake-staging`.
- Smoke payload: `{ "dryRun": true, "intakeSmoke": true, "source": "cursor-intake-orchestrator-smoke" }`.
- The smoke route validates local fixtures, removes X/Twitter targets, blocks the missing brand, builds Social Engine dry-run handoff payloads for non-blocked requests, and does not call Publer, Google Sheets, Google Drive, Brevo, CMS, or the Social Engine.

## Phase 4 Analytics and Performance Marketing Plan

Phase 4 should add an analytics branch without loosening the existing safety model. `dryRun=true`, approved-state gates, Publer-disabled staging behavior, X/Twitter policy disabling, and `content_quality_status=blocked` protections must remain in place.

Target operating loop:

```text
publish -> collect metrics -> normalize -> score -> learn -> adjust calendar/prompts/repost_queue -> publish improved variants
```

### Proposed n8n Nodes

Add these nodes as a separate weekly review branch, not in the live Publer scheduling path:

1. `Fetch Publer Insights`
   - HTTP Request using `Publer Header Auth`.
   - Requires confirmed Publer plan/API scope for analytics.
   - Reads post-level metrics for the configured lookback window.

2. `Import Publer Export Fallback`
   - Google Sheets or file-import node for manually exported Publer analytics CSV.
   - Used when API analytics are unavailable.
   - Sets `source_system=publer_export` and `data_quality=partial` when columns are missing.

3. `Import GSC Queries`
   - Google Search Console API through Google OAuth when available, or a Google Sheets/CSV export fallback.
   - Imports query, page, impressions, clicks, CTR, position, country, device, and date window.

4. `Normalize Metrics`
   - Code node that maps Publer/API/export/native-platform fields into the canonical `content_performance` schema.
   - Normalizes platform names, unavailable metrics, metric windows, and post IDs.
   - Preserves Bluesky and TikTok limitations instead of inventing values.

5. `Compute Scores`
   - Code node that calculates `performance_score`, `video_score`, `topic_opportunity_score`, and `repost_priority_score`.
   - Blocks or lowers eligibility when governance signals are weak.

6. `Upsert content_performance`
   - Google Sheets upsert keyed by `post_id + platform + metric_window_days`.
   - Stores source system, data quality, score fields, and last collected timestamp.

7. `Build repost_queue`
   - Code node that adds eligible evergreen winners after cooldown.
   - Requires changed hook, format, CTA, or platform timing for any repost.
   - Rejects unsafe meme/provocation/content-quality patterns even when raw reach is high.

8. `Build prompt_feedback`
   - Code node that turns clean learnings into scoped prompt updates.
   - Separates ICP, beginner clarity, meme, provocation, and search learning.
   - Marks unsafe learnings as `blocked_by_governance`.

9. `Send Weekly Review`
   - Email or Sheet summary that writes to `weekly_social_review`.
   - Includes hypothesis result, one next test variable, top/bottom posts, GSC opportunities, UTM learnings, repost candidates, and governance notes.

### Phase 4 Sheet Dependencies

Before implementing the nodes, create these tabs and columns as documented in `docs/CONTENT_MARKETING_ENGINE.md`:

```text
content_performance
search_console_queries
topic_opportunities
repost_queue
prompt_feedback
weekly_social_review
```

### Risks and Limitations

- Publer analytics may require Business/Enterprise plan access and an analytics-capable API scope.
- Publer export fallback may omit saves, profile visits, retention, or account-specific metadata.
- Bluesky may not provide true impressions; do not synthesize reach metrics.
- TikTok native retention, average watch time, and completion data may require manual/native export or separate API access.
- Small early samples can create false winners. Require repeated clean signals before changing prompts, calendar allocation, or provocation level.
- GA4/UTM attribution can undercount due to consent, app/browser behavior, and cross-device sessions.
- Performance data must not override brand-safety, claim-safety, meme, provocation, source, or human-review gates.

## Key Risks

### News Selection

Previous risk: the news branch was built around the first returned article. That is not reliable enough for scheduled brand content.

Required change:

- Fetch multiple candidates.
- Normalize fields into `source_name`, `source_url`, `source_published_at`, `title`, `description`.
- Score each item.
- Deduplicate against prior `source_url` and topic.
- Save as `needs_review`, not `scheduled`.

Production follow-up:

- Persist all accepted and rejected candidates to `news_candidates`.
- Add reviewer notes and decision history before any candidate becomes a social or blog draft.
- Refresh the allowlist and blocklist monthly.

### Review Gate

Current risk: the workflow can move generated content toward scheduling too quickly.

Required change:

Only Publer scheduling should happen when:

```text
state = approved
review_status = approved
media_url exists for image/carousel posts
platform account exists
scheduled_date is in the future
```

### Template Governance

Current status: the `Build: HTML Slide Content` node recreates the canonical social mask from `src/assets/keymoji-socialmedia-mask-display-october.png`. The finished visual reference is `src/assets/keymoji-uncategorized-10.jpeg`.

Current risk: the HTML image mask is still embedded inside a large n8n Code node. That makes design changes hard to review and easy to fork from the Keymoji design system.

Required change:

- Move templates to versioned repo files under `templates/social/`.
- Keep n8n responsible for injecting approved fields into templates.
- Keep the exact social post structure: `KEYMOJI.WTF` top left, orange number pill top right, headline below the brand line, emoji sequence in the rounded lower bar, label below the bar, and arrow lower right.

### Publer Payload

Current risk: generated captions and media are scheduled without enough campaign metadata.

Required change:

- Add `campaign_id`, `utm_campaign`, `utm_content`, `source_url`, `review_status`, and `asset_template` to the rows.
- Keep account mapping in n8n Variables.
- Keep `first_comment` optional and platform-aware.

### Memes

Current risk: no meme library exists.

Required change:

- Add a `meme_library` sheet.
- Only use manually approved, brand-safe meme formats.
- Never use breach victims, active attacks, tragedies, or identifiable people as jokes.
- Use a cooldown through `last_used_at` and `max_uses_per_quarter`.

## Required Sheet Tabs

### `social_posts`

Use the extended schema from `docs/CONTENT_MARKETING_ENGINE.md`.

### `news_candidates`

```text
candidate_id
source_name
source_url
source_published_at
title
description
topic
source_score
dedupe_key
decision
review_notes
created_at
```

### `meme_library`

```text
meme_id
meme_name
format
source_url
license_status
allowed_platforms
brand_safety
topic_fit
last_used_at
max_uses_per_quarter
template_notes
```

### `content_performance`

```text
post_id
platform
published_at
impressions
engagements
clicks
profile_visits
installs_attributed
notes
```

## Target Workflow Changes

1. Replace the first-article news branch with a `Fetch News Candidates` branch. Done locally through `Score News Candidates`.
2. Add a `Score News Candidates` Code node. Done locally.
3. Append candidates to `news_candidates`. Still pending until the Sheet tab is confirmed.
4. Create social post drafts only when `source_score >= 65`.
5. Set new drafts to `state=drafted` and `review_status=needs_review`.
6. Add a filter before Publer: only approved rows pass. Done locally through approval, preflight, dry-run, and Publer payload gates.
7. Use `asset_template` to select a template from `templates/social/`; the default feed template is `keymoji-feed-1080x1080`.
8. Add UTM fields before Publer scheduling.
9. Schedule only into the two weekly slots during the first three months.
10. Send a Brevo report listing generated drafts, rejected candidates, and scheduled posts.

## Phase 2 Next Steps

- Add a dedicated `news_candidates` Sheet tab and map `candidate_id`, `source_score`, `decision`, `review_notes`, and `dedupe_key`.
- Add a parser/validator node for blog output before `Save Blog Draft to Sheet (blog tab)` so invalid JSON or missing AI-citation fields do not append partial drafts.
- Add the expanded blog validation columns to the Sheet: `target_query`, `search_intent`, `faq_questions`, `sources`, `last_updated`, `author`, `schema_type`, `internal_links`, and `cta`.
- Add a `content_performance` read step that feeds top hook patterns, share triggers, repost cooldowns, and install-attributed results back into future prompt inputs.
- Keep `dryRun=true` until the Sheet schemas, Publer payload shape, and reviewer workflow have been verified end to end.

## Source Allowlist

Initial candidates:

- Safeguard Threat Feed for supply-chain CVE/security context.
- defend.network for CVE and daily briefing data with attribution.
- Hacker News Algolia/Firebase for developer discussion signals.
- GDELT for broader discovery when strict filtering is used.

NewsAPI should stay optional until its current plan terms are confirmed for production scheduling.

## Definition of Ready

The workflow is ready for campaign use when:

- No API values are stored in workflow JSON.
- The Sheet has review fields.
- News candidates are scored and saved before content generation.
- No AI-generated post can reach Publer without approval.
- Media templates are versioned or copied from versioned repo templates.
- A weekly report shows created drafts, approved scheduled posts, and rejected candidates.
