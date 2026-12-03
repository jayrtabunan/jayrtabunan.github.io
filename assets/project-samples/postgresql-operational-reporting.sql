/*
  PostgreSQL sample: branch status reporting with a local-time display.
  All table names and rows are fictional and generated in this query.
  No production database or workplace schema is referenced.

  Demonstrates:
    - CASE expressions for readable status labels
    - Filtering a timestamp range
    - JOINs between branch and office reference data
    - UTC-to-Asia/Manila time conversion
    - Ordering the final report
*/
WITH office_demo (office_id, region_name, area_name) AS (
    VALUES
        (1, 'Region A', 'Area 01'),
        (2, 'Region B', 'Area 02'),
        (3, 'Region C', 'Area 03')
),
branch_demo (
    branch_code,
    branch_name,
    office_id,
    is_open,
    status_changed_at_utc
) AS (
    VALUES
        ('BR-001', 'Demo Branch 01', 1, TRUE,  TIMESTAMP '2026-12-01 00:45:00'),
        ('BR-002', 'Demo Branch 02', 2, FALSE, TIMESTAMP '2026-12-01 07:15:00'),
        ('BR-003', 'Demo Branch 03', 3, TRUE,  TIMESTAMP '2026-12-01 14:20:00')
),
branch_report AS (
    SELECT
        office.region_name,
        office.area_name,
        branch.branch_code,
        branch.branch_name,
        CASE
            WHEN branch.is_open THEN 'Open'
            ELSE 'Closed'
        END AS branch_status,
        (branch.status_changed_at_utc AT TIME ZONE 'UTC')
            AT TIME ZONE 'Asia/Manila' AS status_changed_at_ph
    FROM branch_demo AS branch
    INNER JOIN office_demo AS office
        ON office.office_id = branch.office_id
    WHERE branch.status_changed_at_utc >= TIMESTAMP '2026-12-01 00:00:00'
      AND branch.status_changed_at_utc <  TIMESTAMP '2026-12-02 00:00:00'
)
SELECT
    region_name,
    area_name,
    branch_code,
    branch_name,
    branch_status,
    TO_CHAR(status_changed_at_ph, 'FMMonth DD, YYYY HH12:MI AM') AS status_changed_ph
FROM branch_report
ORDER BY status_changed_at_ph ASC;
