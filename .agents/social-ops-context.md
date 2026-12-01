# Social Ops Context — Keymoji

*Last updated: July 12, 2026*

## Purpose

Use this context for Keymoji social planning, draft generation, review, performance tracking, and repurposing during the extension launch.

## Platform Roles

- LinkedIn: trust-building, privacy/security education, launch updates, founder/product learning.
- Instagram: visual explainers, carousels, memorable password examples, light brand-safe humor.
- TikTok/Reels/Shorts: manual video drafts only; quick habit tips and product demos.
- Facebook: accessible security tips for non-technical users and small teams.
- Threads: short conversational posts, launch learnings, and practical security takeaways.
- Bluesky: concise conversational privacy/security notes and product learning; no thread requirement.
- X/Twitter: disabled for Keymoji auto-scheduling by policy; use only manually if the policy changes.

## Platform Payload Rules

The n8n `Build Platform Payloads` node applies platform-specific voice, text caps, hashtag caps, and warnings before Publer scheduling:

- Instagram: caption plus `emoji_bar`, visual tone, max about 8 hashtags, no link-heavy caption.
- LinkedIn: professional headline plus source or takeaway, max about 4 hashtags.
- TikTok: short hook, simple wording, max about 5 hashtags, media required.
- Bluesky: short conversational copy, max about 300 characters, few hashtags, no thread needed.
- Threads: short to medium conversational copy, max about 500 characters, few hashtags.
- Facebook: explanatory copy with fewer hashtags.
- X/Twitter: returns `X/Twitter disabled by Keymoji policy` and is not added to Publer networks/accounts.

Bluesky scheduling through Publer requires a configured Publer Bluesky account ID. Existing n8n Bluesky Header credentials are useful only for direct Bluesky API calls and do not replace Publer account mapping.

## Content Modes

Every social row should carry exactly one `content_mode`:

- `educational`: clear, practical teaching for privacy, password, browser, extension, and account-safety topics.
- `news_reactive`: source-backed current context with a calm user takeaway.
- `meme`: approved meme-library or original meme-style format, low frequency, no incident jokes.
- `contrarian_take`: opinion-led post that challenges a common assumption with caveats and source-backed facts.
- `provocative_opinion`: sharper founder/tech opinion with moderate provocation, no FUD, no toxic bias, no unsupported claims.
- `blog_repurpose`: social extraction from an existing Keymoji blog article or launch note.

## Social Quality Rubric

Review or validator agents should score drafts before approval:

```text
duplicate_risk_score: 0-100, lower is better
source_freshness_score: 0-100
icp_fit_score: 0-100
beginner_clarity_score: 0-100
hook_strength_score: 0-100
share_save_trigger_score: 0-100
brand_safety_score: 0-100
claim_evidence_score: 0-100
meme_safety_status: passed | needs_review | blocked
provocation_safety_status: passed | needs_review | blocked
```

Recommended outcomes:

- `passed`: total score >= 80, no blocked safety gates, duplicate risk <= 40.
- `needs_review`: total score 60-79, duplicate risk 41-69, weak beginner clarity, weak evidence, or moderate provocation.
- `blocked`: total score < 60, duplicate risk >= 70, breach jokes, fear framing, toxic bias, absolute security claims, unapproved memes, or unsupported hard factual claims.

Use simple-language review even for technical platforms: if a non-expert cannot repeat the takeaway after one read, rewrite.

## Hook Patterns

Preferred:
- Calm relevance: "A new browser-security story is a useful reminder..."
- Practical takeaway: "The habit to check today..."
- Curiosity: "A strong password is not useful if you cannot remember it."
- Product clarity: "Keymoji only inserts after you confirm."
- Friendly contrast: "Memorable does not have to mean reused."

Avoid:
- Fear hooks, panic, breach jokes, and "you are doomed" framing.
- Absolute claims about protection or crack resistance.
- Vague hype hooks that do not lead to a useful takeaway.

## Provocative Opinion Guardrails

Allowed only for `content_mode=contrarian_take` or `content_mode=provocative_opinion`:

- State the thesis as opinion, not as settled fact.
- Keep the useful takeaway visible in the first two paragraphs.
- Source factual claims about incidents, research, statistics, products, or named organizations.
- Cap tone at moderate provocation unless a human reviewer explicitly approves a higher level.
- Do not insult users, competitors, professions, or protected groups.
- Do not use panic, breach jokes, victim jokes, or "only Keymoji can save you" framing.

## Engagement Routine

Daily, when actively posting:

- Reply to all comments on Keymoji posts.
- Leave 5-10 thoughtful comments on privacy, indie hacker, browser-extension, or password-security posts.
- Save and tag useful creator/competitor patterns.
- Turn repeated audience questions into FAQ, carousel, or blog backlog items.

Weekly:

- Review best and worst hooks.
- Mark top posts for repurposing.
- Add performance notes to `content_performance`.
- Check source and meme cooldowns.

## Performance Metrics

Track by post and platform:

```text
post_id
platform
published_at
impressions
engagements
engagement_rate
comments
shares
saves
clicks
profile_visits
installs_attributed
hook_pattern
share_trigger
notes
```

Prioritize saves, shares, comments, profile visits, and install-attributed clicks over likes.

## Performance Marketing Loop

Use the social engine as a weekly learning system, not as an auto-posting machine:

```text
publish -> collect metrics -> normalize -> score -> learn -> adjust calendar/prompts/repost_queue -> publish improved variants
```

Data sources:

- Publer Analytics API when the account plan and analytics scope allow it.
- Publer CSV/export fallback when API analytics are unavailable.
- GA4/UTM traffic and conversion data for social landing sessions.
- Google Search Console query data for blog/search demand feedback.
- n8n execution metadata for generation, validation, dry-run, and scheduling outcomes.
- Google Sheets as the operating database.
- Optional native platform exports for retention, saves, or platform-only metrics that Publer does not expose.

Keep X/Twitter disabled for automated scheduling. Active platforms are Instagram, LinkedIn, TikTok, Threads, Bluesky, and optional Facebook.

## Weekly Review Cadence

Review every Friday or Monday before new content is approved:

- Collect last 7-14 days of social, UTM, GSC, and workflow data.
- Normalize metrics by platform because impressions, saves, retention, and profile visits are not equivalent.
- Review top 3 and bottom 3 posts by platform-specific success metric, not likes alone.
- Decide one next-week test variable: `hook`, `format`, `cta`, `provocation_level`, or `platform_timing`.
- Update `weekly_social_review` with hypothesis, result, learning, next action, and safety notes.
- Feed only accepted learnings into `prompt_feedback`, `topic_opportunities`, and `repost_queue`.

Hypothesis testing rule: test only one variable per week. Keep campaign, ICP, content mode, and topic family stable enough that the result can be interpreted.

## Platform-Specific Success Metrics

- LinkedIn: comments, saves, qualified profile visits, link clicks, and thoughtful replies. Use impressions only as reach context.
- Instagram: saves, shares, carousel completion where available, Reel watch time/retention, profile visits, and link sticker/bio clicks.
- TikTok: retention, average watch time, completion rate, shares, saves, and profile visits. Treat native retention as manual/API import when Publer cannot supply it.
- Threads: replies, reposts, quote-style discussion, profile visits, and link clicks.
- Bluesky: replies, reposts, likes, profile visits, and click signals. Do not assume true impressions are available.
- Facebook: shares, comments, saves, link clicks, and group/page relevance when used.

## Repost and Repurpose Rules

- Add a post to `repost_queue` only when it has a clear quality signal: saves, shares, comments with repeated questions, profile visits, install-attributed clicks, or above-threshold retention.
- Repost evergreen posts only after the configured cooldown, with a changed hook, format, CTA, or platform timing.
- Repurpose high-performing blog/social ideas into platform-native variants: LinkedIn framework, Instagram carousel, TikTok script, Threads/Bluesky conversation starter, and optional Facebook explainer.
- Do not repost news-reactive content unless the source is still accurate, current, and useful.
- Preserve one `campaign_id`, `topic_id`, and UTM family across variants so learning can be traced.
- Block reposts when brand safety, claim evidence, meme safety, or provocation safety deteriorates.

## Learning Rules

- ICP learning: increase future weight only when a post attracts qualified engagement from the intended ICP, not broad low-quality reach.
- Beginner clarity learning: raise clarity priority when comments show confusion, jargon friction, or repeated basic questions.
- Meme learning: increase meme frequency only when saves/shares and comments show the joke helped the takeaway. Do not increase meme use from likes alone.
- Provocation learning: raise `provocation_level` only when clean signals improve, such as thoughtful comments, saves, shares, and qualified clicks. Rage, quote-dunking, insults, or fear-driven reach are negative signals.
- Search learning: map repeated comments and GSC query patterns back to `target_query`, `search_intent`, and blog backlog opportunities.

## Repurposing & Repost Rules

- Repurpose only posts with a clear learning, saved/share signal, or repeated comment question.
- Turn blog posts into 2-4 social drafts: insight post, carousel, FAQ, and short script.
- Repost evergreen ideas after at least 30 days with a changed hook or format.
- Do not repost news-reactive content unless it remains accurate and useful.
- Keep one campaign ID and UTM family per content idea so performance can be traced.

## Viral / Shareability Layer

Every social draft should identify one share trigger:

- Saves time.
- Makes the reader look smart.
- Helps a friend avoid a common mistake.
- Gives a checklist or simple rule.
- Clarifies a confusing security concept.
- Shows a visual product behavior.

If there is no share trigger, keep the draft as internal notes or rewrite it.

## Creator & Competitor Pattern Mining

Maintain a light pattern log:

```text
account
platform
post_url
hook_pattern
format
topic
engagement_signal
what_to_adapt
what_to_avoid
date_collected
```

Adapt structure and learning, not wording. Do not scrape private communities or copy competitor claims without source validation.
