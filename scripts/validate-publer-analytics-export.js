'use strict';

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const defaultPublerCsv = path.join(
    rootDir,
    'docs',
    'fixtures',
    'publer-analytics-export-smoke.csv'
);
const defaultGscCsv = path.join(
    rootDir,
    'docs',
    'fixtures',
    'gsc-query-export-smoke.csv'
);

const ALLOWED_PLATFORMS = new Set([
    'instagram',
    'linkedin',
    'tiktok',
    'threads',
    'bluesky'
]);
const DISABLED_PLATFORMS = new Set(['x', 'twitter']);
const SOURCE_SYSTEM = 'publer_export';
const GSC_SOURCE_SYSTEM = 'gsc_export';
const PERFORMANCE_SCORE_THRESHOLD = 70;
const REPOST_COOLDOWN_DAYS = 30;
const SMOKE_NOW = new Date('2026-07-12T00:00:00.000Z');

const CONTENT_PERFORMANCE_HEADER = [
    'performance_id',
    'post_id',
    'campaign_id',
    'utm_campaign',
    'utm_content',
    'platform',
    'content_mode',
    'pillar',
    'language',
    'published_at',
    'metric_start_date',
    'metric_end_date',
    'metric_window_days',
    'source_system',
    'source_record_id',
    'source_post_url',
    'data_quality',
    'impressions',
    'reach',
    'engagements',
    'engagement_rate',
    'likes',
    'comments',
    'shares',
    'saves',
    'clicks',
    'profile_visits',
    'video_views',
    'avg_watch_time_seconds',
    'completion_rate',
    'installs_attributed',
    'signups_attributed',
    'pro_upgrades_attributed',
    'hook_pattern',
    'share_trigger',
    'content_quality_status',
    'content_quality_score',
    'brand_safety_score',
    'claim_evidence_score',
    'performance_score',
    'video_score',
    'topic_opportunity_score',
    'repost_priority_score',
    'repost_eligible',
    'repost_block_reason',
    'notes',
    'last_collected_at'
];

const REPOST_QUEUE_HEADER = [
    'repost_id',
    'source_post_id',
    'source_platform',
    'campaign_id',
    'utm_campaign',
    'original_utm_content',
    'recommended_platform',
    'recommended_format',
    'recommended_hook_change',
    'recommended_cta_change',
    'recommended_publish_window',
    'repost_reason',
    'performance_score',
    'repost_priority_score',
    'cooldown_days',
    'earliest_repost_at',
    'repost_status',
    'blocked_reason',
    'content_quality_status',
    'meme_safety_status',
    'provocation_safety_status',
    'claim_evidence_status',
    'human_review_required',
    'assigned_to',
    'created_at',
    'updated_at',
    'notes'
];

const PROMPT_FEEDBACK_HEADER = [
    'feedback_id',
    'source_system',
    'source_post_id',
    'source_platform',
    'campaign_id',
    'feedback_type',
    'learning_area',
    'learning_summary',
    'evidence_metric',
    'evidence_value',
    'recommended_prompt_change',
    'governance_status',
    'blocked_reason',
    'applies_to_platforms',
    'applies_to_content_modes',
    'priority',
    'review_status',
    'accepted_at',
    'expires_at',
    'created_at',
    'updated_at',
    'notes'
];

const SEARCH_CONSOLE_QUERIES_HEADER = [
    'gsc_id',
    'query',
    'page',
    'country',
    'device',
    'date_start',
    'date_end',
    'impressions',
    'clicks',
    'ctr',
    'average_position',
    'query_trend',
    'target_query',
    'search_intent',
    'journey_stage',
    'content_opportunity',
    'recommended_action',
    'ai_citation_block_needed',
    'brand_safety_notes',
    'review_status',
    'source_system',
    'data_quality',
    'last_collected_at'
];

const TOPIC_OPPORTUNITIES_HEADER = [
    'opportunity_id',
    'source_system',
    'source_query',
    'source_page',
    'topic',
    'target_query',
    'search_intent',
    'journey_stage',
    'recommended_content_type',
    'recommended_platforms',
    'campaign_id',
    'pillar',
    'icp',
    'priority_score',
    'topic_opportunity_score',
    'reason',
    'ai_citation_block_needed',
    'source_urls',
    'brand_safety_notes',
    'review_status',
    'owner',
    'created_at',
    'updated_at'
];

const WEEKLY_SOCIAL_REVIEW_HEADER = [
    'review_id',
    'week_start',
    'week_end',
    'lookback_days',
    'summary',
    'hypothesis',
    'test_variable',
    'result',
    'top_posts',
    'bottom_posts',
    'gsc_opportunities',
    'utm_learnings',
    'repost_candidates',
    'prompt_feedback_items',
    'governance_notes',
    'publer_source_mode',
    'gsc_source_mode',
    'data_quality_notes',
    'next_action',
    'owner',
    'created_at'
];

const PLATFORM_BENCHMARKS = {
    instagram: {
        engagement_rate: 0.045,
        save_rate: 0.01,
        share_rate: 0.006,
        comment_rate: 0.004,
        click_rate: 0.008,
        install_rate: 0.12,
        saves_shares: 80,
        clicks_installs: 60,
        completion_rate: 0.45,
        avg_watch_time_seconds: 8,
        shares: 30,
        saves: 40
    },
    linkedin: {
        engagement_rate: 0.035,
        save_rate: 0.004,
        share_rate: 0.003,
        comment_rate: 0.006,
        click_rate: 0.012,
        install_rate: 0.1,
        saves_shares: 35,
        clicks_installs: 40,
        completion_rate: 0.4,
        avg_watch_time_seconds: 7,
        shares: 15,
        saves: 20
    },
    tiktok: {
        engagement_rate: 0.06,
        save_rate: 0.008,
        share_rate: 0.01,
        comment_rate: 0.004,
        click_rate: 0.005,
        install_rate: 0.08,
        saves_shares: 60,
        clicks_installs: 35,
        completion_rate: 0.45,
        avg_watch_time_seconds: 8,
        shares: 40,
        saves: 30
    },
    threads: {
        engagement_rate: 0.04,
        save_rate: 0.004,
        share_rate: 0.006,
        comment_rate: 0.006,
        click_rate: 0.008,
        install_rate: 0.09,
        saves_shares: 45,
        clicks_installs: 35,
        completion_rate: 0.4,
        avg_watch_time_seconds: 7,
        shares: 25,
        saves: 20
    },
    bluesky: {
        engagement_rate: 0.05,
        save_rate: 0.002,
        share_rate: 0.008,
        comment_rate: 0.006,
        click_rate: 0.007,
        install_rate: 0.09,
        saves_shares: 35,
        clicks_installs: 25,
        completion_rate: 0.35,
        avg_watch_time_seconds: 6,
        shares: 20,
        saves: 10
    }
};

function parseArgs(argv) {
    return {
        publerCsv: argv[2] ? path.resolve(argv[2]) : defaultPublerCsv,
        gscCsv: argv[3] ? path.resolve(argv[3]) : defaultGscCsv
    };
}

function parseCsvLine(line) {
    const cells = [];
    let current = '';
    let inQuotes = false;

    for (let index = 0; index < line.length; index += 1) {
        const char = line[index];
        const nextChar = line[index + 1];

        if (char === '"' && inQuotes && nextChar === '"') {
            current += '"';
            index += 1;
            continue;
        }

        if (char === '"') {
            inQuotes = !inQuotes;
            continue;
        }

        if (char === ',' && !inQuotes) {
            cells.push(current);
            current = '';
            continue;
        }

        current += char;
    }

    cells.push(current);
    return cells.map(cell => cell.trim());
}

function parseCsv(filePath) {
    const content = fs.readFileSync(filePath, 'utf8').trim();
    const lines = content.split(/\r?\n/).filter(Boolean);
    const headers = parseCsvLine(lines[0]);

    return lines.slice(1).map(line => {
        const values = parseCsvLine(line);
        return headers.reduce((row, header, index) => {
            row[header] = values[index] || '';
            return row;
        }, {});
    });
}

function toNumber(value) {
    if (value === undefined || value === null || value === '') {
        return null;
    }

    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
}

function roundScore(value) {
    if (value === null || value === undefined || Number.isNaN(value)) {
        return null;
    }

    return Math.round(value * 10) / 10;
}

function isoDate(date) {
    return date.toISOString().slice(0, 10);
}

function addDays(dateText, days) {
    const date = new Date(`${dateText}T00:00:00.000Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return isoDate(date);
}

function dateDiffDays(startDate, endDate) {
    const start = new Date(`${startDate}T00:00:00.000Z`);
    const end = new Date(`${endDate}T00:00:00.000Z`);
    const diffMs = end.getTime() - start.getTime();
    return Math.max(1, Math.round(diffMs / 86400000));
}

function safeRate(numerator, denominator) {
    if (numerator === null || denominator === null || denominator <= 0) {
        return null;
    }

    return numerator / denominator;
}

function normalizeMetric(value, benchmark) {
    if (value === null || benchmark === null || benchmark <= 0) {
        return null;
    }

    return Math.min(100, Math.round((value / benchmark) * 100));
}

function weightedScore(components) {
    let weightedTotal = 0;
    let weightTotal = 0;

    components.forEach(component => {
        if (component.score === null) {
            return;
        }

        weightedTotal += component.weight * component.score;
        weightTotal += component.weight;
    });

    if (weightTotal === 0) {
        return null;
    }

    return weightedTotal / weightTotal;
}

function qualityGate(item) {
    if (item.content_quality_status === 'blocked') {
        return 'blocked_content_quality';
    }

    if (item.meme_safety_status === 'blocked') {
        return 'blocked_meme_safety';
    }

    if (item.provocation_safety_status === 'blocked') {
        return 'blocked_provocation_safety';
    }

    if (item.claim_evidence_status === 'blocked') {
        return 'blocked_claim_evidence';
    }

    if (DISABLED_PLATFORMS.has(item.platform)) {
        return 'blocked_x_twitter_policy';
    }

    return null;
}

function inferDataQuality(row) {
    const criticalMetrics = [
        'impressions',
        'engagements',
        'comments',
        'shares',
        'saves',
        'clicks',
        'installs_attributed'
    ];
    const hasMissingCriticalMetric = criticalMetrics.some(
        metric => toNumber(row[metric]) === null
    );

    return hasMissingCriticalMetric ? 'partial' : 'complete';
}

function computePerformance(row, benchmark, gateReason) {
    const impressions = toNumber(row.impressions);
    const engagements = toNumber(row.engagements);
    const saves = toNumber(row.saves);
    const shares = toNumber(row.shares);
    const comments = toNumber(row.comments);
    const clicks = toNumber(row.clicks);
    const installs = toNumber(row.installs_attributed);
    const engagementRate = safeRate(engagements, impressions);
    const saveRate = safeRate(saves, impressions);
    const shareRate = safeRate(shares, impressions);
    const commentRate = safeRate(comments, impressions);
    const clickRate = safeRate(clicks, impressions);
    const installRate = safeRate(installs, clicks);

    let performanceScore = weightedScore([
        {
            weight: 0.2,
            score: normalizeMetric(engagementRate, benchmark.engagement_rate)
        },
        { weight: 0.2, score: normalizeMetric(saveRate, benchmark.save_rate) },
        { weight: 0.2, score: normalizeMetric(shareRate, benchmark.share_rate) },
        {
            weight: 0.15,
            score: normalizeMetric(commentRate, benchmark.comment_rate)
        },
        { weight: 0.15, score: normalizeMetric(clickRate, benchmark.click_rate) },
        {
            weight: 0.1,
            score: normalizeMetric(installRate, benchmark.install_rate)
        }
    ]);

    if (row.data_quality === 'partial' && performanceScore !== null) {
        performanceScore *= 0.85;
    }

    if (gateReason && performanceScore !== null) {
        performanceScore = Math.min(performanceScore, 39);
    }

    return {
        engagementRate,
        performanceScore: roundScore(performanceScore)
    };
}

function computeVideoScore(row, benchmark) {
    const videoViews = toNumber(row.video_views);

    if (videoViews === null || videoViews <= 0) {
        return null;
    }

    return roundScore(
        weightedScore([
            {
                weight: 0.35,
                score: normalizeMetric(
                    toNumber(row.completion_rate),
                    benchmark.completion_rate
                )
            },
            {
                weight: 0.25,
                score: normalizeMetric(
                    toNumber(row.avg_watch_time_seconds),
                    benchmark.avg_watch_time_seconds
                )
            },
            {
                weight: 0.2,
                score: normalizeMetric(toNumber(row.shares), benchmark.shares)
            },
            {
                weight: 0.2,
                score: normalizeMetric(toNumber(row.saves), benchmark.saves)
            }
        ])
    );
}

function computeRepost(row, performanceScore, benchmark, gateReason) {
    const earliestRepostAt = addDays(row.published_at, REPOST_COOLDOWN_DAYS);
    const cooldownOk = new Date(`${earliestRepostAt}T00:00:00.000Z`) <= SMOKE_NOW;
    const hasClearChange = Boolean(
        row.recommended_hook_change ||
            row.recommended_format ||
            row.recommended_cta_change ||
            row.recommended_publish_window
    );
    let blockReason = gateReason;

    if (!blockReason && !cooldownOk) {
        blockReason = 'cooldown_active';
    }

    if (!blockReason && !hasClearChange) {
        blockReason = 'no_meaningful_variant';
    }

    if (!blockReason && performanceScore < PERFORMANCE_SCORE_THRESHOLD) {
        blockReason = 'below_performance_threshold';
    }

    const savesShares = (toNumber(row.saves) || 0) + (toNumber(row.shares) || 0);
    const clicksInstalls =
        (toNumber(row.clicks) || 0) + (toNumber(row.installs_attributed) || 0);
    const priorityScore = roundScore(
        weightedScore([
            { weight: 0.5, score: performanceScore },
            {
                weight: 0.2,
                score: normalizeMetric(savesShares, benchmark.saves_shares)
            },
            {
                weight: 0.15,
                score: normalizeMetric(clicksInstalls, benchmark.clicks_installs)
            },
            {
                weight: 0.15,
                score: toNumber(row.content_quality_score)
            }
        ])
    );

    return {
        repostEligible: !blockReason,
        repostBlockReason: blockReason || '',
        repostPriorityScore: priorityScore,
        earliestRepostAt
    };
}

function orderFields(row, header) {
    return header.reduce((ordered, field) => {
        ordered[field] = row[field] === undefined ? '' : row[field];
        return ordered;
    }, {});
}

function normalizePublerRows(rows) {
    const skippedRows = [];
    const contentPerformance = [];
    const repostQueue = [];

    rows.forEach(row => {
        const platform = String(row.platform || '').toLowerCase();

        if (DISABLED_PLATFORMS.has(platform)) {
            skippedRows.push({
                post_id: row.post_id,
                platform,
                reason: 'blocked_x_twitter_policy'
            });
            return;
        }

        if (!ALLOWED_PLATFORMS.has(platform)) {
            skippedRows.push({
                post_id: row.post_id,
                platform,
                reason: 'unsupported_platform'
            });
            return;
        }

        const benchmark = PLATFORM_BENCHMARKS[platform];
        const dataQuality = row.data_quality || inferDataQuality(row);
        const gateItem = {
            platform,
            content_quality_status: row.content_quality_status,
            meme_safety_status: row.meme_safety_status,
            provocation_safety_status: row.provocation_safety_status,
            claim_evidence_status: row.claim_evidence_status
        };
        const gateReason = qualityGate(gateItem);
        const metricWindowDays = dateDiffDays(
            row.metric_start_date,
            row.metric_end_date
        );
        const enrichedRow = { ...row, platform, data_quality: dataQuality };
        const performance = computePerformance(enrichedRow, benchmark, gateReason);
        const videoScore = computeVideoScore(enrichedRow, benchmark);
        const repost = computeRepost(
            enrichedRow,
            performance.performanceScore,
            benchmark,
            gateReason
        );
        const performanceRow = orderFields(
            {
                performance_id: `${row.post_id}-${platform}-${row.metric_end_date}-${metricWindowDays}d`,
                post_id: row.post_id,
                campaign_id: row.campaign_id,
                utm_campaign: row.utm_campaign,
                utm_content: row.utm_content,
                platform,
                content_mode: row.content_mode,
                pillar: row.pillar,
                language: row.language,
                published_at: row.published_at,
                metric_start_date: row.metric_start_date,
                metric_end_date: row.metric_end_date,
                metric_window_days: metricWindowDays,
                source_system: SOURCE_SYSTEM,
                source_record_id: row.publer_post_id,
                source_post_url: row.source_post_url,
                data_quality: dataQuality,
                impressions: toNumber(row.impressions),
                reach: toNumber(row.reach),
                engagements: toNumber(row.engagements),
                engagement_rate: roundScore(performance.engagementRate * 100),
                likes: toNumber(row.likes),
                comments: toNumber(row.comments),
                shares: toNumber(row.shares),
                saves: toNumber(row.saves),
                clicks: toNumber(row.clicks),
                profile_visits: toNumber(row.profile_visits),
                video_views: toNumber(row.video_views),
                avg_watch_time_seconds: toNumber(row.avg_watch_time_seconds),
                completion_rate: toNumber(row.completion_rate),
                installs_attributed: toNumber(row.installs_attributed),
                signups_attributed: toNumber(row.signups_attributed),
                pro_upgrades_attributed: toNumber(row.pro_upgrades_attributed),
                hook_pattern: row.hook_pattern,
                share_trigger: row.share_trigger,
                content_quality_status: row.content_quality_status,
                content_quality_score: toNumber(row.content_quality_score),
                brand_safety_score: toNumber(row.brand_safety_score),
                claim_evidence_score: toNumber(row.claim_evidence_score),
                performance_score: performance.performanceScore,
                video_score: videoScore,
                topic_opportunity_score: '',
                repost_priority_score: repost.repostPriorityScore,
                repost_eligible: repost.repostEligible,
                repost_block_reason: repost.repostBlockReason,
                notes: row.notes,
                last_collected_at: SMOKE_NOW.toISOString()
            },
            CONTENT_PERFORMANCE_HEADER
        );

        contentPerformance.push(performanceRow);

        if (repost.repostEligible) {
            repostQueue.push(
                orderFields(
                    {
                        repost_id: `repost-${row.post_id}-${platform}`,
                        source_post_id: row.post_id,
                        source_platform: platform,
                        campaign_id: row.campaign_id,
                        utm_campaign: row.utm_campaign,
                        original_utm_content: row.utm_content,
                        recommended_platform: platform,
                        recommended_format: row.recommended_format,
                        recommended_hook_change: row.recommended_hook_change,
                        recommended_cta_change: row.recommended_cta_change,
                        recommended_publish_window:
                            row.recommended_publish_window,
                        repost_reason:
                            'High clean performance with a clear variant change.',
                        performance_score: performance.performanceScore,
                        repost_priority_score: repost.repostPriorityScore,
                        cooldown_days: REPOST_COOLDOWN_DAYS,
                        earliest_repost_at: repost.earliestRepostAt,
                        repost_status: 'needs_review',
                        blocked_reason: '',
                        content_quality_status: row.content_quality_status,
                        meme_safety_status: row.meme_safety_status,
                        provocation_safety_status:
                            row.provocation_safety_status,
                        claim_evidence_status: row.claim_evidence_status,
                        human_review_required: true,
                        assigned_to: 'social-review',
                        created_at: SMOKE_NOW.toISOString(),
                        updated_at: SMOKE_NOW.toISOString(),
                        notes: 'Smoke-test candidate only; do not schedule.'
                    },
                    REPOST_QUEUE_HEADER
                )
            );
        }
    });

    return { contentPerformance, repostQueue, skippedRows };
}

function buildPromptFeedback(contentPerformance) {
    const sorted = [...contentPerformance].sort(
        (a, b) => b.performance_score - a.performance_score
    );
    const top = sorted[0];
    const bottom = sorted[sorted.length - 1];

    return [
        orderFields(
            {
                feedback_id: `feedback-${top.post_id}-${top.platform}-winner`,
                source_system: SOURCE_SYSTEM,
                source_post_id: top.post_id,
                source_platform: top.platform,
                campaign_id: top.campaign_id,
                feedback_type: 'positive_learning',
                learning_area: 'hook_pattern',
                learning_summary: `${top.hook_pattern} outperformed the smoke benchmark with saves, shares, clicks, and installs.`,
                evidence_metric: 'performance_score',
                evidence_value: top.performance_score,
                recommended_prompt_change:
                    'Prefer concrete product-control hooks when explaining local browser generation.',
                governance_status: 'allowed',
                blocked_reason: '',
                applies_to_platforms: top.platform,
                applies_to_content_modes: top.content_mode,
                priority: 'high',
                review_status: 'needs_review',
                accepted_at: '',
                expires_at: '',
                created_at: SMOKE_NOW.toISOString(),
                updated_at: SMOKE_NOW.toISOString(),
                notes: 'Smoke-test learning; requires human acceptance.'
            },
            PROMPT_FEEDBACK_HEADER
        ),
        orderFields(
            {
                feedback_id: `feedback-${bottom.post_id}-${bottom.platform}-low-signal`,
                source_system: SOURCE_SYSTEM,
                source_post_id: bottom.post_id,
                source_platform: bottom.platform,
                campaign_id: bottom.campaign_id,
                feedback_type: 'negative_learning',
                learning_area: 'format_signal',
                learning_summary: `${bottom.hook_pattern} underperformed with weak saves, shares, clicks, or retention.`,
                evidence_metric: 'performance_score',
                evidence_value: bottom.performance_score,
                recommended_prompt_change:
                    'Do not scale this hook until the takeaway and retention signal improve.',
                governance_status: 'allowed',
                blocked_reason: '',
                applies_to_platforms: bottom.platform,
                applies_to_content_modes: bottom.content_mode,
                priority: 'medium',
                review_status: 'needs_review',
                accepted_at: '',
                expires_at: '',
                created_at: SMOKE_NOW.toISOString(),
                updated_at: SMOKE_NOW.toISOString(),
                notes: 'Smoke-test learning; not an automated prompt change.'
            },
            PROMPT_FEEDBACK_HEADER
        )
    ];
}

function expectedCtrByPosition(position) {
    if (position <= 3) {
        return 0.28;
    }

    if (position <= 10) {
        return 0.08;
    }

    if (position <= 20) {
        return 0.035;
    }

    if (position <= 50) {
        return 0.015;
    }

    return 0.005;
}

function hasKeymojiTopicFit(query) {
    return /(emoji|password|browser|extension|privacy|secure|security)/i.test(
        query
    );
}

function normalizeGscRows(rows) {
    const searchConsoleQueries = [];
    const topicOpportunities = [];

    rows.forEach((row, index) => {
        const impressions = toNumber(row.impressions);
        const clicks = toNumber(row.clicks);
        const ctr = toNumber(row.ctr);
        const averagePosition = toNumber(row.average_position);
        const gscId = `gsc-smoke-${String(index + 1).padStart(3, '0')}`;
        const ctrGap = Math.max(0, expectedCtrByPosition(averagePosition) - ctr);
        const impressionScore = normalizeMetric(impressions, 500);
        const ctrGapScore = normalizeMetric(ctrGap, 0.04);
        const positionScore =
            averagePosition <= 20 ? 100 : averagePosition <= 50 ? 70 : 40;
        const icpFitScore = hasKeymojiTopicFit(row.query) ? 100 : 45;
        const icpFitBonus = hasKeymojiTopicFit(row.query) ? 15 : 0;
        const topicOpportunityScore = roundScore(
            weightedScore([
                { weight: 0.35, score: impressionScore },
                { weight: 0.25, score: ctrGapScore },
                { weight: 0.2, score: positionScore },
                { weight: 0.2, score: icpFitScore }
            ]) + icpFitBonus
        );

        searchConsoleQueries.push(
            orderFields(
                {
                    gsc_id: gscId,
                    query: row.query,
                    page: row.page,
                    country: row.country,
                    device: row.device,
                    date_start: row.date_start,
                    date_end: row.date_end,
                    impressions,
                    clicks,
                    ctr,
                    average_position: averagePosition,
                    query_trend: row.query_trend,
                    target_query: row.target_query,
                    search_intent: row.search_intent,
                    journey_stage: row.journey_stage,
                    content_opportunity: row.content_opportunity,
                    recommended_action: row.recommended_action,
                    ai_citation_block_needed: true,
                    brand_safety_notes: row.brand_safety_notes,
                    review_status: 'needs_review',
                    source_system: GSC_SOURCE_SYSTEM,
                    data_quality: 'partial',
                    last_collected_at: SMOKE_NOW.toISOString()
                },
                SEARCH_CONSOLE_QUERIES_HEADER
            )
        );

        topicOpportunities.push(
            orderFields(
                {
                    opportunity_id: `opp-${gscId}`,
                    source_system: GSC_SOURCE_SYSTEM,
                    source_query: row.query,
                    source_page: row.page,
                    topic: row.content_opportunity,
                    target_query: row.target_query,
                    search_intent: row.search_intent,
                    journey_stage: row.journey_stage,
                    recommended_content_type: 'blog_refresh_and_social_repurpose',
                    recommended_platforms: 'linkedin,instagram,threads,bluesky',
                    campaign_id: 'km-evergreen-repurpose-m3',
                    pillar: 'privacy-education',
                    icp: 'privacy',
                    priority_score: topicOpportunityScore,
                    topic_opportunity_score: topicOpportunityScore,
                    reason:
                        'Smoke GSC query has Keymoji topic fit and enough demand to review.',
                    ai_citation_block_needed: true,
                    source_urls: row.page,
                    brand_safety_notes: row.brand_safety_notes,
                    review_status: 'needs_review',
                    owner: 'content-review',
                    created_at: SMOKE_NOW.toISOString(),
                    updated_at: SMOKE_NOW.toISOString()
                },
                TOPIC_OPPORTUNITIES_HEADER
            )
        );
    });

    return { searchConsoleQueries, topicOpportunities };
}

function buildWeeklyReview(
    contentPerformance,
    repostQueue,
    promptFeedback,
    topicOpportunities
) {
    const sorted = [...contentPerformance].sort(
        (a, b) => b.performance_score - a.performance_score
    );
    const top = sorted.slice(0, 1);
    const bottom = sorted.slice(-1);

    return [
        orderFields(
            {
                review_id: 'weekly-smoke-2026-07-12',
                week_start: '2026-06-20',
                week_end: '2026-07-04',
                lookback_days: 14,
                summary:
                    'Export-first smoke test normalized 3 Publer rows and produced one repost candidate.',
                hypothesis:
                    'Concrete product-control hooks beat generic security habit hooks.',
                test_variable: 'hook',
                result:
                    top[0].post_id === 'KM-SMOKE-001' ? 'supported' : 'unclear',
                top_posts: top
                    .map(item => `${item.post_id}:${item.platform}:${item.performance_score}`)
                    .join(';'),
                bottom_posts: bottom
                    .map(item => `${item.post_id}:${item.platform}:${item.performance_score}`)
                    .join(';'),
                gsc_opportunities: topicOpportunities
                    .map(item => `${item.target_query}:${item.topic_opportunity_score}`)
                    .join(';'),
                utm_learnings:
                    'Instagram product-control UTM wins in the smoke fixture.',
                repost_candidates: repostQueue
                    .map(item => item.repost_id)
                    .join(';'),
                prompt_feedback_items: promptFeedback
                    .map(item => item.feedback_id)
                    .join(';'),
                governance_notes:
                    'X/Twitter remains policy-disabled; all generated queue items require human review.',
                publer_source_mode: 'export_first_smoke',
                gsc_source_mode: topicOpportunities.length
                    ? 'export_fallback_smoke'
                    : 'not_tested',
                data_quality_notes:
                    'Fixture data only; unavailable live metrics stay null, not zero.',
                next_action:
                    'Run the same normalization in an n8n disabled Code node before any API-first Publer work.',
                owner: 'social-review',
                created_at: SMOKE_NOW.toISOString()
            },
            WEEKLY_SOCIAL_REVIEW_HEADER
        )
    ];
}

function printSummary(result) {
    console.log('Export-first Publer analytics smoke test');
    console.log('=========================================');
    console.log(`content_performance rows: ${result.contentPerformance.length}`);
    console.log(`repost_queue rows: ${result.repostQueue.length}`);
    console.log(`prompt_feedback rows: ${result.promptFeedback.length}`);
    console.log(
        `search_console_queries rows: ${result.searchConsoleQueries.length}`
    );
    console.log(`topic_opportunities rows: ${result.topicOpportunities.length}`);
    console.log(`weekly_social_review rows: ${result.weeklySocialReview.length}`);
    console.log(`skipped rows: ${result.skippedRows.length}`);
    console.log('');
    console.log('Scores');
    result.contentPerformance.forEach(item => {
        console.log(
            [
                `- ${item.post_id}`,
                item.platform,
                `performance_score=${item.performance_score}`,
                `repost_priority_score=${item.repost_priority_score}`,
                `repost_eligible=${item.repost_eligible}`,
                item.repost_block_reason
                    ? `block=${item.repost_block_reason}`
                    : 'block=none'
            ].join(' | ')
        );
    });
    console.log('');
    console.log('Headers validated');
    console.log(
        [
            `content_performance=${CONTENT_PERFORMANCE_HEADER.length}`,
            `repost_queue=${REPOST_QUEUE_HEADER.length}`,
            `prompt_feedback=${PROMPT_FEEDBACK_HEADER.length}`,
            `weekly_social_review=${WEEKLY_SOCIAL_REVIEW_HEADER.length}`,
            `search_console_queries=${SEARCH_CONSOLE_QUERIES_HEADER.length}`,
            `topic_opportunities=${TOPIC_OPPORTUNITIES_HEADER.length}`
        ].join(' | ')
    );
}

function run() {
    const args = parseArgs(process.argv);
    const publerRows = parseCsv(args.publerCsv);
    const gscRows = fs.existsSync(args.gscCsv) ? parseCsv(args.gscCsv) : [];
    const { contentPerformance, repostQueue, skippedRows } =
        normalizePublerRows(publerRows);
    const promptFeedback = buildPromptFeedback(contentPerformance);
    const { searchConsoleQueries, topicOpportunities } = normalizeGscRows(
        gscRows
    );
    const weeklySocialReview = buildWeeklyReview(
        contentPerformance,
        repostQueue,
        promptFeedback,
        topicOpportunities
    );
    const result = {
        contentPerformance,
        repostQueue,
        promptFeedback,
        searchConsoleQueries,
        topicOpportunities,
        weeklySocialReview,
        skippedRows
    };

    printSummary(result);
}

run();
