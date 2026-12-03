/*
  SQL Server demonstration: reconcile two synthetic record sets.
  All identifiers and amounts below are fictional sample data.
  Safe to run in a query window; the script uses table variables only.
*/
DECLARE @SourceData TABLE (
    record_id       varchar(20)    NOT NULL PRIMARY KEY,
    source_amount   decimal(12,2)  NOT NULL
);

DECLARE @ImportedData TABLE (
    record_id       varchar(20)    NOT NULL PRIMARY KEY,
    imported_amount decimal(12,2)  NOT NULL
);

INSERT INTO @SourceData (record_id, source_amount)
VALUES
    ('DEMO-001', 1200.00),
    ('DEMO-002',  800.00),
    ('DEMO-003',  500.00);

INSERT INTO @ImportedData (record_id, imported_amount)
VALUES
    ('DEMO-001', 1200.00),
    ('DEMO-002',  750.00),
    ('DEMO-004',  300.00);

WITH reconciliation AS (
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
    FROM @SourceData AS src
    FULL OUTER JOIN @ImportedData AS imp
        ON imp.record_id = src.record_id
)
SELECT
    record_id,
    source_amount,
    imported_amount,
    reconciliation_status
FROM reconciliation
ORDER BY record_id;
