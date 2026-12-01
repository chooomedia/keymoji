# Keymoji Performance Analytics Loop

This document prepares Phase 4 of the Keymoji social engine: collecting Publer, UTM, Google Search Console, and manual/native-platform performance signals into Google Sheets so future n8n nodes can score content, queue safe reposts, and improve prompts without bypassing review gates.

## Safety Boundaries

- Do not schedule or publish content from this loop.
- Keep `dryRun=true` until a human verifies the full staging path.
- Do not overwrite existing Google Sheet data. Setup steps may only create missing tabs or add a header row to an empty tab.
- Keep X/Twitter policy-disabled for automation.
- Do not let performance data override brand safety, claim safety, source, meme, provocation, or human-review gates.
- Treat unavailable metrics as `null` with `data_quality=partial`, not as zero.

## Google Sheet Tabs

Use the existing Keymoji Google Sheet configured in `Workflow Config.analyticsSheetId`.

Exact tab names:

```text
content_performance
search_console_queries
topic_opportunities
repost_queue
prompt_feedback
weekly_social_review
```

## Header Rows

### `content_performance`

```text
performance_id
post_id
campaign_id
utm_campaign
utm_content
platform
content_mode
pillar
language
published_at
metric_start_date
metric_end_date
metric_window_days
source_system
source_record_id
source_post_url
data_quality
impressions
reach
engagements
engagement_rate
likes
comments
shares
saves
clicks
profile_visits
video_views
avg_watch_time_seconds
completion_rate
installs_attributed
signups_attributed
pro_upgrades_attributed
hook_pattern
share_trigger
content_quality_status
content_quality_score
brand_safety_score
claim_evidence_score
performance_score
video_score
topic_opportunity_score
repost_priority_score
repost_eligible
repost_block_reason
notes
last_collected_at
```

### `search_console_queries`

```text
gsc_id
query
page
country
device
date_start
date_end
impressions
clicks
ctr
average_position
query_trend
target_query
search_intent
journey_stage
content_opportunity
recommended_action
ai_citation_block_needed
brand_safety_notes
review_status
source_system
data_quality
last_collected_at
```

### `topic_opportunities`

```text
opportunity_id
source_system
source_query
source_page
topic
target_query
search_intent
journey_stage
recommended_content_type
recommended_platforms
campaign_id
pillar
icp
priority_score
topic_opportunity_score
reason
ai_citation_block_needed
source_urls
brand_safety_notes
review_status
owner
created_at
updated_at
```

### `repost_queue`

```text
repost_id
source_post_id
source_platform
campaign_id
utm_campaign
original_utm_content
recommended_platform
recommended_format
recommended_hook_change
recommended_cta_change
recommended_publish_window
repost_reason
performance_score
repost_priority_score
cooldown_days
earliest_repost_at
repost_status
blocked_reason
content_quality_status
meme_safety_status
provocation_safety_status
claim_evidence_status
human_review_required
assigned_to
created_at
updated_at
notes
```

### `prompt_feedback`

```text
feedback_id
source_system
source_post_id
source_platform
campaign_id
feedback_type
learning_area
learning_summary
evidence_metric
evidence_value
recommended_prompt_change
governance_status
blocked_reason
applies_to_platforms
applies_to_content_modes
priority
review_status
accepted_at
expires_at
created_at
updated_at
notes
```

### `weekly_social_review`

```text
review_id
week_start
week_end
lookback_days
summary
hypothesis
test_variable
result
top_posts
bottom_posts
gsc_opportunities
utm_learnings
repost_candidates
prompt_feedback_items
governance_notes
publer_source_mode
gsc_source_mode
data_quality_notes
next_action
owner
created_at
```

## Scoring Pseudo-Code

Normalize all inputs before scoring:

```text
safeRate(numerator, denominator):
  if denominator is null or denominator <= 0:
    return null
  return numerator / denominator

normalizeMetric(value, benchmark):
  if value is null or benchmark is null or benchmark <= 0:
    return null
  return min(100, round((value / benchmark) * 100))

qualityGate(item):
  if item.content_quality_status == "blocked":
    return "blocked_content_quality"
  if item.meme_safety_status == "blocked":
    return "blocked_meme_safety"
  if item.provocation_safety_status == "blocked":
    return "blocked_provocation_safety"
  if item.claim_evidence_status == "blocked":
    return "blocked_claim_evidence"
  if item.platform in ["x", "twitter"]:
    return "blocked_x_twitter_policy"
  return null
```

Performance score:

```text
engagement_rate = safeRate(engagements, impressions)
save_rate = safeRate(saves, impressions)
share_rate = safeRate(shares, impressions)
comment_rate = safeRate(comments, impressions)
click_rate = safeRate(clicks, impressions)
install_rate = safeRate(installs_attributed, clicks)

performance_score =
  0.20 * normalizeMetric(engagement_rate, platform_benchmark.engagement_rate) +
  0.20 * normalizeMetric(save_rate, platform_benchmark.save_rate) +
  0.20 * normalizeMetric(share_rate, platform_benchmark.share_rate) +
  0.15 * normalizeMetric(comment_rate, platform_benchmark.comment_rate) +
  0.15 * normalizeMetric(click_rate, platform_benchmark.click_rate) +
  0.10 * normalizeMetric(install_rate, platform_benchmark.install_rate)

if data_quality == "partial":
  performance_score = performance_score * 0.85

if qualityGate(item) is not null:
  performance_score = min(performance_score, 39)
```

Video score:

```text
video_score =
  0.35 * normalizeMetric(completion_rate, platform_benchmark.completion_rate) +
  0.25 * normalizeMetric(avg_watch_time_seconds, platform_benchmark.avg_watch_time_seconds) +
  0.20 * normalizeMetric(shares, platform_benchmark.shares) +
  0.20 * normalizeMetric(saves, platform_benchmark.saves)

if media_type != "video":
  video_score = null
```

Topic opportunity score:

```text
gsc_ctr_gap = max(0, expected_ctr_by_position(average_position) - ctr)
impression_score = normalizeMetric(impressions, gsc_benchmark.impressions)
ctr_gap_score = normalizeMetric(gsc_ctr_gap, gsc_benchmark.ctr_gap)
position_score = 100 if average_position <= 20 else 70 if average_position <= 50 else 40
icp_fit_bonus = 15 if query matches Keymoji ICP/topic terms else 0

topic_opportunity_score =
  0.35 * impression_score +
  0.25 * ctr_gap_score +
  0.20 * position_score +
  0.20 * icp_fit_score +
  icp_fit_bonus

if query requires unsupported security claims:
  topic_opportunity_score = min(topic_opportunity_score, 40)
```

Repost priority:

```text
cooldown_ok = now >= published_at + repostCooldownDays
has_clear_change = recommended_hook_change or recommended_format or recommended_cta_change or recommended_publish_window
block_reason = qualityGate(item)

if block_reason:
  repost_eligible = false
  repost_block_reason = block_reason
else if not cooldown_ok:
  repost_eligible = false
  repost_block_reason = "cooldown_active"
else if not has_clear_change:
  repost_eligible = false
  repost_block_reason = "no_meaningful_variant"
else if content_mode == "news_reactive" and source_is_stale_or_inaccurate:
  repost_eligible = false
  repost_block_reason = "stale_news_reactive_source"
else:
  repost_eligible = performance_score >= performanceScoreThreshold

repost_priority_score =
  0.50 * performance_score +
  0.20 * normalizeMetric(saves + shares, platform_benchmark.saves_shares) +
  0.15 * normalizeMetric(clicks + installs_attributed, platform_benchmark.clicks_installs) +
  0.15 * content_quality_score
```

## Publer Analytics: API-First vs Export Fallback

Recommended first implementation path for Publer is export-first until the account plan and API analytics scope are confirmed. Publer API analytics may require Business/Enterprise access and an analytics-capable scope, while CSV/export imports are enough to validate schemas, scoring, and weekly review logic without scheduling or publishing.

API-first path when available:

```text
1. Confirm Publer plan, workspace ID, and analytics/insights API scope.
2. Keep `Fetch Publer Insights` disabled until staging credentials are selected.
3. Fetch post-level metrics for `analyticsLookbackDays`.
4. Preserve Publer IDs and URLs as `source_record_id` and `source_post_url`.
5. Normalize missing platform metrics to `null`.
6. Upsert by `post_id + platform + metric_window_days + metric_end_date`.
```

CSV/export fallback path:

```text
1. Export Publer analytics manually without secrets.
2. Paste/import the export into a staging import sheet or file.
3. Run `Import Publer Export Fallback`.
4. Set `source_system=publer_export`.
5. Set `data_quality=partial` when saves, retention, profile visits, or account metadata are missing.
6. Normalize into `content_performance` with the same upsert key as the API path.
```

Optional native-platform exports can be imported the same way for metrics Publer does not expose, especially TikTok retention and Bluesky-specific engagement signals.

## Export-First Smoke Test

Use the local smoke test before adding Publer analytics API nodes, Sheet automation, or scheduled n8n branches. It reads only local fixture CSV files, keeps X/Twitter policy-disabled, and does not write to Google Sheets, Publer, or n8n.

Fixture files:

```text
docs/fixtures/publer-analytics-export-smoke.csv
docs/fixtures/gsc-query-export-smoke.csv
```

Run:

```bash
node scripts/validate-publer-analytics-export.js
```

Optional explicit paths:

```bash
node scripts/validate-publer-analytics-export.js docs/fixtures/publer-analytics-export-smoke.csv docs/fixtures/gsc-query-export-smoke.csv
```

Expected Publer smoke results:

```text
KM-SMOKE-001 | instagram | performance_score=100 | repost_priority_score=98.8 | repost_eligible=true
KM-SMOKE-002 | linkedin | performance_score=55.5 | repost_priority_score=71.4 | repost_eligible=false | block=below_performance_threshold
KM-SMOKE-003 | tiktok | performance_score=11.3 | repost_priority_score=20.8 | repost_eligible=false | block=cooldown_active
```

Expected generated objects:

```text
content_performance: 3 normalized rows
repost_queue: 1 needs_review candidate for KM-SMOKE-001
prompt_feedback: 2 needs_review learning items
search_console_queries: 3 optional export-fallback rows
topic_opportunities: 3 optional needs_review opportunities
weekly_social_review: 1 smoke summary row
```

If a fixture or future export includes `platform=x` or `platform=twitter`, the local script skips the row with `blocked_x_twitter_policy`. Do not use this smoke test to activate live API-first Publer analytics, scheduling, or real Sheet writes.

## Final Phase-4 Smoke Validation

Status: export-first Phase-4 baseline is ready for controlled staging import, but not for production automation.

Validated locally on 2026-07-12:

```text
node --check scripts/validate-publer-analytics-export.js
node scripts/validate-publer-analytics-export.js
node -e "JSON.parse(require('fs').readFileSync('n8n-workflows/002-social-media-engine-v2.json','utf8'))"
```

Local score results:

```text
KM-SMOKE-001 | instagram | performance_score=100 | repost_priority_score=98.8 | repost_eligible=true | block=none
KM-SMOKE-002 | linkedin | performance_score=55.5 | repost_priority_score=71.4 | repost_eligible=false | block=below_performance_threshold
KM-SMOKE-003 | tiktok | performance_score=11.3 | repost_priority_score=20.8 | repost_eligible=false | block=cooldown_active
```

Generated local objects:

```text
content_performance: 3 rows
repost_queue: 1 needs_review candidate
prompt_feedback: 2 needs_review learning items
search_console_queries: 3 export-fallback rows
topic_opportunities: 3 needs_review opportunities
weekly_social_review: 1 smoke summary row
skipped_rows: 0 for the fixture
```

The workflow export now includes a Webhook-gated, dry-run-only smoke path:

```text
Route: Analytics Export Smoke
Inject: Publer Analytics Fixture
Compute: Performance Scores
Build: Repost Queue
Build: Prompt Feedback
```

The route only matches a staging webhook payload with `dryRun=true`, `analyticsSmoke=true`, and `source=cursor-analytics-export-smoke`. The normal social workflow remains on the router's false output. The smoke path uses embedded fixture snapshots and Code nodes only; it has no Publer API node, Google Sheets node, Google Drive node, email node, or scheduling node.

Additional workflow safety result:

```text
X/Twitter policy probe: blocked_x_twitter_policy
Publer writes: 0
Google Sheet writes: 0
Scheduled posts: 0
```

Staging sync/test decision: not run in this pass. The local workflow JSON is parseable and connection-safe, so the next staging action should be an import into a disabled/staging workflow, followed by a single webhook call:

```json
{
  "dryRun": true,
  "analyticsSmoke": true,
  "source": "cursor-analytics-export-smoke"
}
```

Go/No-Go checklist before production:

```text
[x] Export-first fixture scoring validated locally.
[x] Repost queue remains human-review-only.
[x] Prompt feedback remains needs_review and does not auto-change prompts.
[x] X/Twitter remains policy-disabled.
[x] Workflow smoke path has no external write nodes.
[ ] Import into staging and confirm the five smoke nodes execute.
[ ] Confirm the smoke route does not continue into social_posts, Publer, Sheets, Drive, or Brevo.
[ ] Create/verify analytics Sheet tabs in a staging copy only.
[ ] Confirm Publer analytics plan/API scope before adding any API-first analytics node.
[ ] Add production upserts only after idempotent keys and human review fields are verified.
```

Next productive step: import the updated workflow into the staging workflow while keeping the workflow inactive or manually triggered, run the one dry-run smoke webhook, inspect the five smoke node outputs, then deactivate the workflow again.

## Google Search Console: API-First vs Export Fallback

Recommended first implementation path for GSC is API-first if a read-only OAuth credential is available in n8n, because Search Console query/page data has a stable API shape and does not affect publishing. If OAuth is not ready, use export-first into `search_console_queries`.

API-first path:

```text
1. Create/select `Google Search Console account` as a read-only Google OAuth2 credential.
2. Query the verified Keymoji property by `date_start`, `date_end`, `query`, `page`, `country`, and `device`.
3. Write raw query rows to `search_console_queries`.
4. Cluster repeated query/page patterns into `topic_opportunities`.
5. Mark opportunities `review_status=needs_review` by default.
```

Export fallback path:

```text
1. Export query/page performance from Search Console.
2. Paste/import it into a staging import sheet or CSV.
3. Normalize columns into `search_console_queries`.
4. Keep `source_system=gsc_export` and `data_quality=partial`.
5. Build reviewed opportunities only after query intent and brand safety are checked.
```

## n8n Node Order

Add the Phase 4 branch separately from the live scheduling path:

```text
Manual Trigger: Setup Performance Tabs (disabled until used)
Workflow Config
Build Performance Sheet Schema
Check Existing Sheet Tabs
Create Missing Sheet Tabs
Write Header Row Only If Empty
Setup Summary

Weekly Analytics Trigger (disabled in staging until credentials are verified)
Workflow Config
Fetch Publer Insights (disabled until API scope confirmed)
Import Publer Export Fallback
Import GSC Queries
Normalize Metrics
Compute Scores
Upsert content_performance
Build repost_queue
Build prompt_feedback
Build topic_opportunities
Store weekly_social_review
Send Weekly Review
```

The setup route must be manual/staging-only and idempotent:

```text
for each required tab:
  if tab does not exist:
    create tab
    write header row
  else if first row is empty:
    write header row
  else:
    compare headers
    report missing or extra columns
    do not overwrite
```

## Dry-Run Testing Steps

```text
1. Import the workflow into staging only.
2. Keep `dryRun=true`.
3. Keep `Schedule Post in Publer API` disabled.
4. Keep any Publer analytics API node disabled until plan/scope is confirmed.
5. Run the manual setup route against a copied/staging Google Sheet first.
6. Verify the six tabs exist and header rows match this document.
7. Run the export fallback with 1-3 sample rows.
8. Verify `content_performance`, `topic_opportunities`, `repost_queue`, `prompt_feedback`, and `weekly_social_review` receive only test rows.
9. Confirm no Publer scheduling execution occurred.
10. Disable the setup route after verification.
```

## Implementation Decision

Use an export-first baseline for Publer/social performance and an API-first path for GSC when read-only OAuth is available. This unblocks the Sheet schema, scoring code, and weekly review loop without depending on Publer Business/Enterprise analytics scope or triggering live scheduling. Once Publer analytics scope is confirmed, the API node can replace the export source while keeping the same canonical tabs and upsert keys.
