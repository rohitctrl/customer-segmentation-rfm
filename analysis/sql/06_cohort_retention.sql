-- 06_cohort_retention.sql
-- Monthly acquisition cohorts and their repeat-purchase curve.
--
-- RIGHT-CENSORING (the classic cohort bug this guards against):
--   A customer acquired in November 2011 has had three weeks to come back before the file
--   ends on 2011-12-09. If you plot month-6 retention for that cohort you will read 0%,
--   the average curve will droop at the tail, and the droop is an artefact of the calendar,
--   not of customer behaviour. So:
--     * The final partial month (2011-12) is not a complete observation month and is
--       excluded from the observability window.
--     * Cohort C reports retention at month offset N only if C + N months still falls
--       inside the last COMPLETE month. Cells beyond that are not zero -- they are absent.
--   Every retention percentage printed by this project obeys that rule.

CREATE OR REPLACE TABLE calendar_bounds AS
SELECT
    date_trunc('month', (SELECT snapshot_date FROM snapshot))::DATE                        AS partial_month,
    (date_trunc('month', (SELECT snapshot_date FROM snapshot)) - INTERVAL 1 MONTH)::DATE   AS last_complete_month;

CREATE OR REPLACE TABLE customer_cohorts AS
SELECT
    customer_id,
    date_trunc('month', min(order_date))::DATE AS cohort_month
FROM purchase_orders
GROUP BY customer_id;

-- One row per customer per month in which they made at least one purchase.
CREATE OR REPLACE TABLE customer_activity AS
SELECT DISTINCT
    p.customer_id,
    c.cohort_month,
    date_trunc('month', p.order_date)::DATE                                       AS activity_month,
    date_diff('month', c.cohort_month, date_trunc('month', p.order_date)::DATE)   AS month_offset
FROM purchase_orders p
JOIN customer_cohorts c USING (customer_id);

CREATE OR REPLACE TABLE cohort_sizes AS
SELECT
    cohort_month,
    count(*) AS cohort_size,
    -- The largest month offset this cohort can legitimately be observed at.
    date_diff('month', cohort_month, (SELECT last_complete_month FROM calendar_bounds)) AS max_observable_offset
FROM customer_cohorts
GROUP BY cohort_month;

CREATE OR REPLACE TABLE cohort_retention AS
SELECT
    s.cohort_month,
    s.cohort_size,
    a.month_offset,
    count(DISTINCT a.customer_id)                                          AS n_active,
    round(100.0 * count(DISTINCT a.customer_id) / s.cohort_size, 2)        AS pct_retained
FROM cohort_sizes s
JOIN customer_activity a
  ON a.cohort_month = s.cohort_month
 -- censoring guard: never report a cell the calendar could not have filled
 AND a.month_offset <= s.max_observable_offset
 AND a.activity_month <= (SELECT last_complete_month FROM calendar_bounds)
GROUP BY s.cohort_month, s.cohort_size, a.month_offset
ORDER BY s.cohort_month, a.month_offset;

-- Average curve across cohorts, weighted by cohort size, using only observable cells.
CREATE OR REPLACE TABLE cohort_retention_avg AS
SELECT
    month_offset,
    count(*)                                                     AS n_cohorts_contributing,
    sum(cohort_size)                                             AS customers_observed,
    sum(n_active)                                                AS customers_active,
    round(100.0 * sum(n_active) / sum(cohort_size), 2)           AS pct_retained
FROM cohort_retention
GROUP BY month_offset
ORDER BY month_offset;

-- "Never came back": share of customers with exactly one purchase, restricted to customers
-- who had a fair chance to return. A 180-day observation floor is applied so that recently
-- acquired customers are not counted as one-and-done merely for being new.
CREATE OR REPLACE TABLE one_and_done AS
SELECT
    180                                                                      AS observation_floor_days,
    count(*)                                                                 AS n_customers_eligible,
    count(*) FILTER (WHERE frequency = 1)                                    AS n_never_returned,
    round(100.0 * count(*) FILTER (WHERE frequency = 1) / count(*), 2)       AS pct_never_returned,
    -- the unrestricted figure, for comparison; it is biased upward by censoring
    (SELECT round(100.0 * count(*) FILTER (WHERE frequency = 1) / count(*), 2) FROM customer_facts)
                                                                             AS pct_never_returned_uncensored
FROM customer_facts
WHERE days_observed >= 180;
