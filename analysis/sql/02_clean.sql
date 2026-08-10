-- 02_clean.sql
-- Cleaning, as an explicit ordered chain. Each step records how many rows it removed
-- into `drop_log`, so the dropped-row accounting in the README is generated, not narrated.
--
-- DECISIONS AND WHY (this is the part an interviewer probes):
--
-- 1. DEDUPLICATE on the full business row. The workbook's two sheets overlap for
--    2010-12-01..2010-12-09 and republish 1,088 invoices, so a large share of exact
--    duplicates are the same line counted twice. Within-sheet exact repeats
--    (same invoice, same product, same timestamp, same price, same quantity) cannot be
--    distinguished from a double-recorded scan, and keeping them double-counts revenue,
--    so they go too. 06_headlines.sql re-runs the headline WITHOUT this step as a
--    sensitivity check, so the cost of the decision is visible rather than hidden.
--
-- 2. DROP 'A'-prefixed invoices. Six rows, all "Adjust bad debt", all with no customer,
--    carrying about -147,614 in value. They are ledger adjustments, not customer behaviour.
--
-- 3. DROP rows with no customer_id. RFM is a per-customer method; an unattributed line
--    cannot be scored. This is the largest single drop and it is a real limitation:
--    roughly a fifth of the file's revenue is anonymous (mostly till/wholesale traffic).
--
-- 4. DROP admin stock codes by an explicit DENYLIST, never by a regex on code shape.
--    Codes like DCGS0058 ("MISO PRETTY GUM") are genuine products despite not matching
--    the 5-digit pattern, so a regex filter would silently delete real sales.
--    Gift vouchers (gift_0001_*) are KEPT: a voucher sale is a customer purchase.
--
-- 5. DROP non-positive prices and zero quantities. Zero-price lines are giveaways and
--    data-entry stubs; negative prices only ever appear on the bad-debt adjustments above.
--    Negative QUANTITIES are KEPT -- those are returns, and they must reduce a customer's
--    net spend. How they are treated is settled in 03_customer_facts.sql.

CREATE OR REPLACE TABLE drop_log (
    step_no    INTEGER,
    step       VARCHAR,
    reason     VARCHAR,
    rows_in    BIGINT,
    rows_out   BIGINT,
    rows_dropped BIGINT
);

-- Step 1: deduplicate -------------------------------------------------------
CREATE OR REPLACE TABLE s1_dedup AS
SELECT DISTINCT invoice, stock_code, description, quantity, invoice_date, price, customer_id, country
FROM raw_lines;

INSERT INTO drop_log
SELECT 1, 'deduplicate',
       'Exact duplicate business rows; mostly the 2010-12-01..09 cross-sheet republication',
       (SELECT raw_rows FROM profile_raw),
       (SELECT count(*) FROM s1_dedup),
       (SELECT raw_rows FROM profile_raw) - (SELECT count(*) FROM s1_dedup);

-- Step 2: drop ledger adjustments -------------------------------------------
CREATE OR REPLACE TABLE s2_no_adjust AS
SELECT * FROM s1_dedup WHERE NOT starts_with(invoice, 'A');

INSERT INTO drop_log
SELECT 2, 'drop_adjustment_invoices',
       'A-prefixed "Adjust bad debt" ledger entries, no customer attached',
       (SELECT count(*) FROM s1_dedup),
       (SELECT count(*) FROM s2_no_adjust),
       (SELECT count(*) FROM s1_dedup) - (SELECT count(*) FROM s2_no_adjust);

-- Step 3: drop unattributed lines -------------------------------------------
CREATE OR REPLACE TABLE s3_has_customer AS
SELECT * FROM s2_no_adjust WHERE customer_id IS NOT NULL;

INSERT INTO drop_log
SELECT 3, 'drop_null_customer',
       'No customer_id, so the line cannot be attributed to a customer for RFM',
       (SELECT count(*) FROM s2_no_adjust),
       (SELECT count(*) FROM s3_has_customer),
       (SELECT count(*) FROM s2_no_adjust) - (SELECT count(*) FROM s3_has_customer);

-- Step 4: drop non-product admin codes --------------------------------------
CREATE OR REPLACE TABLE admin_stock_codes (code VARCHAR);
INSERT INTO admin_stock_codes VALUES
    ('POST'),         -- postage
    ('DOT'),          -- dotcom postage
    ('C2'),           -- carriage
    ('M'),            -- manual ledger entry
    ('D'),            -- discount
    ('S'),            -- samples
    ('B'),            -- bad-debt adjustment
    ('BANK CHARGES'),
    ('ADJUST'),       -- stock adjustment
    ('ADJUST2'),
    ('AMAZONFEE'),    -- marketplace fee
    ('CRUK'),         -- charity commission
    ('PADS'),         -- packaging line
    ('TEST001'),      -- explicit test product
    ('TEST002');

CREATE OR REPLACE TABLE s4_products AS
SELECT * FROM s3_has_customer
WHERE upper(trim(stock_code)) NOT IN (SELECT code FROM admin_stock_codes);

INSERT INTO drop_log
SELECT 4, 'drop_admin_stock_codes',
       'Postage, carriage, fees, manual adjustments, samples and test products (explicit denylist)',
       (SELECT count(*) FROM s3_has_customer),
       (SELECT count(*) FROM s4_products),
       (SELECT count(*) FROM s3_has_customer) - (SELECT count(*) FROM s4_products);

-- Step 5: drop unpriceable lines --------------------------------------------
CREATE OR REPLACE TABLE clean_lines AS
SELECT
    invoice,
    stock_code,
    description,
    quantity,
    invoice_date,
    price,
    CAST(customer_id AS BIGINT) AS customer_id,
    country,
    quantity * price                  AS line_value,
    starts_with(invoice, 'C')         AS is_cancellation
FROM s4_products
WHERE price > 0 AND quantity <> 0;

INSERT INTO drop_log
SELECT 5, 'drop_nonpositive_price_or_zero_qty',
       'Price <= 0 (giveaways/stubs) or quantity = 0; negative quantities are KEPT as returns',
       (SELECT count(*) FROM s4_products),
       (SELECT count(*) FROM clean_lines),
       (SELECT count(*) FROM s4_products) - (SELECT count(*) FROM clean_lines);

-- The analysis snapshot. Derived from the DATA, never from the wall clock:
-- the file ends 2011-12-09, so "recency" is measured against the day after the last event.
CREATE OR REPLACE TABLE snapshot AS
SELECT (max(invoice_date)::DATE + INTERVAL 1 DAY)::DATE AS snapshot_date
FROM clean_lines;

-- Order grain: one row per invoice. `is_cancellation` separates purchases from returns.
CREATE OR REPLACE TABLE orders AS
SELECT
    invoice,
    customer_id,
    -- min(), not any_value(): a handful of invoices carry more than one country string and
    -- any_value() is nondeterministic, which would make reruns disagree.
    min(country)                      AS country,
    min(invoice_date)                 AS ordered_at,
    min(invoice_date)::DATE           AS order_date,
    bool_or(is_cancellation)          AS is_cancellation,
    count(*)                          AS n_lines,
    sum(quantity)                     AS n_units,
    sum(line_value)                   AS order_value
FROM clean_lines
GROUP BY invoice, customer_id;
