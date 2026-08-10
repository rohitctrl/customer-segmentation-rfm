-- 01_load_and_profile.sql
-- Load the raw UCI Online Retail II extract and profile it BEFORE any cleaning.
-- Every number produced here is reported in the README's dropped-row accounting.
--
-- Source grain: one row per invoice LINE (a single product on a single invoice),
-- not one row per order. That distinction drives the "100K+ transactions" claim check.

CREATE OR REPLACE VIEW raw_lines AS
SELECT
    invoice,
    stock_code,
    description,
    quantity,
    invoice_date,
    price,
    customer_id,
    country,
    source_sheet
FROM read_parquet(getvariable('parquet_path'));

-- Headline shape of the raw file.
CREATE OR REPLACE TABLE profile_raw AS
SELECT
    count(*)                                                   AS raw_rows,
    count(DISTINCT invoice)                                    AS raw_invoices,
    count(DISTINCT customer_id)                                AS raw_customers,
    count(*) FILTER (WHERE customer_id IS NULL)                AS rows_null_customer,
    count(*) FILTER (WHERE description IS NULL)                AS rows_null_description,
    count(*) FILTER (WHERE quantity < 0)                       AS rows_negative_qty,
    count(*) FILTER (WHERE quantity = 0)                       AS rows_zero_qty,
    count(*) FILTER (WHERE price <= 0)                         AS rows_nonpositive_price,
    count(*) FILTER (WHERE starts_with(invoice, 'C'))          AS rows_cancellation,
    count(*) FILTER (WHERE starts_with(invoice, 'A'))          AS rows_adjustment,
    min(invoice_date)                                          AS first_ts,
    max(invoice_date)                                          AS last_ts
FROM raw_lines;

-- The workbook ships as two sheets whose date ranges OVERLAP (2010-12-01..2010-12-09).
-- Invoices republished in both sheets are the dominant source of exact-duplicate rows,
-- which is why deduplication below is a correctness fix and not a cosmetic one.
CREATE OR REPLACE TABLE profile_sheets AS
SELECT
    source_sheet,
    count(*)                AS n_rows,
    count(DISTINCT invoice) AS n_invoices,
    min(invoice_date)       AS first_ts,
    max(invoice_date)       AS last_ts
FROM raw_lines
GROUP BY source_sheet
ORDER BY source_sheet;

CREATE OR REPLACE TABLE profile_overlap AS
WITH per_invoice AS (
    SELECT invoice, count(DISTINCT source_sheet) AS n_sheets
    FROM raw_lines
    GROUP BY invoice
),
-- Split duplicate rows into "same sheet" vs "across sheets" so the dedup rule is defensible.
dupe_keys AS (
    SELECT
        invoice, stock_code, description, quantity, invoice_date, price, customer_id, country,
        count(*)                     AS n_copies,
        count(DISTINCT source_sheet) AS n_sheets
    FROM raw_lines
    GROUP BY ALL
)
SELECT
    (SELECT count(*) FROM per_invoice WHERE n_sheets > 1)                              AS invoices_in_both_sheets,
    (SELECT coalesce(sum(n_copies - 1), 0) FROM dupe_keys WHERE n_copies > 1)          AS duplicate_rows_total,
    (SELECT coalesce(sum(n_copies - 1), 0) FROM dupe_keys WHERE n_copies > 1
                                             AND n_sheets > 1)                         AS duplicate_rows_cross_sheet,
    (SELECT coalesce(sum(n_copies - 1), 0) FROM dupe_keys WHERE n_copies > 1
                                             AND n_sheets = 1)                         AS duplicate_rows_within_sheet;
