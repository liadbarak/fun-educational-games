# Growth research methodology

How research is performed inside an iteration. Execution order, commands and
safety rails live in [RUNBOOK.md](RUNBOOK.md); this file defines the method,
the quality bar and the report contract. Owner-approved research policy in the
private repository (`memory/` research contracts and the ledger) supplements
this file and, together with explicit owner instructions, prevails on
conflict. This public file contains method only, never private business data.

## Roles and ownership

Four research roles — logical responsibilities, not separate model instances:

1. **new_games** — discover genuinely missing games or utilities with real
   search demand. Never re-propose existing features under new names.
2. **optimization** — improve existing products, UX, SEO, discoverability and
   technical quality. Must inspect actual current code and metadata, producing
   concrete findings (or explicitly none) — never generic audit advice.
3. **localization** — compare expanding existing languages against adding new
   languages: local search intent, query clusters, competition, maintenance
   cost. Never prefer a locale merely because reuse is easy.
4. **content_expansion** — adjacent content categories (riddles, printables,
   educational activities, party games), preferring reuse of existing banks
   and taxonomy; avoid thin or duplicative pages.

Each role owns a bounded local research question and its evidence. The
orchestrating agent owns the cross-role comparison and global prioritization
against the business objective (sustainable organic traffic and monetization
relative to total effort, maintenance, QA burden and risk). Allocate extra
research depth to underexplored domains per the portfolio state.

## Comparative research method (per role)

- Assign one focused comparative research question.
- Discover roughly 10 alternatives where meaningful; compare 3–5 promising
  ones in depth when evidence permits. Defaults, not quotas.
- Investigate demand and competitive supply **separately**, then evaluate them
  together. Competitor existence is evidence of supply, not of demand.
- Compare search intent, query clusters, geography, differentiation and
  competitor quality. Avoid summing overlapping keywords.
- Record evidence sources and dates as research progresses. Seek
  disconfirming evidence. Explain why rejected alternatives lost. Always
  include the option of doing nothing.
- Assess development effort, ongoing maintenance and QA risk per alternative.
- For each shortlisted opportunity: the smallest meaningful reversible
  experiment, a success metric and a measurement window.

## Evidence rules

- No fabricated search volumes, traffic forecasts, competition metrics or
  revenue estimates. Separate search volume from attainable visits, and
  visits from revenue.
- Distinguish facts, qualitative proxies, estimates and assumptions; unknown
  stays unknown (null), with the next evidence needed named.
- Missing quantitative evidence does not mean zero demand and does not block
  qualitative research.
- Use free accessible sources only (Trends, public SERPs, genuinely free
  keyword estimates) and dated owner-provided GA/GSC snapshots, privately.
  Never claim access to a tool that was unavailable.

## Ambition bias guard

The system must not favor easy-to-implement ideas over ideas with the greatest
business potential. Always compare: absolute traffic potential, impact
relative to total effort, development and maintenance cost, competitive
attractiveness, and long-term strategic contribution. Research ambitious
opportunities when justified. Do not force a winner from every role or fill a
quota with weak opportunities.

## Scoring and Guardian

Use the deterministic scoring in `engine.py` (weights: traffic 30, demand vs
competition 20, indexability 15, monetization 15, low effort 10, long-term
value 10) by executing it, as the runbook describes. Show raw ratings,
weighted contributions, evidence coverage and uncertainty. Never silently
change weights. Guardian review (route collisions, semantic duplicates, reuse,
shared-dependency impact, SEO/privacy/security, preference alignment) follows
the runbook's stage 5; its blockers are intended to block.

## Output contract

Each iteration's report must contain:

1. Executive summary.
2. Verified input revisions (both repo SHAs) and source availability.
3. Research allocation and the question per role.
4. Actual findings from all four roles.
5. Comparative evidence with source references and dates.
6. Rejected alternatives and reasons.
7. Deterministic scoring results (inputs, contributions, coverage).
8. Cross-role prioritization.
9. Technical Guardian findings.
10. Recommended actions — or explicit reasons why no action is justified.
11. Questions requiring owner decisions.
12. Proposed portfolio and memory (ledger) updates.
13. Execution status and limitations (`completion_status` output).

Normally recommend up to three strong opportunities; fewer or none is a valid
outcome. Keep technical maintenance recommendations separate from growth
experiments.

## Decision lifecycle

Track every opportunity as: proposed → approved → implemented → deployed →
measured. Each transition requires its own evidence; approval is not
implementation, and implementation is not impact. The private ledger's
decision events are the durable record — a conversation approval that was
never persisted does not count for later iterations. The system learns from
measured outcomes, not from the number of approved recommendations.
