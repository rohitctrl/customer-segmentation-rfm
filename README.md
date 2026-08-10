# Customer Segmentation and Retention Analysis

**The top 20% of customers by spend generate 76.77% of net revenue. The bottom 60% generate 10.15%.**

Across 794,165 clean transaction lines from 5,852 identified customers over two years of UK online
retail, revenue is not merely skewed, it is concentrated to the point where the retention question
answers itself: 1,170 customers are the business. 245 of them are currently past the point where
they would normally have reordered.

Built with SQL. Seven numbered DuckDB scripts do the analysis; Python only runs them and draws
the charts.

---

## Headline numbers

| Measure | Value |
| --- | --- |
| Net revenue from the top monetary quintile | **76.77%** (1,170 customers) |
| Net revenue from the bottom three quintiles | 10.15% (3,512 customers) |
| Customers silent longer than their expected reorder interval | **50.44%** (2,952 of 5,852) |
| Churn-risk rate among top-quintile customers | 20.94% (245 customers) |
| Lifetime net revenue attached to those 245 | GBP 2,313,336.60 |
| Customers who never placed a second order (observed 180+ days) | 23.10% (1,145 of 4,957) |
| Repeat purchase rate in month 1 after acquisition | 23.34% |
| Median days between a first and second purchase | 57.0 |

Every share is rounded independently from unrounded revenue, so the per-quintile shares in
`findings.json` will not always add to the grouped figures here: the bottom three quintiles read
1.10 + 2.93 + 6.11 individually but 10.15 when computed as one ratio. Rounding is applied last,
never to an input that is then summed.

Full machine-readable output: [`results/findings.json`](results/findings.json).
Priority action list: [`results/priority_retention_list.csv`](results/priority_retention_list.csv).

---

## What the resume claim said, and what the data says

This project was built to test three claims from a resume bullet. One holds, one is
definitional, and one cannot be checked at all with public data. All three are reported here
rather than quietly reproduced.

### 1. "Queried a database of 100K+ customer transactions" — supported, with a grain caveat

The word "transaction" has two defensible meanings here and they differ by a factor of 22.

| Grain | Count | Over/under 100K |
| --- | --- | --- |
| Invoice **lines** (one product on one invoice) | 794,165 | 7.9x over |
| Distinct **invoices**, purchases and returns | 43,876 | under |
| Distinct **purchase invoices** | 36,594 | under |

The raw workbook holds 1,067,371 rows before cleaning. At line grain the claim is a substantial
understatement; at order grain it does not hold. Line grain is the natural reading of a row in a
transactions table, so the claim stands, but the grain should be stated rather than left
ambiguous. That ambiguity is exactly the thing an interviewer will ask about.

### 2. "Identified top 20% churn risk customers" — partially supported, and the framing is the problem

If churn risk is defined by ranking customers and taking the worst quintile, then "top 20%" is
true by construction and carries no information. The pipeline computes that version
(`pct_churn_risk_quintile_rule = 20.01`) purely to demonstrate that it is circular.

The rule this project actually uses is behavioural and can come out at any value:

> A customer is at churn risk when they have been silent longer than their own expected
> reorder interval — specifically when `recency_days` exceeds the 80th percentile of that
> customer's **own** historical inter-purchase gaps.

A wholesale buyer who reorders every three weeks and has been silent 90 days is in trouble. A gift
buyer who orders once a year and has been silent 90 days is not. One global recency cutoff cannot
separate them; a per-customer threshold can. Customers with only one purchase have no gap history,
so they get a named fallback: they are at risk once their silence exceeds the median first-repeat
gap of 57.0 days observed across everyone who did come back.

Under that rule **50.44%** of customers are at risk, not 20%. That headline covers both
populations — 1,563 flagged against their own gap history and 1,389 single-purchase customers
flagged against the cohort benchmark — so read it as "silent longer than expected", not "past
their own interval", which 1,618 of them do not have. The distribution is what makes it useful:

| Monetary quintile | Customers | At risk | Rate |
| --- | --- | --- | --- |
| Q5 (top spenders) | 1,170 | 245 | 20.94% |
| Q4 | 1,170 | 391 | 33.42% |
| Q3 | 1,170 | 565 | 48.29% |
| Q2 | 1,171 | 793 | 67.72% |
| Q1 | 1,171 | 958 | 81.81% |

Churn risk falls monotonically as customer value rises. The best customers are the least likely to
have lapsed, which is why the 245 who *have* lapsed are worth a targeted campaign and the 958
low-value lapsers mostly are not.

By rule applied:

| Rule | Customers | At risk | Rate |
| --- | --- | --- | --- |
| Own-history p80 (2+ purchases) | 4,234 | 1,563 | 36.92% |
| Cohort median first-repeat gap (1 purchase) | 1,618 | 1,389 | 85.85% |

### 3. "Findings informed email campaigns that led to a 12% boost in returning customers" — unverifiable

This is a business outcome from an email programme. There is no campaign, no send log, no control
group and no post-campaign period in a public transaction dataset, so no amount of SQL can confirm
or refute it. It is not on the site and it is not in `findings.json`.

The honest replacement is the revenue-concentration finding above, plus the one measure a
retention programme would actually be judged against: **23.10% of customers never place a second
order** (1,145 of the 4,957 customers observed for at least 180 days). The floor is there so that
recently acquired customers are not counted as lapsed merely for being new. Without it the same
measure reads 27.65%, and the difference is pure right-censoring.

---

## Method

Seven SQL files run in order against DuckDB. Each one is commented with the decision it encodes.

| File | What it does |
| --- | --- |
| `01_load_and_profile.sql` | Profiles the raw file: nulls, negatives, cancellations, cross-sheet duplication |
| `02_clean.sql` | The cleaning chain, with every drop logged to `drop_log` |
| `03_customer_facts.sql` | Per-customer RFM inputs and the inter-purchase gap series (`LAG`, `ROW_NUMBER`) |
| `04_rfm.sql` | `NTILE(5)` quintile scoring and named segments |
| `05_churn_risk.sql` | The behavioural churn rule and the definitional comparison |
| `06_cohort_retention.sql` | Monthly cohorts with an explicit right-censoring guard |
| `07_headlines.sql` | Assembles every published number into one table |

Three implementation points worth naming:

**Returns are not visits.** A `C`-prefixed invoice is a return. Recency and frequency are computed
from purchase invoices only, so a refund cannot make a lapsed customer look active. Monetary is
net of returns, so a serial returner is not flattered. Conflating the two is the most common RFM
bug and keeping them apart changes who lands in each segment.

**`NTILE` is made deterministic.** Frequency is heavily tied — thousands of customers have exactly
one order — and `NTILE` splits ties arbitrarily unless the `ORDER BY` is a total order. Every
`NTILE` in this project breaks ties on `customer_id`. Without that, two runs on identical data
print different segment sizes.

**Cohort cells that the calendar could not fill are absent, not zero.** The data ends 2011-12-09,
so December 2011 is a partial month and is excluded. A cohort reports month offset *N* only if
`cohort_month + N` still falls inside the last complete month. Skipping this guard produces a
retention curve that droops at the tail for purely calendrical reasons.

The analysis snapshot is `2011-12-10`, derived as the day after the last event in the data. It is
never the wall clock; using today's date would mark every customer churned.

---

## Segments

| Segment | Customers | % of customers | % of net revenue | Avg recency (days) | Avg orders |
| --- | ---: | ---: | ---: | ---: | ---: |
| Champions | 1,463 | 25.00 | 70.12 | 20.5 | 15.60 |
| Loyal | 1,216 | 20.78 | 14.71 | 78.3 | 5.40 |
| At Risk | 360 | 6.15 | 6.09 | 342.7 | 7.64 |
| Hibernating | 1,511 | 25.82 | 3.70 | 456.9 | 1.25 |
| Needs Attention | 471 | 8.05 | 2.69 | 387.1 | 2.95 |
| New / Promising | 446 | 7.62 | 1.46 | 28.2 | 1.47 |
| Others | 385 | 6.58 | 1.23 | 105.6 | 1.36 |

Hibernating and Champions are almost the same size (25.82% vs 25.00% of customers) and account for
3.70% and 70.12% of revenue respectively. The segmentation is doing real work: a quarter of the
customer base is economically close to irrelevant, and a different quarter is nearly the whole
business.

---

## Data provenance

| | |
| --- | --- |
| Dataset | UCI Online Retail II |
| Source | https://archive.ics.uci.edu/static/public/502/online+retail+ii.zip |
| Retrieved | 2026-08-10, HTTP 200, no authentication |
| sha256 | `572e36277c2390fbfde10664750731e0a86f55e33470d91919085f0408e67bfb` |
| Bytes | 45,622,418 |
| Raw rows | 1,067,371 |
| Rows retained | 794,165 |
| Rows dropped | 273,206 (25.6%) |
| Date range retained | 2009-12-01 to 2011-12-09 |

Transactions from a UK-based online gift retailer. Chosen because it is the canonical public RFM
dataset, it is large enough to test the 100K claim without qualification, it has genuine customer
IDs and timestamps, and it is downloadable without credentials from a primary academic host.

### Dropped-row accounting

Every drop is produced by `drop_log` in `02_clean.sql`, not narrated after the fact.

| # | Step | Dropped | Why |
| --- | --- | ---: | --- |
| 1 | Deduplicate | 34,335 | Exact duplicate business rows |
| 2 | Drop adjustment invoices | 6 | `A`-prefixed "Adjust bad debt" ledger entries, no customer |
| 3 | Drop null customer | 235,145 | Cannot attribute a line to a customer for RFM |
| 4 | Drop admin stock codes | 3,660 | Postage, carriage, fees, samples, test products |
| 5 | Drop unpriceable lines | 60 | Price <= 0 or quantity = 0 |
| | **Total** | **273,206** | |

**On step 1.** The workbook ships as two sheets whose date ranges overlap between 2010-12-01 and
2010-12-09, and 1,088 invoices are republished in both. 22,844 of the duplicate rows come from
that overlap and are unambiguously the same line counted twice. The remaining 11,491 are exact
repeats inside a single sheet; they cannot be distinguished from a double-recorded scan and
keeping them would double-count revenue, so they go too. Because that second half is a judgement
call, `07_headlines.sql` recomputes the headline with deduplication switched off: the top-quintile
revenue share becomes **76.89%** instead of 76.77%. The decision moves the headline by 0.12
percentage points, which is worth knowing and worth publishing.

**On step 3.** This is the largest drop and a real limitation. About a fifth of the file's rows
carry no customer ID, mostly till and wholesale traffic. RFM is a per-customer method, so those
lines cannot be scored. Any statement here is about *identified* customers only.

**On step 4.** The denylist is explicit (`POST`, `DOT`, `M`, `C2`, `D`, `S`, `B`, `BANK CHARGES`,
`ADJUST`, `AMAZONFEE`, `CRUK`, `PADS`, `TEST001`), never a regex on code shape. Codes like
`DCGS0058` ("MISO PRETTY GUM") are genuine products despite not matching the five-digit pattern,
and a regex filter would have silently deleted real sales. Gift vouchers are kept: a voucher sale
is a customer purchase.

**Also excluded:** 23 customers whose only recorded activity is a return. They have no purchase, so
they have no recency, frequency or cohort and cannot be scored.

---

## Reproducing

```
/home/rohitctrl/.venvs/dataproj/bin/python analysis/run_analysis.py
```

Runs from any working directory. Downloads the raw zip on first run (about 46 MB), caches it in
`data/`, converts the workbook to Parquet once, then executes all seven SQL files and prints every
published number on a line prefixed `HEADLINE`. Roughly 100 seconds cold, 20 seconds warm.

Outputs: `results/findings.json`, `results/segment_table.csv`,
`results/priority_retention_list.csv`, and four SVGs in `charts/`.

`data/` is gitignored. Raw data is never committed.

---

## Caveats

- **A fifth of the rows have no customer ID and are excluded.** Every finding describes identified
  customers only, and the true revenue concentration across all traffic is unmeasurable here.
- **Two years, one retailer, one country.** A UK gift wholesaler in 2009-2011. The 76.77%
  concentration is a fact about this business, not a benchmark for anyone else's.
- **No campaign data exists in this dataset.** Nothing here demonstrates that a retention email
  works. It identifies who to send one to and what is at stake; measuring the lift would require a
  holdout group and a post-campaign period, neither of which is available.
- **The churn threshold is a choice.** p80 of a customer's own gaps was chosen to fire only on
  genuinely unusual silence. p50 would flag far more customers at lower precision. The threshold is
  a single number in `05_churn_risk.sql` and the sensitivity of the headline to it has not been
  swept.
- **Single-purchase customers are governed by a fallback rule**, not by their own history, and they
  are 27.6% of the base. Their 85.85% risk rate reflects that they were acquired and never
  activated, which is a different problem from lapsing.
- **The retention curve rises after month 20.** Only the oldest one or two cohorts can be observed
  that far out, and those are survivor-heavy. The published chart stops at month 12 for that
  reason; the full table in `findings.json` shows the effect.
- **Monetary is net of returns and can in principle be negative**, which would place a customer in
  the bottom quintile despite high gross spend. This is deliberate but worth knowing when reading
  the quintile table.

---

Rohit Kumar — [knowwrohit@gmail.com](mailto:knowwrohit@gmail.com) — [github.com/rohitctrl](https://github.com/rohitctrl)
