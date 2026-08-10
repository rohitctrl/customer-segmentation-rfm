-- 03_customer_facts.sql
-- Per-customer facts, plus the inter-purchase gap series that the churn rule needs.
--
-- CANCELLATION POLICY (the decision that most changes the answer):
--   A 'C' invoice is a RETURN, not a shopping trip. So:
--     * Recency and Frequency are computed from PURCHASE invoices only. A return does not
--       count as a visit and must not make a lapsed customer look recently active.
--     * Monetary is NET: purchases minus returns. Dropping returns entirely would flatter
--       serial returners, who are exactly the customers a retention campaign should skip.
--   Treating a return as a visit is the single most common RFM bug; keeping the two
--   definitions apart is deliberate.

-- Purchase-only order stream, numbered per customer, with the gap to the previous purchase.
CREATE OR REPLACE TABLE purchase_orders AS
SELECT
    customer_id,
    invoice,
    order_date,
    ordered_at,
    order_value,
    row_number() OVER w                                                  AS purchase_seq,
    lag(order_date) OVER w                                               AS prev_order_date,
    date_diff('day', lag(order_date) OVER w, order_date)                 AS days_since_prev
FROM orders
WHERE NOT is_cancellation
WINDOW w AS (PARTITION BY customer_id ORDER BY order_date, invoice);

-- One row per (customer, gap between consecutive purchases).
CREATE OR REPLACE TABLE interpurchase_gaps AS
SELECT customer_id, invoice, order_date, days_since_prev AS gap_days
FROM purchase_orders
WHERE days_since_prev IS NOT NULL;

-- Cohort-level fallback for customers with no gap history of their own:
-- the median observed gap between a customer's 1st and 2nd purchase, across all repeaters.
CREATE OR REPLACE TABLE cohort_gap_benchmark AS
SELECT
    median(days_since_prev)                        AS median_first_repeat_gap_days,
    count(*)                                       AS n_repeat_customers
FROM purchase_orders
WHERE purchase_seq = 2;

CREATE OR REPLACE TABLE customer_facts AS
WITH monetary AS (
    -- Net spend keeps returns in, with their negative sign.
    SELECT
        customer_id,
        sum(order_value)                                              AS net_revenue,
        sum(order_value) FILTER (WHERE NOT is_cancellation)           AS gross_revenue,
        -sum(order_value) FILTER (WHERE is_cancellation)              AS returned_value,
        count(*) FILTER (WHERE is_cancellation)                       AS n_return_invoices
    FROM orders
    GROUP BY customer_id
),
purchases AS (
    SELECT
        customer_id,
        count(*)                       AS frequency,
        min(order_date)                AS first_purchase_date,
        max(order_date)                AS last_purchase_date,
        -- p80 of a customer's OWN historical inter-purchase gaps. NULL when they have
        -- fewer than two purchases and therefore no gap history at all.
        quantile_cont(days_since_prev, 0.80)                          AS own_gap_p80_days,
        median(days_since_prev)                                       AS own_gap_median_days,
        count(days_since_prev)                                        AS n_gaps
    FROM purchase_orders
    GROUP BY customer_id
)
SELECT
    p.customer_id,
    -- Country of the customer's most recent order. Some customers ship to more than one
    -- country, so this needs a deterministic rule (latest order, then country name) --
    -- any_value() would silently differ between runs.
    (SELECT o.country FROM orders o WHERE o.customer_id = p.customer_id
      ORDER BY o.ordered_at DESC, o.country, o.invoice LIMIT 1)                   AS country,
    p.frequency,
    p.first_purchase_date,
    p.last_purchase_date,
    date_diff('day', p.last_purchase_date, (SELECT snapshot_date FROM snapshot))  AS recency_days,
    date_diff('day', p.first_purchase_date, p.last_purchase_date)                 AS tenure_days,
    date_diff('day', p.first_purchase_date, (SELECT snapshot_date FROM snapshot)) AS days_observed,
    m.net_revenue,
    m.gross_revenue,
    coalesce(m.returned_value, 0)                                                 AS returned_value,
    m.n_return_invoices,
    m.net_revenue / p.frequency                                                   AS avg_order_value,
    p.own_gap_p80_days,
    p.own_gap_median_days,
    p.n_gaps
FROM purchases p
JOIN monetary m USING (customer_id);

-- Customers whose only activity is a return have no purchase row and are excluded from
-- RFM entirely. Counted here so the exclusion is reported, not silently absorbed.
CREATE OR REPLACE TABLE excluded_return_only_customers AS
SELECT count(*) AS n_return_only_customers
FROM (
    SELECT customer_id FROM orders
    GROUP BY customer_id
    HAVING count(*) FILTER (WHERE NOT is_cancellation) = 0
);
