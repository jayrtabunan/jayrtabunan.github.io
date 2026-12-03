/*
  PostgreSQL demonstration: reconcile two synthetic record sets.
  All identifiers and amounts below are fictional sample data.
  This query uses CTEs and a FULL OUTER JOIN; it creates no tables.
*/
WITH source_data (record_id, source_amount) AS (
    VALUES
        ('DEMO-001', 1200.00::numeric),
        ('DEMO-002',  800.00::numeric),
        ('DEMO-003',  500.00::numeric)
),
imported_data (record_id, imported_amount) AS (
    VALUES
        ('DEMO-001', 1200.00::numeric),
        ('DEMO-002',  750.00::numeric),
        ('DEMO-004',  300.00::numeric)
),
reconciliation AS (
    SELECT
        COALESCE(src.record_id, imp.record_id) AS record_id,
        src.source_amount,
        imp.imported_amount,
        CASE
            WHEN src.record_id IS NULL THEN 'ONLY_IN_IMPORT'
            WHEN imp.record_id IS NULL THEN 'MISSING_FROM_IMPORT'
            WHEN src.source_amount <> imp.imported_amount THEN 'AMOUNT_MISMATCH'
            ELSE 'MATCH'
        END AS reconciliation_status
    FROM source_data AS src
    FULL OUTER JOIN imported_data AS imp
        ON imp.record_id = src.record_id
)
SELECT record_id, source_amount, imported_amount, reconciliation_status
FROM reconciliation
ORDER BY record_id;
