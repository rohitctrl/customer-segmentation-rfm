-- 04_rfm.sql
-- RFM quintile scoring with NTILE(5), then a named segment per customer.
--
-- DETERMINISM: NTILE splits ties arbitrarily unless the ORDER BY is a total order.
-- Frequency in particular is massively tied (thousands of customers have exactly 1 order),
-- so every NTILE below breaks ties on customer_id. Without that, two runs of this script
-- on identical data can print different segment sizes -- which would make the whole
-- project unreproducible.
--
-- SCORE DIRECTION: 5 is always "best".
--   R: fewest days since last purchase  -> 5   (so ORDER BY recency_days DESC)
--   F: most purchase invoices           -> 5
--   M: highest NET revenue              -> 5

CREATE OR REPLACE TABLE rfm_scores AS
SELECT
    *,
    ntile(5) OVER (ORDER BY recency_days DESC, customer_id) AS r_score,
    ntile(5) OVER (ORDER BY frequency ASC,     customer_id) AS f_score,
    ntile(5) OVER (ORDER BY net_revenue ASC,   customer_id) AS m_score
FROM customer_facts;

CREATE OR REPLACE TABLE rfm_segments AS
SELECT
    *,
    r_score * 100 + f_score * 10 + m_score AS rfm_cell,
    CASE
        WHEN r_score >= 4 AND f_score >= 4 THEN 'Champions'
        WHEN r_score >= 3 AND f_score >= 3 THEN 'Loyal'
        WHEN r_score >= 4 AND f_score <= 2 THEN 'New / Promising'
        WHEN r_score <= 2 AND f_score >= 4 THEN 'At Risk'
        WHEN r_score <= 2 AND f_score = 3  THEN 'Needs Attention'
        WHEN r_score <= 2 AND f_score <= 2 THEN 'Hibernating'
        ELSE 'Others'
    END AS segment
FROM rfm_scores;

-- Segment summary table -- this is the table the site renders.
CREATE OR REPLACE TABLE segment_summary AS
SELECT
    segment,
    count(*)                                                        AS n_customers,
    round(100.0 * count(*) / sum(count(*)) OVER (), 2)              AS pct_customers,
    round(sum(net_revenue), 2)                                      AS net_revenue,
    round(100.0 * sum(net_revenue) / sum(sum(net_revenue)) OVER (), 2) AS pct_revenue,
    round(avg(recency_days), 1)                                     AS avg_recency_days,
    round(avg(frequency), 2)                                        AS avg_frequency,
    round(avg(net_revenue), 2)                                      AS avg_net_revenue
FROM rfm_segments
GROUP BY segment
ORDER BY net_revenue DESC;

-- Revenue concentration by MONETARY quintile. Quintile 5 is the top 20% of customers
-- by net spend; its revenue share is the project's headline.
CREATE OR REPLACE TABLE monetary_quintiles AS
SELECT
    m_score                                                            AS monetary_quintile,
    count(*)                                                           AS n_customers,
    round(sum(net_revenue), 2)                                         AS net_revenue,
    round(100.0 * sum(net_revenue) / sum(sum(net_revenue)) OVER (), 2) AS pct_revenue
FROM rfm_segments
GROUP BY m_score
ORDER BY m_score DESC;
