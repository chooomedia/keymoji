---
# Vertrag-Template für die n8n-Content-Pipeline. Genau diese Keys ausfüllen,
# ein Top-Level-Key pro Zeile, Arrays/Objekte als JSON-Flow-Werte.
# Weitere erlaubte (derzeit nicht ausgewertete) Keys: docs/BLOG-CONTENT-PIPELINE.md.
title: "Article title, under 60 characters"
slug: "article-slug-matches-file-name"
description: "Meta description, max 155 characters, one sentence."
status: draft
author: christopher-matt
datePublished: "2026-01-01"
dateModified: "2026-01-01"
# category und cluster: password-security | emoji-passwords | passkeys-2fa | data-breaches
category: "password-security"
cluster: "password-security"
type: "article"
tags: []
keywords: []
sources: [{"title": "NIST SP 800-63B-4", "url": "https://pages.nist.gov/800-63-4/sp800-63b.html", "publisher": "NIST", "accessed": "2026-12-21"}]
image: {"src": "images/<slug>/hero.webp", "alt": "Describe the image for screen readers.", "width": 1920, "height": 1080}
---

## TL;DR

One or two sentences with the core answer. Required from the second published
article onward (enforced by scripts/lib/blog-content.js loadBuildablePosts).

Answer the question directly here. The first paragraph must work on its own
when quoted by a search engine or an AI answer.

## Section heading

Body text. Every security, legal, or statistical claim needs a source entry in
the `sources` frontmatter above and an inline reference where the claim is
made. Placeholders like [SOURCE: ...] or TODO: break the build on purpose.

## FAQ

### Question written the way people search?

Answer in one or two sentences. FAQ markup renders as a definition list; no
FAQPage schema is emitted for articles (FAQ rich results were deprecated in
Google Search as of 2026-05-07; the markup stays for AI answer engines only).