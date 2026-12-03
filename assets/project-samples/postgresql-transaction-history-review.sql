/*
  PostgreSQL sample: combine current and historical transactions for review.
  All account references and values are fictional and generated in this query.
  No production database or workplace schema is referenced.

  Demonstrates:
    - CTEs for readable query stages
    - UNION ALL across current and historical data sources
    - JOIN to an account reference list
    - Conditional aggregation and COALESCE
*/
WITH account_demo (account_ref, branch_code) AS (
    VALUES
        ('DEMO-ACCOUNT-001', 'BR-001'),
        ('DEMO-ACCOUNT-002', 'BR-002'),
        ('DEMO-ACCOUNT-003', 'BR-003')
),
current_transactions (account_ref, transaction_date, transaction_type, amount) AS (
    VALUES
        ('DEMO-ACCOUNT-001', DATE '2026-11-25', 'PAYMENT', 300.00::numeric),
        ('DEMO-ACCOUNT-002', DATE '2026-11-26', 'PAYMENT', 150.00::numeric)
),
historical_transactions (account_ref, transaction_date, transaction_type, amount) AS (
    VALUES
        ('DEMO-ACCOUNT-001', DATE '2026-10-25', 'PAYMENT', 250.00::numeric),
        ('DEMO-ACCOUNT-003', DATE '2026-09-15', 'ADJUSTMENT',  50.00::numeric)
),
all_transactions AS (
    SELECT account_ref, transaction_date, transaction_type, amount
    FROM current_transactions
    UNION ALL
    SELECT account_ref, transaction_date, transaction_type, amount
    FROM historical_transactions
),
transaction_summary AS (
    SELECT
        account_ref,
        COUNT(*) AS transaction_count,
        SUM(CASE WHEN transaction_type = 'PAYMENT' THEN amount ELSE 0 END) AS total_payments,
        MAX(transaction_date) AS latest_transaction_date
    FROM all_transactions
    GROUP BY account_ref
)
SELECT
    account.account_ref,
    account.branch_code,
    COALESCE(summary.transaction_count, 0) AS transaction_count,
    COALESCE(summary.total_payments, 0.00) AS total_payments,
    summary.latest_transaction_date
FROM account_demo AS account
LEFT JOIN transaction_summary AS summary
    ON summary.account_ref = account.account_ref
ORDER BY account.account_ref;
