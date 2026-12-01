# Keymoji Content Marketing Engine

This document defines the three-month launch and social content workflow around the Keymoji browser extension. It is written as an operating model for the existing n8n workflow, Publer scheduling, blog content, and generated media assets.

## Strategy Principles

- Use existing Keymoji positioning: privacy-first, memorable, secure, multilingual, friendly, and Swiss-precise.
- Do not publish unverified security claims or fear-driven content without context.
- Use news as a source of relevance, not as a source of panic.
- Every generated post needs a source, a review status, and a campaign ID before Publer scheduling.
- Memes are allowed only as brand-safe remix formats, not as random internet scraping.
- Blog and social should share one design language: Keymoji logo, Aubergine/Creme/Yellow palette, rounded cards, full-radius CTAs, and minimal text overlays.

## Agent Contexts

Use these `.agents` files as the operating context for generators and review agents:

- `.agents/product-marketing-context.md`: positioning, ICP priority, launch goals, and claim boundaries.
- `.agents/content-governance-context.md`: claim rules, newsjacking rules, meme permissions, source requirements, and human review definition.
- `.agents/aio-geo-seo-context.md`: AI-citable blog patterns, schema targets, source fields, freshness, and internal-link requirements.
- `.agents/social-ops-context.md`: platform roles, hook patterns, engagement routine, performance metrics, repost rules, and creator-pattern mining.

## Three-Month Campaign Structure

### Month 1: Extension Launch

Goal: explain the browser extension and earn first installs.

Content pillars:

- Extension utility: generate locally in the browser.
- Explicit control: prompt appears on password fields, insertion requires click.
- Privacy: no account, no tracking, no generated Keymojis on servers.
- Memorability: emoji passwords are easier to remember than random strings.

Weekly cadence:

- 1 blog post or launch update.
- 2 curated social posts from validated privacy/security context.
- 2 product-led posts from the extension storyboard.
- 1 lightweight community or meme-format post if it fits the brand.

Core blog topics:

- “Keymoji Browser Extension: Secure Emoji Passwords Directly in Your Browser”
- “Why Password Generators Should Be Local by Default”
- “How Keymoji Inserts Passwords Only After Your Confirmation”
- “Emoji Passwords: Memorable Does Not Have to Mean Weak”

### Month 2: Trust and Education

Goal: build authority around privacy, password hygiene, and safer browser habits.

Content pillars:

- Local generation and browser privacy.
- Password reuse risks.
- Phishing-resistant habits.
- GDPR and data minimization.
- Swiss AI and user-controlled AI settings.

Weekly cadence:

- 1 educational blog post.
- 2 validated news-reaction posts.
- 2 evergreen educational posts.
- 1 comparison or myth-busting post.

Core blog topics:

- “What Makes a Password Memorable and Secure?”
- “Password Reuse: The Quiet Risk Most People Still Ignore”
- “Browser Extensions and Privacy: What Users Should Check”
- “Data Minimization for Everyday Security Tools”

### Month 3: Optimization and Compounding

Goal: turn launch learnings into repeatable organic growth.

Content pillars:

- User objections and FAQs.
- Store reviews and feedback loops.
- Searchable privacy/security content.
- Repurposed high-performing social posts.
- Blog-to-social and social-to-blog feedback.

Weekly cadence:

- 1 blog post based on prior top-performing post or user question.
- 2 validated news-reaction posts.
- 2 repurposed evergreen posts.
- 1 launch milestone, changelog, or behind-the-scenes post.

Core blog topics:

- “Keymoji Extension FAQ”
- “How to Choose a Privacy-Friendly Browser Extension”
- “Emoji Password Examples and When to Use Them”
- “What We Learned Launching a Privacy-First Password Extension”

## Channel Model

### Owned

- Website top bar and extension promo modal.
- Blog posts under the existing blog system.
- Privacy page and version/update page.
- Optional email or Brevo report if an audience list is actively maintained.

### Rented

- LinkedIn: educational and privacy/security thought leadership.
- Instagram: visual explainers, carousel slides, simple tips.
- TikTok/Reels: short scripts generated as drafts, manually reviewed/rendered.
- Facebook: accessible security tips and product explainers.
- Threads: short conversational launch learnings and practical privacy/security takeaways.
- Bluesky: concise conversational posts around privacy, password habits, and product learning.
- X/Twitter is not supported in the automated Publer scheduling path by Keymoji policy. If a row includes `x` or `twitter`, the workflow should emit `X/Twitter disabled by Keymoji policy` and skip Publer network/account scheduling for that platform.

## Platform Payload Rules

The n8n payload builder should adapt approved copy before Publer scheduling:

- Instagram: caption plus `emoji_bar`, visual tone, max about 8 hashtags, no link-heavy caption.
- LinkedIn: professional headline plus source or takeaway, max about 4 hashtags.
- TikTok: short hook, simple wording, max about 5 hashtags, media required.
- Bluesky: conversational copy capped around 300 characters with few hashtags.
- Threads: conversational copy capped around 500 characters with few hashtags.
- Facebook: explanatory copy with fewer hashtags.

Bluesky can be scheduled through Publer only when `publerBlueskyAccountId` is configured in `Workflow Config`. n8n Bluesky Header credentials are separate direct-API credentials and do not replace the Publer account ID mapping.

### Borrowed

- Product Hunt after Chrome listing approval.
- Indie Hacker / maker communities with transparent build-in-public posts.
- Privacy/security newsletters if the extension listing and privacy policy are ready.
- Browser-extension communities only with clear, non-spammy launch context.

## Publer Campaign Naming

Use consistent campaign IDs:

```text
km-ext-launch-m1
km-privacy-education-m2
km-security-habits-m2
km-extension-feedback-m3
km-evergreen-repurpose-m3
```

Use consistent UTMs:

```text
utm_source=publer
utm_medium=social
utm_campaign=<campaign_id>
utm_content=<post_id>-<platform>-<variant>
```

## Recommended Google Sheets Schema

Extend the existing `social_posts` tab with these fields:

```text
post_id
campaign_id
pillar
language
platform
icp
primary_icp
journey_stage
hook_type
media_type
asset_template
content_type
content_mode
provocation_level
meme_allowed
meme_safety_status
provocation_safety_status
meme_id
source_name
source_url
source_published_at
source_score
source_freshness_score
fact_status
review_status
target_query
search_intent
share_trigger
ai_citation_block
beginner_clarity_goal
duplicate_check_key
claim_evidence_required
content_quality_status
content_quality_score
content_quality_errors
content_quality_warnings
duplicate_risk_score
icp_fit_score
beginner_clarity_score
hook_strength_score
caption_en
caption_local
hashtags
media_url
alt_text
scheduled_date
state
publer_post_id
utm_campaign
utm_content
notes
```

Recommended states:

```text
idea -> drafted -> needs_review -> approved -> scheduled -> published -> archived
```

Recommended review statuses:

```text
unreviewed -> source_checked -> brand_checked -> approved -> rejected
```

## News Source Policy

Use free sources only when their terms allow derived content and attribution.

Preferred candidates:

- Safeguard Threat Feed: supply-chain CVEs and exploit availability. Use with attribution.
- defend.network: daily CVE and briefing data. Use with CC BY 4.0 attribution.
- Hacker News Algolia/Firebase: developer/security discussion signals, not factual authority by itself.
- GDELT: broader news discovery, requires stricter filtering and summarization review.

Use NewsAPI only if the current account terms allow the planned production workflow. If it is development-only, do not use it as the production source for scheduled content.

## Source Scoring

Each news candidate should receive a score from 0 to 100.

Scoring:

- Source quality: 0-25
- Recency: 0-20
- Keymoji relevance: 0-25
- User usefulness: 0-15
- Brand safety: 0-15

Reject automatically when:

- `source_url` is missing.
- The source is not allowlisted.
- The topic is unrelated to passwords, browser privacy, authentication, AI security, CVEs, phishing, or account safety.
- The headline is sensational without actionable user value.
- The item duplicates a previously used URL or near-identical topic.

Selection rules:

- Never select `articles[0]` blindly. Fetch multiple candidates, normalize them, score them, then select the highest-scoring accepted candidate.
- Preserve rejected candidates with `decision=rejected` and `review_notes` when the workflow destination supports a `news_candidates` tab.
- Use source allowlist, blocklist, recency, relevance, usefulness, brand safety, and dedupe signals before any AI draft is created.
- The AI draft input should contain only the selected candidate and explicit review metadata, not the raw NewsAPI response.

Minimum thresholds:

- Draft: 65+
- Needs human review: 65-79
- Auto-ready for review queue: 80+
- Never auto-schedule without `review_status=approved` during the first three months.

## Social Content Quality Validation

Every AI-generated or repurposed social draft should pass a local quality validator before it is saved as a usable draft or considered for scheduling. The validator is not a replacement for human approval; it is a pre-review filter that catches duplicates, weak ICP fit, confusing copy, unsafe claims, and unapproved meme/provocation formats.

### Validation Model

Required checks:

- Dedupe: compare `post_id`, `source_url`, `slide_headline`, `caption_en`, `caption_local`, `utm_content`, and `duplicate_check_key` against existing Sheet rows and Publer-scheduled text where available.
- ICP and beginner readability: favor privacy-conscious DACH users, extension evaluators, security-aware professionals, and SMB operators; keep the takeaway understandable for non-experts.
- Ethical persuasion / psychology layer: use clear framing, curiosity gap, loss or regret aversion, status-quo framing, social proof, and save/share triggers without deception, panic, or manipulation.
- Meme governance: allow only `content_mode=meme`, approved `meme_id`, or `meme_allowed=true`; block memes around breaches, ransomware, active attacks, victims, layoffs, tragedy, and identifiable people.
- Provocative opinion guardrails: allow only `contrarian_take` or `provocative_opinion`; mark thesis as opinion; require sources for factual claims; avoid toxic bias, FUD, absolute claims, and unproved accusations.

### Scorecard and Thresholds

Recommended fields and scoring:

```text
duplicate_risk_score: 0-100, lower is better
icp_fit_score: 0-100
beginner_clarity_score: 0-100
hook_strength_score: 0-100
claim_evidence_score: 0-100
brand_safety_score: 0-100
source_freshness_score: 0-100
content_quality_score: weighted total 0-100
```

Recommended outcome thresholds:

- `passed`: `content_quality_score >= 80`, `duplicate_risk_score <= 40`, `meme_safety_status=passed`, `provocation_safety_status=passed`, and no blocking errors.
- `needs_review`: `content_quality_score` between 60 and 79, duplicate risk between 41 and 69, missing non-critical evidence, weak beginner clarity, or moderate opinion/provocation risk.
- `blocked`: score below 60, duplicate risk 70+, absolute security promises, invented statistics, breach jokes, fear mongering, toxic bias, unsupported hard claims, unapproved incident memes, or provocation outside the allowed modes.

### Allowed Content Modes

Use one of:

```text
educational
news_reactive
meme
contrarian_take
provocative_opinion
blog_repurpose
```

For `contrarian_take` and `provocative_opinion`, the post must explicitly frame the thesis as opinion and keep factual statements source-backed. Strong opinions are allowed; false certainty is not.

## News Draft Pattern

News-reactive content must follow this sequence:

```text
calm relevance hook -> user takeaway -> Keymoji tie-in
```

Rules:

- Do not use fear hooks, panic language, breach jokes, or "act before it is too late" framing.
- Do not imply Keymoji prevents the incident or fully protects accounts.
- Cite `source_name`, `source_url`, and `source_published_at`.
- Save generated social/news drafts as `state=drafted` and `review_status=needs_review`.
- Human approval is required before scheduling or publishing.

## AI-Citation Blog Fields

Blog drafts intended for search or AI answers should include these machine-readable fields in addition to title, slug, meta description, body, and tags:

```text
target_query
search_intent
faq_questions
sources
last_updated
author
schema_type
internal_links
cta
```

Recommended schema targets:

- `BlogPosting` or `Article` for launch, education, and news-context posts.
- `FAQPage` when the draft includes three or more Q&A items.
- `HowTo` only for true step-by-step instructions.
- `ItemList` for checklists or comparison-style posts.

Every AI-citation block should be self-contained, answer one clear query, and avoid unsupported statistics.

## Twice-Weekly Scheduling Model

Recommended slots:

- Tuesday: validated news or educational post.
- Thursday: product-led, blog-led, or extension-led post.

Workflow rule:

```text
Only schedule when:
state = approved
review_status = approved
content_quality_status != blocked
scheduled_date is empty or in the future
platform account exists
source requirements are satisfied for news posts
media_url is public if media_type is image/carousel
```

This keeps n8n from posting unreviewed AI output directly to social channels.

## Meme Governance

Memes should be a controlled creative format, not random scraped content.

Create a `meme_library` sheet:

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

Rules:

- Use only memes with clear reuse rights or manually created original meme-style layouts.
- Avoid real people, sensitive incidents, tragedies, breach victims, and active cyberattacks as jokes.
- Do not use memes for high-severity security incidents.
- Keep meme ratio low: about 10-15 percent of social output.
- Always connect the joke to a useful takeaway.

## Existing n8n Workflow Audit

Current workflow file: `n8n-workflows/002-social-media-engine-v2.json`.

What already exists:

- Trigger via schedule, webhook, or manual run.
- Google Sheets `social_posts` input.
- Publer scheduled-post check and deduplication by `KM-...` IDs.
- Gemini caption and slide data generation.
- HTML-to-PNG rendering through htmlcsstoimage.
- Google Drive upload and public URL formatting.
- Publer scheduling.
- Sheet update after scheduling.
- News-reactive post and blog draft branch.
- Brevo daily report.

Key gaps:

- Current news branch uses a first-article pattern rather than scored selection.
- Review gates are not strict enough for the first three campaign months.
- The HTML image mask lives inside an n8n code node, which makes design governance hard.
- Meme library and reuse controls do not exist.
- Some workflow exports can contain credentials or variable values. Before committing workflow changes, ensure secrets live only in n8n Credentials or Variables.

## Target n8n Flow

```mermaid
flowchart TD
    triggerNode["Schedule or Webhook"] --> loadConfig["Load Variables"]
    loadConfig --> readSheet["Read social_posts"]
    loadConfig --> fetchNews["Fetch Allowlisted News"]
    fetchNews --> scoreNews["Score and Deduplicate News"]
    scoreNews --> createDrafts["Create Draft Rows"]
    readSheet --> filterApproved["Filter Approved Rows"]
    createDrafts --> humanReview["Human Review in Sheet"]
    humanReview --> filterApproved
    filterApproved --> buildCopy["Generate or Normalize Copy"]
    buildCopy --> buildAsset["Render Approved Template"]
    buildAsset --> uploadMedia["Upload Media to Drive"]
    uploadMedia --> schedulePubler["Schedule in Publer"]
    schedulePubler --> updateSheet["Update Sheet Status"]
    updateSheet --> report["Send Brevo Report"]
```

## Template Governance

Move toward versioned templates in the repo:

```text
templates/social/keymoji-feed-1080x1080.html
templates/social/keymoji-portrait-1080x1350.html
templates/social/keymoji-story-1080x1920.html
templates/social/keymoji-store-1280x800.html
```

The canonical feed mask is:

```text
src/assets/keymoji-socialmedia-mask-display-october.png
```

The example finished post is:

```text
src/assets/keymoji-uncategorized-10.jpeg
```

For 1080x1080 social posts, keep this layout:

- `KEYMOJI.WTF 🔗` in the top-left position.
- The continuous post number in the orange pill at the top right.
- The headline below the `KEYMOJI.WTF` brand line.
- The emoji sequence inside the existing lower rounded bar.
- The label `EMOJI PASSWORD GENERATOR` below the emoji bar unless a campaign-specific approved label is supplied.
- The arrow remains in the lower-right position.

Template variables:

```text
headline
emoji_bar
label
post_number
campaign_id
language
```

The n8n workflow should inject text into these templates instead of carrying large HTML strings inside code nodes.

## Phase 4: Analytics and Performance Marketing Loop

Phase 4 turns the launch engine into an agency-style performance system. The goal is not to publish more; it is to learn which ICP, hook, format, search intent, and repurposing patterns create qualified attention.

Operating loop:

```text
publish -> collect metrics -> normalize -> score -> learn -> adjust calendar/prompts/repost_queue -> publish improved variants
```

Primary data sources:

- Publer Analytics API when the plan and analytics scope allow it.
- Publer export fallback for accounts without API analytics access.
- GA4/UTM campaign data for sessions, engaged sessions, conversions, and installs.
- Google Search Console query/page data for search demand and CTR opportunities.
- n8n execution metadata for generated, validated, blocked, dry-run, and scheduled outcomes.
- Google Sheets as the review and learning database.
- Optional native platform exports for metrics Publer cannot expose, especially TikTok retention and Bluesky limitations.

X/Twitter remains policy-disabled for automated scheduling. Active platforms are Instagram, LinkedIn, TikTok, Threads, Bluesky, and optional Facebook.

### Phase 4 Sheet Tabs

Add these tabs alongside `social_posts`, `news_candidates`, and `meme_library`.

Implementation source of truth: use `docs/PERFORMANCE_ANALYTICS_LOOP.md` for exact Phase 4 tab names, header rows, score pseudo-code, API/export fallback steps, and staging dry-run setup. The field lists below remain the strategic overview.

#### `content_performance`

```text
post_id
platform
publer_post_id
campaign_id
topic_id
content_mode
published_at
metric_window_days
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
video_completion_rate
average_watch_time_seconds
utm_sessions
utm_engaged_sessions
utm_conversions
installs_attributed
source_system
data_quality
performance_score
video_score
notes
last_collected_at
```

#### `search_console_queries`

```text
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
content_opportunity
recommended_action
ai_citation_block_needed
brand_safety_notes
review_status
imported_at
```

#### `topic_opportunities`

```text
topic_id
source
source_reference
pillar
primary_icp
journey_stage
target_query
search_intent
content_mode
opportunity_type
impressions
ctr_gap
query_trend
social_signal
utm_signal
icp_fit_score
beginner_clarity_score
brand_safety_status
topic_opportunity_score
recommended_asset
owner
state
notes
created_at
```

#### `repost_queue`

```text
queue_id
source_post_id
topic_id
campaign_id
platform
recommended_platform
original_published_at
eligible_after
cooldown_days
reason
change_required
test_variable
success_metric
repost_priority_score
governance_status
review_status
state
scheduled_date
notes
created_at
```

#### `prompt_feedback`

```text
feedback_id
source_post_id
source_topic_id
learning_source
agent_context
prompt_section
test_variable
observed_signal
recommended_prompt_change
icp_learning
beginner_clarity_learning
meme_learning
provocation_learning
search_learning
governance_status
allowed_next_action
blocked_reason
state
created_at
```

#### `weekly_social_review`

```text
review_week
date_start
date_end
hypothesis
test_variable
success_metric
platform_focus
top_posts
bottom_posts
winning_pattern
losing_pattern
gsc_learning
utm_learning
icp_learning
beginner_clarity_learning
meme_learning
provocation_learning
calendar_adjustments
prompt_feedback_ids
repost_queue_ids
governance_notes
next_week_hypothesis
reviewer
review_status
```

### Score Formulas

Normalize every component to 0-100 before weighting. Use platform-native metrics where available and mark weak exports as `data_quality=partial`.

```text
performance_score =
  0.25 * normalized_engagement_rate +
  0.20 * normalized_saves_shares_comments +
  0.20 * normalized_clicks_profile_visits +
  0.20 * normalized_utm_engaged_or_installs +
  0.15 * content_quality_score
```

```text
video_score =
  0.30 * normalized_completion_rate +
  0.25 * normalized_average_watch_time +
  0.20 * normalized_shares_saves +
  0.15 * normalized_profile_visits_clicks +
  0.10 * beginner_clarity_score
```

```text
topic_opportunity_score =
  0.25 * normalized_impressions_or_social_signal +
  0.20 * normalized_ctr_gap +
  0.20 * query_trend_score +
  0.20 * icp_fit_score +
  0.15 * beginner_clarity_score
```

```text
repost_priority_score =
  0.35 * performance_score +
  0.20 * evergreen_fit_score +
  0.15 * platform_fit_score +
  0.15 * freshness_or_cooldown_score +
  0.15 * governance_confidence_score
```

Do not let any score override `brand_safety`, `claim_evidence`, `meme_safety_status`, or `provocation_safety_status`. A blocked governance status sets the next action to `do_not_repost`.

### Weekly Test Method

Test only one variable per week:

```text
hook | format | cta | provocation_level | platform_timing
```

Keep the topic family, ICP, and campaign stable enough to compare. Record the hypothesis in `weekly_social_review` before publishing the test batch.

### Publer API vs Export Fallback

Preferred path:

1. Use Publer Analytics API only when Business/Enterprise plan access and analytics scope are confirmed.
2. Fetch post-level metrics for the configured lookback window.
3. Normalize platform names, post IDs, timestamps, and unavailable metrics.
4. Upsert into `content_performance`.

Fallback path:

1. Export Publer analytics manually as CSV.
2. Import the export into n8n or paste it into a staging Sheet tab.
3. Run the same normalization and scoring path.
4. Preserve `source_system=publer_export` and `data_quality=partial` when columns are missing.

Native platform exports can supplement Publer when needed. TikTok retention and Bluesky impression-like reach should be treated as partial/manual unless the source proves otherwise.

### GSC and UTM Decision Rules

Google Search Console:

- High impressions and low CTR: create `topic_opportunities` for title, hook, meta, or blog-angle improvements.
- Rising queries: create social/news-reactive opportunities if they match ICP and governance rules.
- Query intent: map into `target_query` and `search_intent` before drafting.
- AI-citation gaps: add or improve definition, FAQ, how-to, comparison, or checklist blocks.

GA4/UTM:

- Use `utm_campaign=<campaign_id>` and `utm_content=<post_id>-<platform>-<variant>` for every scheduled social URL.
- Prefer engaged sessions, installs/signups, and conversion events over raw sessions.
- If social engagement is high but UTM quality is low, adjust CTA/landing promise before scaling the hook.
- If UTM quality is high but reach is low, test format, timing, or repurposing.

### `.agents` Validation in Phase 4

Every `topic_opportunities`, `repost_queue`, and `prompt_feedback` recommendation must pass the same operating contexts:

- `.agents/product-marketing-context.md`: ICP fit and launch goal alignment.
- `.agents/content-governance-context.md`: brand safety, claim safety, meme/provocation limits.
- `.agents/aio-geo-seo-context.md`: search intent, target query, and AI-citation block validation.
- `.agents/social-ops-context.md`: platform fit, share trigger, and repurpose/repost rules.

Validate these dimensions before approving any learning:

```text
icp_fit
beginner_clarity
hook_or_share_trigger
brand_safety
meme_safety
provocation_safety
aio_geo_search_intent
```

### 30/60/90 Day Rollout

Days 1-30:

- Add Sheet tabs and required columns.
- Start manual Publer export fallback and GSC export imports.
- Track UTMs consistently for every approved post.
- Run weekly reviews with one test variable.
- Keep `dryRun=true` until schemas and review gates are verified.

Days 31-60:

- Add Publer API ingestion if plan/scope are confirmed.
- Score posts and build `repost_queue` from clean signals.
- Feed accepted learnings into `prompt_feedback`.
- Start GSC-led title/hook/blog opportunities.
- Compare manual/native platform exports against Publer data quality.

Days 61-90:

- Automate weekly metric normalization and review summaries.
- Use repost/repurpose rules to compound evergreen winners.
- Use GSC rising queries for timely social/blog opportunities.
- Retire weak formats and prompts based on repeated evidence.
- Review whether the workflow is ready to move from dry-run to a controlled approved scheduling test.

## Weekly Operating Rhythm

Monday:

- Review source candidates.
- Approve or reject draft posts.
- Pick one blog topic.

Tuesday:

- Publish or schedule one validated news/education post.
- Engage manually with comments and relevant creators.

Wednesday:

- Prepare extension/product-led post.
- Generate or approve visual asset.

Thursday:

- Publish or schedule product/blog-led post.
- Add top-performing social insight to blog backlog.

Friday:

- Review Publer performance.
- Mark best/worst hooks.
- Update meme and source cooldowns.

Monthly:

- Refresh source allowlist.
- Review store conversion and install data.
- Update content pillars based on performance.
- Decide whether to raise or lower meme frequency.
