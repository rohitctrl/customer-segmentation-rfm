-- 05_churn_risk.sql
-- "Top 20% churn risk customers" -- made falsifiable.
--
-- THE TAUTOLOGY WE ARE AVOIDING:
--   If you rank customers by any churn score and take NTILE(5) = worst, then exactly 20%
--   are "top 20% churn risk" by construction. The number is true and tells you nothing.
--   It is computed below as `pct_churn_risk_quintile_rule` purely to show it is definitional.
--
-- THE RULE WE ACTUALLY USE (behavioural, per-customer, can come out at any value):
--   A customer is AT CHURN RISK when their current silence exceeds their own normal
--   shopping rhythm -- specifically when
--       recency_days > p80 of that customer's own historical inter-purchase gaps.
--   Rationale: a wholesale buyer who orders every 3 weeks and has been quiet 90 days is in
--   trouble; a gift buyer who orders every 11 months and has been quiet 90 days is not.
--   A single global recency cutoff cannot tell those two apart. The p80 (rather than the
--   median) means we only fire once the silence is genuinely unusual for that person,
--   which keeps the flag precise enough to be worth emailing.
--
--   SINGLE-PURCHASE CUSTOMERS have no gap history, so the own-history rule is undefined
--   for them. They get a named fallback: they are at risk when their silence exceeds the
--   MEDIAN first-repeat gap observed across all customers who did come back -- i.e. they
--   have now been quiet longer than a typical returning customer took to return.
--   They are reported as their own bucket rather than blended away, because they are a
--   different retention problem (activation, not win-back).

CREATE OR REPLACE TABLE churn_risk AS
WITH bench AS (SELECT median_first_repeat_gap_days AS fallback_gap FROM cohort_gap_benchmark)
SELECT
    s.*,
    CASE WHEN s.n_gaps >= 1 THEN 'own_history_p80' ELSE 'cohort_median_first_repeat' END AS rule_applied,
    CASE WHEN s.n_gaps >= 1 THEN s.own_gap_p80_days ELSE (SELECT fallback_gap FROM bench) END AS risk_threshold_days,
    s.recency_days
        > CASE WHEN s.n_gaps >= 1 THEN s.own_gap_p80_days ELSE (SELECT fallback_gap FROM bench) END
        AS is_churn_risk,
    -- How far past their own tolerance they are, as a multiple. Used for prioritisation.
    round(s.recency_days / nullif(
        CASE WHEN s.n_gaps >= 1 THEN s.own_gap_p80_days ELSE (SELECT fallback_gap FROM bench) END, 0), 2)
        AS overdue_ratio
FROM rfm_segments s;

CREATE OR REPLACE TABLE churn_risk_summary AS
SELECT
    rule_applied,
    count(*)                                                       AS n_customers,
    count(*) FILTER (WHERE is_churn_risk)                          AS n_at_risk,
    round(100.0 * count(*) FILTER (WHERE is_churn_risk) / count(*), 2) AS pct_at_risk,
    round(sum(net_revenue) FILTER (WHERE is_churn_risk), 2)        AS at_risk_net_revenue
FROM churn_risk
GROUP BY rule_applied
ORDER BY rule_applied;

-- Churn risk crossed with value: the actionable list is at-risk customers who are ALSO
-- in the top monetary quintile. That is the target audience a retention email would use.
CREATE OR REPLACE TABLE churn_risk_by_value AS
SELECT
    m_score                                                        AS monetary_quintile,
    count(*)                                                       AS n_customers,
    count(*) FILTER (WHERE is_churn_risk)                          AS n_at_risk,
    round(100.0 * count(*) FILTER (WHERE is_churn_risk) / count(*), 2) AS pct_at_risk,
    round(sum(net_revenue) FILTER (WHERE is_churn_risk), 2)        AS at_risk_net_revenue
FROM churn_risk
GROUP BY m_score
ORDER BY m_score DESC;

-- The definitional comparison. This is what "top 20%" means under a ranking rule.
CREATE OR REPLACE TABLE churn_rule_comparison AS
WITH ranked AS (
    SELECT customer_id, ntile(5) OVER (ORDER BY recency_days DESC, customer_id) AS recency_quintile
    FROM customer_facts
)
SELECT
    round(100.0 * count(*) FILTER (WHERE recency_quintile = 1) / count(*), 2) AS pct_churn_risk_quintile_rule,
    (SELECT round(100.0 * count(*) FILTER (WHERE is_churn_risk) / count(*), 2) FROM churn_risk)
                                                                              AS pct_churn_risk_behavioural_rule
FROM ranked;
