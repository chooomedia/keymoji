# Content Governance Context — Keymoji

*Last updated: July 12, 2026*

## Purpose

Use this context when generating, reviewing, or scheduling Keymoji blog and social content. It defines claim safety, newsjacking, meme, source, and human-review rules for the extension launch and social engine.

## Allowed Content Modes

Use one explicit `content_mode` for every generated social draft:

- `educational`: evergreen explainers, checklists, FAQs, product clarity, and practical account-safety habits.
- `news_reactive`: current-source commentary with source URL, publication date, calm relevance, and human review.
- `meme`: original or approved meme-library formats about everyday password friction, never incidents or victims.
- `contrarian_take`: clearly marked opinion that challenges common advice with evidence-aware nuance.
- `provocative_opinion`: sharper founder/tech-style opinion that is still sourced where factual, non-toxic, and no-fear.
- `blog_repurpose`: social adaptation of an existing Keymoji article, preserving source and claim boundaries.

## Social Content Quality Rubric

Score every generated post from 0-100 before it can move beyond draft:

```text
duplicate_risk: 0-15, lower is better
source_freshness: 0-10
icp_fit: 0-15
beginner_clarity: 0-15
hook_strength: 0-15
share_save_trigger: 0-10
brand_safety: 0-10
claim_evidence: 0-10
meme_suitability: pass/warn/block
provocation_safety: pass/warn/block
```

Recommended thresholds:

- `passed`: score >= 80, no blocking errors, duplicate risk <= 40.
- `needs_review`: score 60-79, unsupported opinion nuance, weak clarity, missing non-critical source context, or duplicate risk 41-69.
- `blocked`: score < 60, duplicate risk >= 70, missing required source for factual claims, fear framing, breach jokes, absolute security promises, toxic bias, or unapproved incident memes.

Each validator output should preserve:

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

## Claim Rules

- Make practical, qualified claims: "helps create memorable stronger passwords" and "designed for privacy-conscious users."
- Do not claim Keymoji prevents breaches, phishing, malware, credential theft, or account compromise.
- Avoid absolute security language: `uncrackable`, `hack-proof`, `breach-proof`, `guaranteed`, `100% secure`, `impossible to crack`, `bulletproof`.
- Do not invent statistics, benchmarks, user numbers, rankings, quotes, or source conclusions.
- For security, privacy, breach, CVE, or regulatory claims, include a source name, URL, and publication or access date.
- Keep product claims aligned with shipped behavior. If a feature is not shipped, frame it as planned or omit it.

## Newsjacking Rules

- News is a relevance signal, not the story. The output should follow: calm relevance hook -> user takeaway -> Keymoji tie-in.
- Never use `articles[0]` blindly. Select from multiple candidates using allowlist, recency, relevance, usefulness, brand safety, and dedupe checks.
- Only use sources that are allowlisted or manually approved for the current campaign.
- Reject news items that are sensational without a useful account-safety takeaway.
- Do not joke about breaches, victims, active attacks, ransomware, outages, regulatory penalties, or identifiable people.
- Use incident/news content only as `needs_review` drafts until a human confirms source fit and tone.

## Meme Rules

Allowed:
- Original Keymoji-style memes about everyday password frustration.
- Lightweight humor about forgetting passwords, password reuse habits, or browser-extension clarity.
- Remix formats with documented rights or manually created templates in the `meme_library`.

Not allowed:
- Breach victims, active attacks, war, tragedy, layoffs, real private individuals, or identifiable incident targets.
- Screenshots from private communities or copyrighted memes without reuse rights.
- Humor that implies users are stupid for poor security habits.
- High-severity security incidents as punchlines.

## Contrarian and Provocative Post Rules

Contrarian or provocative posts are allowed only when the mode is `contrarian_take` or `provocative_opinion`.

- Mark the thesis as opinion: "Opinion:", "Unpopular opinion:", or "My take:".
- Keep factual sentences source-backed when they mention security incidents, market behavior, statistics, research, or named organizations.
- Avoid absolutes: use "often", "can", "tends to", "for many users", or "in this context" instead of universal claims.
- Do not attack individuals, competitors, users, or protected groups.
- Do not use fear, uncertainty, and doubt as the core argument.
- Do not imply Keymoji prevents breaches or replaces broader account-security practices.
- Use sharp framing for beliefs and tradeoffs, not for unverified facts.

## Performance Learning Guardrails

Performance data can improve topic, hook, format, CTA, timing, and repurposing decisions. It must not move the brand-safety boundary.

- Never relax claim rules, source requirements, no-fear language, meme restrictions, or human-review gates because a post performed well.
- Treat rage, pile-ons, quote-dunking, insults, fear-driven comments, or controversy without qualified clicks/saves as negative signals.
- Increase `provocation_level` only after clean signals: thoughtful comments, saves, shares, qualified profile visits, UTM clicks, or install-attributed sessions.
- Do not reward memes that get attention by making users feel stupid, joking about victims, or trivializing active security incidents.
- Keep X/Twitter disabled for automated scheduling even if another platform's content format suggests cross-posting.
- If performance and safety conflict, safety wins and the learning should be recorded as `blocked_by_governance`.

Every `prompt_feedback` or `repost_queue` recommendation should preserve:

```text
learning_source
performance_signal
governance_status
brand_safety_notes
allowed_next_action
blocked_reason
```

## Source Requirements

Every news-reactive draft must include:

```text
source_name
source_url
source_published_at
source_score
dedupe_key
review_status
```

Every blog draft based on external information must include:

```text
sources[]
last_updated
author
target_query
search_intent
schema_type
internal_links
cta
```

## Human Review Definition

Human review means a named reviewer checks the draft before scheduling or publishing for:

- Source accuracy and source rights.
- No invented facts, stats, quotes, or unsupported claims.
- No fear-mongering, panic framing, or victim jokes.
- Correct ICP, journey stage, platform, CTA, and campaign ID.
- Working URLs and appropriate internal links.
- Final approval fields: `state=approved` and `review_status=approved`.

AI-generated drafts should default to `state=drafted` and `review_status=needs_review`.

## No-Fear Security Language

Preferred framing:
- "Here is the practical takeaway."
- "A safer habit is..."
- "This is a reminder to check..."
- "For everyday account safety..."
- "Keymoji can help when you need a memorable password you do not reuse."

Avoid framing:
- "You are at risk right now."
- "Hackers are coming for you."
- "This one mistake will ruin you."
- "Protect yourself before it is too late."
- "Only Keymoji can keep you safe."
