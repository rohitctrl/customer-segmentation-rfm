-- 07_headlines.sql
-- Every number the website is allowed to show, assembled into ONE long table.
-- run_analysis.py prints this table and serialises the same rows to results/findings.json,
-- so a printed HEADLINE line and its JSON entry cannot drift apart.
--
-- `value_txt` is the authoritative display string (formatting decided here, in SQL, so it
-- is stable across runs and machines). `value_num` carries the same figure for the JSON.

-- Sensitivity check: what the headline becomes if we DON'T deduplicate.
-- Publishing this keeps the cost of the dedup decision visible.
CREATE OR REPLACE TABLE sensitivity_no_dedup AS
WITH kept AS (
    SELECT customer_id, quantity * price AS line_value
    FROM raw_lines
    WHERE NOT starts_with(invoice, 'A')
      AND customer_id IS NOT NULL
      AND upper(trim(stock_code)) NOT IN (SELECT code FROM admin_stock_codes)
      AND price > 0 AND quantity <> 0
),
per_cust AS (SELECT customer_id, sum(line_value) AS net_revenue FROM kept GROUP BY customer_id),
q AS (SELECT *, ntile(5) OVER (ORDER BY net_revenue ASC, customer_id) AS m_score FROM per_cust)
SELECT
    round(100.0 * sum(net_revenue) FILTER (WHERE m_score = 5) / sum(net_revenue), 2) AS top_quintile_share_pct,
    count(*)                                                                          AS n_customers,
    (SELECT count(*) FROM kept)                                                       AS n_lines
FROM q;

CREATE OR REPLACE TABLE headline_metrics AS
WITH m AS (
  SELECT * FROM (VALUES

  -- ============ THE HEADLINE ============
  ('top_quintile_revenue_share_pct',
   (SELECT pct_revenue FROM monetary_quintiles WHERE monetary_quintile = 5),
   '%', 'Share of net revenue from the top 20% of customers by spend'),

  ('top_quintile_n_customers',
   (SELECT n_customers FROM monetary_quintiles WHERE monetary_quintile = 5),
   'customers', 'Customers in the top monetary quintile'),

  -- Computed from UNROUNDED net revenue, not by adding up the already-rounded shares in
  -- monetary_quintiles. Summing three 2dp roundings gives 1.10 + 2.93 + 6.11 = 10.14; the
  -- true share is 10.1455%, which rounds to 10.15. Rounding then adding is the wrong order.
  ('bottom_three_quintiles_revenue_share_pct',
   (SELECT round(100.0 * sum(net_revenue) FILTER (WHERE m_score <= 3) / sum(net_revenue), 2)
      FROM rfm_segments),
   '%', 'Share of net revenue from the bottom 60% of customers by spend'),

  -- ============ SCALE / GRAIN (tests the "100K+ transactions" claim) ============
  ('raw_rows', (SELECT raw_rows FROM profile_raw)::DOUBLE,
   'rows', 'Rows in the raw UCI Online Retail II workbook (both sheets)'),
  ('clean_transaction_lines', (SELECT count(*) FROM clean_lines)::DOUBLE,
   'lines', 'Clean invoice lines retained for analysis (line grain)'),
  ('clean_orders', (SELECT count(*) FROM orders)::DOUBLE,
   'orders', 'Distinct invoices retained, purchases and returns (order grain)'),
  ('clean_purchase_orders', (SELECT count(*) FROM purchase_orders)::DOUBLE,
   'orders', 'Distinct purchase invoices, excluding cancellations'),
  ('rows_dropped_total', ((SELECT raw_rows FROM profile_raw) - (SELECT count(*) FROM clean_lines))::DOUBLE,
   'rows', 'Raw rows removed by the cleaning chain'),
  ('n_customers_scored', (SELECT count(*) FROM rfm_segments)::DOUBLE,
   'customers', 'Customers with at least one purchase, scored on RFM'),
  ('return_only_customers_excluded',
   (SELECT n_return_only_customers FROM excluded_return_only_customers)::DOUBLE,
   'customers', 'Customers whose only activity is a return; no purchase, so unscoreable'),
  ('invoices_in_both_sheets', (SELECT invoices_in_both_sheets FROM profile_overlap)::DOUBLE,
   'invoices', 'Invoices republished in both workbook sheets during the Dec 2010 overlap'),
  ('duplicate_rows_cross_sheet', (SELECT duplicate_rows_cross_sheet FROM profile_overlap)::DOUBLE,
   'rows', 'Duplicate rows caused by the cross-sheet overlap'),
  ('duplicate_rows_within_sheet', (SELECT duplicate_rows_within_sheet FROM profile_overlap)::DOUBLE,
   'rows', 'Duplicate rows repeated inside a single sheet'),

  -- ============ CHURN RISK (tests the "top 20% churn risk" claim) ============
  ('pct_churn_risk_behavioural',
   (SELECT pct_churn_risk_behavioural_rule FROM churn_rule_comparison),
   '%', 'Customers past the 80th percentile of their own inter-purchase gap'),
  ('n_churn_risk_customers',
   (SELECT count(*) FILTER (WHERE is_churn_risk) FROM churn_risk)::DOUBLE,
   'customers', 'Customers flagged at churn risk by the behavioural rule'),
  ('pct_churn_risk_quintile_rule',
   (SELECT pct_churn_risk_quintile_rule FROM churn_rule_comparison),
   '%', 'Share flagged if you simply take the worst recency quintile (true by construction)'),
  ('churn_risk_net_revenue_at_stake',
   (SELECT round(sum(net_revenue) FILTER (WHERE is_churn_risk), 2) FROM churn_risk),
   'GBP', 'Lifetime net revenue of the customers flagged at churn risk'),
  ('pct_at_risk_in_top_monetary_quintile',
   (SELECT pct_at_risk FROM churn_risk_by_value WHERE monetary_quintile = 5),
   '%', 'Churn-risk rate among top-quintile customers'),
  ('n_at_risk_in_top_monetary_quintile',
   (SELECT n_at_risk FROM churn_risk_by_value WHERE monetary_quintile = 5)::DOUBLE,
   'customers', 'Top-quintile customers at churn risk (the priority retention list)'),
  ('at_risk_top_quintile_net_revenue',
   (SELECT at_risk_net_revenue FROM churn_risk_by_value WHERE monetary_quintile = 5),
   'GBP', 'Lifetime net revenue of top-quintile customers at churn risk'),
  ('median_first_repeat_gap_days',
   (SELECT median_first_repeat_gap_days FROM cohort_gap_benchmark),
   'days', 'Median days between a customer first and second purchase'),

  -- ============ RETENTION (the honest replacement for the 12% campaign claim) ============
  ('pct_never_returned', (SELECT pct_never_returned FROM one_and_done),
   '%', 'Customers observed at least 180 days who never placed a second order'),
  ('n_never_returned', (SELECT n_never_returned FROM one_and_done)::DOUBLE,
   'customers', 'Customers observed at least 180 days with exactly one order'),
  -- Publish the denominator too: a rate whose base cannot be reconstructed from the
  -- printed lines is not auditable, and "23% of what?" is the obvious first question.
  ('n_customers_eligible_180d', (SELECT n_customers_eligible FROM one_and_done)::DOUBLE,
   'customers', 'Denominator for pct_never_returned: customers observed at least 180 days'),
  ('pct_never_returned_uncensored', (SELECT pct_never_returned_uncensored FROM one_and_done),
   '%', 'Same measure without the 180-day floor (biased upward by right-censoring)'),
  ('month1_retention_pct',
   (SELECT pct_retained FROM cohort_retention_avg WHERE month_offset = 1),
   '%', 'Share of a cohort purchasing again in the month after acquisition'),
  ('month6_retention_pct',
   (SELECT pct_retained FROM cohort_retention_avg WHERE month_offset = 6),
   '%', 'Share of a cohort purchasing in month 6 after acquisition'),
  ('month12_retention_pct',
   (SELECT pct_retained FROM cohort_retention_avg WHERE month_offset = 12),
   '%', 'Share of a cohort purchasing in month 12 after acquisition'),

  -- ============ SEGMENTS ============
  ('champions_n_customers',
   (SELECT n_customers FROM segment_summary WHERE segment = 'Champions')::DOUBLE,
   'customers', 'Customers in the Champions segment'),
  ('champions_pct_customers',
   (SELECT pct_customers FROM segment_summary WHERE segment = 'Champions'),
   '%', 'Champions as a share of scored customers'),
  ('champions_pct_revenue',
   (SELECT pct_revenue FROM segment_summary WHERE segment = 'Champions'),
   '%', 'Champions share of net revenue'),
  ('hibernating_pct_customers',
   (SELECT pct_customers FROM segment_summary WHERE segment = 'Hibernating'),
   '%', 'Hibernating as a share of scored customers'),
  ('hibernating_pct_revenue',
   (SELECT pct_revenue FROM segment_summary WHERE segment = 'Hibernating'),
   '%', 'Hibernating share of net revenue'),

  -- ============ SENSITIVITY / PROVENANCE ============
  ('sensitivity_top_quintile_share_no_dedup',
   (SELECT top_quintile_share_pct FROM sensitivity_no_dedup),
   '%', 'Headline recomputed WITHOUT deduplication, to show the cleaning decision cost'),
  ('total_net_revenue',
   (SELECT round(sum(net_revenue), 2) FROM rfm_segments),
   'GBP', 'Net revenue across all scored customers')

  ) AS t(metric_key, value_num, unit, label)
)
SELECT
    metric_key,
    value_num,
    unit,
    label,
    -- Display string: integers for counts, 2dp for rates and money.
    CASE WHEN unit IN ('%', 'GBP') THEN format('{:.2f}', value_num)
         WHEN unit = 'days'        THEN format('{:.1f}', value_num)
         ELSE format('{:d}', CAST(round(value_num) AS BIGINT))
    END AS value_txt
FROM m;

-- Non-numeric facts printed alongside the metrics.
CREATE OR REPLACE TABLE headline_facts AS
SELECT * FROM (VALUES
  ('snapshot_date', (SELECT snapshot_date FROM snapshot)::VARCHAR,
   'Analysis snapshot; derived as the day after the last event in the data'),
  ('data_first_date', (SELECT min(order_date) FROM orders)::VARCHAR, 'First transaction date retained'),
  ('data_last_date',  (SELECT max(order_date) FROM orders)::VARCHAR, 'Last transaction date retained'),
  ('churn_risk_definition',
   'recency_days > p80 of the customer own inter-purchase gaps; single-purchase customers '
   || 'compared against the median first-repeat gap of '
   || (SELECT format('{:.1f}', median_first_repeat_gap_days) FROM cohort_gap_benchmark) || ' days',
   'The churn rule, stated so it can be argued with')
) AS t(fact_key, value_txt, label);
