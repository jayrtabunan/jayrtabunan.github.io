/*
  SQL Server sample: prepare staging records for a consistent output format.
  All rows and identifiers are fictional and stored in a table variable.
  No production database or workplace schema is referenced.

  Demonstrates:
    - CASE for status mapping
    - LTRIM/RTRIM and UPPER for text cleanup
    - NULLIF for blank-to-NULL conversion
    - TRY_CONVERT for safe date conversion
*/
DECLARE @ApplicationStaging TABLE (
    branch_code       varchar(10)  NOT NULL,
    record_ref        varchar(20)  NOT NULL,
    is_inactive       bit          NOT NULL,
    category_name     varchar(40)  NULL,
    submitted_on      varchar(10)  NULL,
    reference_note    varchar(40)  NULL
);

INSERT INTO @ApplicationStaging
    (branch_code, record_ref, is_inactive, category_name, submitted_on, reference_note)
VALUES
    ('BR-001', 'DEMO-1001', 0, ' loan ',     '2026-12-01', ''),
    ('BR-002', 'DEMO-1002', 1, 'SAVINGS',    '2026-12-02', ' verified '),
    ('BR-003', 'DEMO-1003', 0, '   ',        '2026-12-03', 'For review');

SELECT
    branch_code,
    record_ref,
    CASE
        WHEN is_inactive = 1 THEN 'INACTIVE'
        ELSE 'ACTIVE'
    END AS record_status,
    UPPER(NULLIF(LTRIM(RTRIM(category_name)), '')) AS normalized_category,
    TRY_CONVERT(date, submitted_on, 23) AS submitted_date,
    NULLIF(LTRIM(RTRIM(reference_note)), '') AS reference_note
FROM @ApplicationStaging
ORDER BY record_ref;
