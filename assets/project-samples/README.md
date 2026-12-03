# Technical Demonstration Samples

These files are independent portfolio demonstrations made with synthetic data. They are not CARD, INC. exports, production scripts, or confidential work products.

## 1) SQL reconciliation
- `sql-reconciliation-sqlserver.sql` — self-contained SQL Server script using table variables and a FULL OUTER JOIN.
- `sql-reconciliation-postgresql.sql` — PostgreSQL CTE query using inline sample values.

Both examples compare source and imported amounts and label matches, amount differences, and records that appear in only one dataset.

## 2) Excel reporting
- `synthetic-excel-reporting-demo.xlsx` — workbook with a Raw_Data table, Lookup sheet, formula-based Summary, and PivotTable guide.
- The workbook includes synthetic service-ticket records only. The PivotTable_Guide sheet describes a PivotTable that can be created in Excel; there is no prebuilt PivotTable object in the workbook.

## 3) CSV validation
- `synthetic-import-sample.csv` — synthetic input containing examples of missing values, a negative amount, and a duplicate ID.
- `validate_demo_csv.py` — standard-library Python validator. Run: `python validate_demo_csv.py synthetic-import-sample.csv`.
- `validation-issues-expected.csv` — expected row-level issue output.

## 4) Application support
- `application-support-practice-scenario.md` — a hypothetical case walkthrough and checklist. It does not describe a real incident or claim a confirmed root cause or resolution.

Use these files for demonstration and learning. Do not replace them with company extracts, live URLs, credentials, or identifiable customer/member/employee data.


## Additional SQL examples based on general work patterns

- `postgresql-operational-reporting.sql`: synthetic branch/office status reporting with a date filter and UTC-to-Asia/Manila conversion.
- `postgresql-transaction-history-review.sql`: synthetic current/history transaction union, aggregation, and account join.
- `sqlserver-field-standardization.sql`: synthetic staging-row cleanup with status mapping, uppercase conversion, blank-to-NULL handling, and safe date conversion.

These scripts are independent examples using fictional schemas and values. They do not contain production SQL, internal database names, or real personal records.
