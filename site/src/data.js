// Every figure below is copied from results/findings.json in the analysis repo
// and was independently re-verified by a cold re-run of the pipeline.
// Nothing on this page is typed from memory or from a resume bullet.

export const HEADLINE_SENTENCE =
  'The top 20% of customers by spend generate 76.77% of net revenue, while the bottom 60% generate 10.15% — and 245 of those top-quintile customers have already gone silent longer than their own buying rhythm predicts, putting GBP 2.31M of lifetime revenue in play.'

export const DATASET = {
  name: 'UCI Online Retail II',
  url: 'https://archive.ics.uci.edu/static/public/502/online+retail+ii.zip',
  sha256: '572e36277c2390fbfde10664750731e0a86f55e33470d91919085f0408e67bfb',
  rawRows: '1,067,371',
  analysed: '794,165',
  dropped: '273,206',
  firstDate: '2009-12-01',
  lastDate: '2011-12-09',
  snapshot: '2011-12-10',
}

// Section: how the file was reduced. Straight from drop_log.
export const DROP_LOG = [
  {
    step: 'deduplicate',
    dropped: '34,335',
    rowsIn: '1,067,371',
    rowsOut: '1,033,036',
    reason:
      'Exact duplicate business rows. The workbook ships as two sheets whose date ranges overlap 2010-12-01..09 and republish 1,088 invoices. 22,844 of the duplicates are that cross-sheet republication; 11,491 are exact repeats inside a single sheet.',
    note:
      'The within-sheet half is a judgement call, so the headline is recomputed with dedup switched off: 76.89% against 76.77%. The decision costs 0.12pp and the cost is published rather than hidden.',
  },
  {
    step: 'drop_adjustment_invoices',
    dropped: '6',
    rowsIn: '1,033,036',
    rowsOut: '1,033,030',
    reason:
      "A-prefixed 'Adjust bad debt' ledger entries with no customer attached. Ledger adjustments, not customer behaviour.",
    note: null,
  },
  {
    step: 'drop_null_customer',
    dropped: '235,145',
    rowsIn: '1,033,030',
    rowsOut: '797,885',
    reason:
      'No customer_id, so the line cannot be attributed to a customer for RFM. This is the largest drop and a real limitation.',
    note:
      'About a fifth of the file is anonymous till and wholesale traffic. Every finding on this page describes identified customers only.',
  },
  {
    step: 'drop_admin_stock_codes',
    dropped: '3,660',
    rowsIn: '797,885',
    rowsOut: '794,225',
    reason:
      'Postage, carriage, fees, manual adjustments, samples and test products, removed by an explicit denylist rather than a regex on code shape.',
    note:
      "Codes like DCGS0058 ('MISO PRETTY GUM') are genuine products and a regex would have silently deleted real sales. Gift vouchers are deliberately kept.",
  },
  {
    step: 'drop_nonpositive_price_or_zero_qty',
    dropped: '60',
    rowsIn: '794,225',
    rowsOut: '794,165',
    reason:
      'Price at or below zero (giveaways and data-entry stubs) or quantity of zero. Negative quantities are deliberately kept as returns so they reduce net spend.',
    note: null,
  },
]

// Verbatim: the five-row monetary quintile table from findings.json.
export const QUINTILES = [
  { q: 5, label: 'Top 20%', customers: '1,170', revenue: '12,559,936.28', share: '76.77' },
  { q: 4, label: 'Fourth', customers: '1,170', revenue: '2,140,285.43', share: '13.08' },
  { q: 3, label: 'Third', customers: '1,170', revenue: '1,000,334.02', share: '6.11' },
  { q: 2, label: 'Second', customers: '1,171', revenue: '478,944.12', share: '2.93' },
  { q: 1, label: 'Bottom 20%', customers: '1,171', revenue: '180,535.57', share: '1.10' },
]

// Verbatim: the seven-row RFM segment table from findings.json / segment_table.csv.
export const SEGMENTS = [
  {
    name: 'Champions',
    customers: '1,463',
    pctCustomers: '25.00',
    revenue: '11,471,185.48',
    pctRevenue: '70.12',
    recency: '20.5',
    frequency: '15.6',
    avgRevenue: '7,840.86',
    gloss:
      'Recent, frequent, high spend. A quarter of the base carrying seven tenths of the revenue.',
  },
  {
    name: 'Loyal',
    customers: '1,216',
    pctCustomers: '20.78',
    revenue: '2,406,869.47',
    pctRevenue: '14.71',
    recency: '78.3',
    frequency: '5.4',
    avgRevenue: '1,979.33',
    gloss: 'Still buying, less often and for less. The bench behind the Champions.',
  },
  {
    name: 'At Risk',
    customers: '360',
    pctCustomers: '6.15',
    revenue: '996,996.69',
    pctRevenue: '6.09',
    recency: '342.7',
    frequency: '7.64',
    avgRevenue: '2,769.44',
    gloss:
      'Bought often, spent well, then stopped. Average silence approaching a year. The most expensive segment to ignore.',
  },
  {
    name: 'Hibernating',
    customers: '1,511',
    pctCustomers: '25.82',
    revenue: '605,658.50',
    pctRevenue: '3.70',
    recency: '456.9',
    frequency: '1.25',
    avgRevenue: '400.83',
    gloss:
      'The mirror image of Champions: a quarter of the base holding under four percent of revenue.',
  },
  {
    name: 'Needs Attention',
    customers: '471',
    pctCustomers: '8.05',
    revenue: '440,523.29',
    pctRevenue: '2.69',
    recency: '387.1',
    frequency: '2.95',
    avgRevenue: '935.29',
    gloss: 'Middling on every axis and drifting away.',
  },
  {
    name: 'New / Promising',
    customers: '446',
    pctCustomers: '7.62',
    revenue: '238,218.83',
    pctRevenue: '1.46',
    recency: '28.2',
    frequency: '1.47',
    avgRevenue: '534.12',
    gloss: 'Acquired recently. Whether they become Champions is decided in the next 57 days.',
  },
  {
    name: 'Others',
    customers: '385',
    pctCustomers: '6.58',
    revenue: '200,583.16',
    pctRevenue: '1.23',
    recency: '105.6',
    frequency: '1.36',
    avgRevenue: '521.00',
    gloss: 'Score combinations that do not fall cleanly into a named segment.',
  },
]

export const CHURN_BY_RULE = [
  {
    rule: 'Own history, p80 of their gaps',
    customers: '4,234',
    atRisk: '1,563',
    pct: '36.92',
    gloss:
      'Customers with two or more purchases, measured against the 80th percentile of their own inter-purchase gaps.',
  },
  {
    rule: 'Cohort median first-repeat gap',
    customers: '1,618',
    atRisk: '1,389',
    pct: '85.85',
    gloss:
      'Single-purchase customers have no gap history, so they are measured against the 57.0-day median first-repeat gap. This is an activation problem, not a win-back one.',
  },
]

export const CHARTS = [
  {
    src: 'charts/revenue_concentration.svg',
    title: 'Revenue concentration by monetary quintile',
    body:
      'Five equal-sized groups of customers, ranked by net spend. The top group holds 76.77% of net revenue. The bottom three groups together hold 10.15%. This is the finding everything else is downstream of.',
    alt:
      'Bar chart of net revenue share by monetary quintile, with the top quintile at 76.77 percent.',
  },
  {
    src: 'charts/rfm_segment_sizes.svg',
    title: 'RFM segment sizes against revenue',
    body:
      'Champions and Hibernating are almost exactly the same size, at 25.00% and 25.82% of customers. They account for 70.12% and 3.70% of revenue. Counting customers and counting revenue are different jobs.',
    alt: 'Chart comparing the customer share and revenue share of each RFM segment.',
  },
  {
    src: 'charts/cohort_retention.svg',
    title: 'Cohort retention, months since acquisition',
    body:
      'Month 1 retention is 23.34%. Month 6 is 22.17%, month 12 is 22.74%. The curve does not decay so much as fall off a cliff at month 1 and then flatten. The chart stops at month 12 on purpose.',
    alt: 'Line chart of average cohort retention from month zero to month twelve.',
  },
  {
    src: 'charts/churn_risk_by_value.svg',
    title: 'Churn risk falls as customer value rises',
    body:
      'Risk is monotonic in spend: 81.81% in the bottom spend quintile down to 20.94% in the top. The useful consequence is that a lapse in the top quintile is both rarer and worth far more.',
    alt: 'Chart of churn-risk rate by monetary quintile, declining as spend rises.',
  },
]

export const CLAIM_CHECKS = [
  {
    claim:
      'Queried a database of 100K+ customer transactions using joins, subqueries, and window functions.',
    verdict: 'Supported',
    tone: 'ok',
    body:
      "Supported at line grain by a wide margin, and the word 'transaction' is the whole story. There are 794,165 clean invoice lines, which is 7.9x the claim. There are also only 43,876 distinct invoices, and 36,594 excluding cancellations, and at that grain the claim does not hold. Line grain is the natural reading of a row in a transactions table, so the claim stands, but the grain belongs on the resume rather than left ambiguous. The SQL genuinely is joins, subqueries and window functions: LAG for inter-purchase gaps, ROW_NUMBER for purchase sequence, NTILE(5) for quintiles, SUM() OVER () for shares.",
  },
  {
    claim:
      'Segmented customers on RFM scoring; identified top 20% churn risk customers.',
    verdict: 'Partially supported',
    tone: 'warn',
    body:
      "The segmentation half is real: NTILE(5) on all three dimensions, seven named segments, 5,852 customers scored. The 'top 20%' half is where the framing breaks. If churn risk means rank the customers and take the worst quintile, then 20% is true by construction and carries zero information; the pipeline computes that version, 20.01%, purely to demonstrate that it is circular. Under a behavioural definition the answer is 50.44%, not 20%. The finding worth stating is different anyway: churn risk falls monotonically with customer value, from 81.81% in the bottom spend quintile to 20.94% in the top, so the 245 top-quintile customers who have lapsed are the list worth emailing and the 958 low-value lapsers mostly are not.",
  },
  {
    claim:
      'Findings informed email retention campaigns that led to a 12% boost in returning customers within 3 months.',
    verdict: 'Unverifiable',
    tone: 'bad',
    body:
      'Not computable from public transaction data. No campaign, no send log, no control group and no post-campaign period exists in this or any public retail dataset. This is a business outcome from an email programme, not a property of a transaction table, so no amount of SQL can confirm or refute it. It is kept off this page and out of findings.json. The defensible substitute is what the analysis actually delivers: 76.77% of net revenue sits in the top fifth of customers, 23.10% of customers observed at least 180 days never place a second order, and GBP 2.31M of lifetime revenue sits in 245 lapsed high-value accounts whose targeting list exists as a CSV.',
  },
]

export const CAVEATS = [
  {
    head: 'A fifth of the file has no customer ID',
    body:
      '235,145 raw rows carry no customer_id and are excluded. Every finding here describes identified customers only. The true revenue concentration across all traffic is unmeasurable from this file.',
  },
  {
    head: 'One retailer, one country, two years',
    body:
      'A UK gift wholesaler, 2009 to 2011. The 76.77% concentration is a fact about this business, not a benchmark anyone else should be held to.',
  },
  {
    head: 'No campaign data exists here',
    body:
      'Nothing on this page demonstrates that a retention email works. The analysis identifies who to send one to and what is at stake. Measuring lift would need a holdout group and a post-campaign period, neither of which is available.',
  },
  {
    head: 'The churn threshold is a choice',
    body:
      "p80 of a customer's own gaps was picked to fire only on genuinely unusual silence. p50 would flag far more customers at lower precision. The sensitivity of the 50.44% figure to that threshold has not been swept.",
  },
  {
    head: 'Single-purchase customers run on a fallback rule',
    body:
      'The 1,618 of them, 27.65% of the base, are governed by the cohort median rather than their own history. Their 85.85% risk rate reflects that they were acquired and never activated, which is why they are reported as their own bucket rather than blended in.',
  },
  {
    head: 'The retention curve stops at month 12 deliberately',
    body:
      'It rises after month 20 because only the oldest one or two cohorts can be observed that far out, and those are survivor-heavy. The full table is in findings.json.',
  },
  {
    head: 'Monetary is net of returns',
    body:
      'It can in principle be negative, which would place a customer in the bottom quintile despite high gross spend. Deliberate, but worth knowing when reading the quintile table.',
  },
  {
    head: 'Rounding happens once, at the end',
    body:
      'Percentage shares are each rounded independently from unrounded revenue, so per-quintile figures do not always add to grouped ones: 1.10 + 2.93 + 6.11 = 10.14, but the bottom-60% share computed as one ratio is 10.15. This was a real defect found during verification and fixed in commit 7b11938.',
  },
  {
    head: 'Where the verifier pushed back further',
    body:
      'Frequency ties at the segment boundary are broken by customer_id, so roughly 199 customers with frequency 4 enter Champions while 290 identically-frequent customers do not. That moves the 1,463 / 25.00 / 70.12 figures, though not the 76.77% headline, which has no ties. Month 1 and month 12 retention are also computed over different cohort populations, so the flat curve is partly cohort mix. And 8 of the 245 priority customers use the cohort fallback rather than their own rhythm.',
  },
  {
    head: 'Reproduction cost',
    body:
      'About 46 MB of network on a cold run plus openpyxl for the one-off xlsx-to-parquet conversion. data/raw is gitignored and uncommitted, as required.',
  },
]

export const VERIFICATION = [
  {
    line: 'VERDICT: fully reproducible. I tried hard to break this and could not.',
    detail:
      'All 50 claimed values, the 39 HEADLINE lines plus 5 drop_log rows plus 6 churn-rule cells, matched exactly, byte-for-byte, with zero mismatches.',
  },
  {
    line: 'A fully cold run reproduces every figure in 92 seconds.',
    detail:
      'data/raw deleted, zip re-downloaded from UCI, sha256 re-confirmed, workbook re-extracted and reconverted. All 39 HEADLINE lines and all four SVGs came back byte-identical.',
  },
  {
    line: 'Not one of the 39 headline figures is a hardcoded literal.',
    detail:
      'Every headline in 07_headlines.sql is a SQL subquery against a computed table. The only constants in the codebase are the documented 180-day observation floor, the explicit admin stock-code denylist, and the expected sha256.',
  },
  {
    line: 'An independent reimplementation landed on the same numbers to the penny.',
    detail:
      'A cleaning chain written from scratch against the parquet produced 5,852 customers and 76.77%. A first pass gave 5,875 customers and 76.86%; the delta was precisely the 23 documented return-only customers.',
  },
  {
    line: 'Logic probes that could have hidden an inflated result came back clean.',
    detail:
      'The cohort INNER JOIN drops no cohort, the invoice counts equal their DISTINCT counts, the returns policy has no leak on non-C invoices, and no zero net_revenue value straddles a score boundary.',
  },
]

export const LINKS = {
  repo: 'https://github.com/rohitctrl/customer-segmentation-rfm',
  email: 'knowwrohit@gmail.com',
  github: 'https://github.com/rohitctrl',
  linkedin: 'https://linkedin.com/in/rohiiit',
}
