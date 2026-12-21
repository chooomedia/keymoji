# AIO / GEO / SEO Context — Keymoji

*Last updated: July 12, 2026*

## Purpose

Use this context for Keymoji content that should be discoverable, extractable, and citable by AI search systems and traditional search engines.

## AI-Citable Content Patterns

Every priority article should include at least one extractable block:

- Definition block for "what is" queries.
- Step-by-step block for "how to" queries.
- Comparison or checklist block for evaluation queries.
- FAQ block with natural-language questions.
- Source-backed statistic or quote block only when the source is available.

Keep answer blocks self-contained. A reader or AI system should understand the answer without needing the surrounding section.

## Required Blog Fields

Generated blog drafts carry these frontmatter keys (contract: `content/_template.md`,
rules: `docs/BLOG-CONTENT-PIPELINE.md`; the build parser reads exactly these):

```text
title
slug            # must equal the file name <slug>.md
description     # max 155 chars
status          # draft until Christopher Matt approves, then published
author          # christopher-matt
datePublished   # YYYY-MM-DD
dateModified    # YYYY-MM-DD, not before datePublished
category        # password-security | emoji-passwords | passkeys-2fa | data-breaches
cluster         # same values as category
type            # pillar | article
tags            # string array from BLOG_TAGS
keywords        # string array
sources         # array of {title, url, publisher, accessed}; https URLs; >= 2 when published
image           # {src, alt, width, height} under content/images/; required when published
```

Recommended defaults:

```text
author = christopher-matt
status = draft            # never publish without explicit approval
dateModified = current ISO date
```

Body-level GEO signals (not frontmatter): answer the query in the first paragraph,
`## TL;DR` as the first heading from the second published article onward, concise
definition blocks, citable one-sentence statements with numbers, real sources.

## Definition Blocks

Use concise definition blocks near the top of the article:

```text
[Topic] is [plain-language definition]. It matters for [ICP] because [practical user benefit or risk]. Keymoji's role is [specific tie-in], not a complete replacement for broader account-security practices.
```

## Schema Goals

- `Article` / `BlogPosting`: default for news, education, launch updates, and thought leadership.
- `FAQPage`: use when a post includes 3+ concrete Q&A pairs.
- `HowTo`: use only for true step-by-step instructions with clear actions.
- `ItemList`: use for comparison/checklist posts.

Schema fields should reflect the real article content. Do not invent ratings, reviews, prices, or author credentials.

## Source Format

Use a structured `sources[]` array:

```json
[
  {
    "name": "Source name",
    "url": "https://example.com/source",
    "published_at": "2026-07-12",
    "accessed_at": "2026-07-12",
    "claim": "What this source supports"
  }
]
```

If no external source is used, `sources` can be an empty array, but the article should not include external statistics or incident claims.

## Freshness Rules

- Add `last_updated` to every blog draft.
- Prefer sources from the last 30 days for news-reactive posts.
- Refresh evergreen security posts at least quarterly.
- Remove stale year-specific claims unless they are intentionally historical.

## Internal Links

Use 2-4 internal links where relevant:

- `https://keymoji.wtf/`
- `https://keymoji.wtf/blog`
- Extension launch/update page when available.
- Privacy, pricing, or AI setup pages only when they directly support the article.

## Query & Intent Examples

- `target_query`: "how to create a memorable secure password"
- `search_intent`: "informational"
- `target_query`: "privacy friendly browser password generator"
- `search_intent`: "commercial investigation"
- `target_query`: "emoji passwords secure"
- `search_intent`: "informational evaluation"

## Search Console Feedback Loop

Use Google Search Console as a weekly demand signal for blog, social, and AI-citation improvements:

- High impressions with low CTR: create a title, hook, meta description, or blog-angle opportunity. Do not rewrite the article until the query intent is understood.
- Rising queries: add to `topic_opportunities` as social/news-reactive opportunities when they match Keymoji's ICP and brand-safety rules.
- Query clusters: map repeated phrases into `target_query`, `search_intent`, journey stage, and content mode before drafting.
- Low average position with relevant impressions: consider a clearer answer block, FAQ block, internal link, or more precise title.
- High CTR with weak downstream UTM/GA4 behavior: review whether the landing promise, CTA, and beginner clarity match the query.

Recommended query fields:

```text
query
page
country
device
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
```

Search intent mapping:

- Informational: definition, FAQ, checklist, or how-to block.
- Commercial investigation: comparison, privacy checklist, extension evaluation, or trust explainer.
- Transactional/navigation: landing page clarity, CTA alignment, and store-listing bridge.
- News/reactive: social post or short blog update only when source-backed and calm.

## AI Citation Block Validation

Before a blog draft is published or repurposed, validate that every `ai_citation_block`:

- Answers one explicit `target_query` in plain language.
- Matches the declared `search_intent`.
- Can stand alone without the surrounding article.
- Avoids unsupported statistics, absolute security claims, and invented comparisons.
- Includes sources when making security, privacy, incident, regulatory, or research claims.
- Ends with a specific Keymoji tie-in that does not overclaim protection.
