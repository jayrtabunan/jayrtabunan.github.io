"""Validate a synthetic CSV import file and write a row-level issue report.

Usage:
    python validate_demo_csv.py synthetic-import-sample.csv

The included data is fictional and intended for practice only.
"""
import csv
import sys
from datetime import datetime
from decimal import Decimal, InvalidOperation
from pathlib import Path

REQUIRED_FIELDS = ("record_id", "unit_code", "transaction_date", "amount", "status")
ALLOWED_STATUS = {"POSTED", "PENDING"}


def validate(path: Path):
    issues = []
    seen_ids = set()
    with path.open("r", newline="", encoding="utf-8-sig") as handle:
        reader = csv.DictReader(handle)
        missing_headers = [field for field in REQUIRED_FIELDS if field not in (reader.fieldnames or [])]
        if missing_headers:
            raise ValueError("Missing required column(s): " + ", ".join(missing_headers))

        total = 0
        for row_number, row in enumerate(reader, start=2):
            total += 1
            record_id = (row.get("record_id") or "").strip()
            unit_code = (row.get("unit_code") or "").strip()
            txn_date = (row.get("transaction_date") or "").strip()
            amount_text = (row.get("amount") or "").strip()
            status = (row.get("status") or "").strip().upper()

            def add(field, message):
                issues.append({"row_number": row_number, "record_id": record_id, "field": field, "issue": message})

            for field in REQUIRED_FIELDS:
                if not (row.get(field) or "").strip():
                    add(field, "Required value is missing")

            if record_id:
                if record_id in seen_ids:
                    add("record_id", "Duplicate record_id")
                else:
                    seen_ids.add(record_id)

            if txn_date:
                try:
                    datetime.strptime(txn_date, "%Y-%m-%d")
                except ValueError:
                    add("transaction_date", "Expected date format YYYY-MM-DD")

            if amount_text:
                try:
                    amount = Decimal(amount_text)
                    if amount < 0:
                        add("amount", "Amount must be zero or greater")
                except InvalidOperation:
                    add("amount", "Amount must be a valid number")

            if status and status not in ALLOWED_STATUS:
                add("status", "Status must be POSTED or PENDING")

    return total, issues


def main():
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("synthetic-import-sample.csv")
    if not source.is_file():
        print(f"File not found: {source}", file=sys.stderr)
        return 2
    try:
        total, issues = validate(source)
    except (OSError, ValueError) as exc:
        print(f"Validation could not run: {exc}", file=sys.stderr)
        return 2

    output = source.with_name("validation-issues.csv")
    with output.open("w", newline="", encoding="utf-8") as handle:
        fields = ["row_number", "record_id", "field", "issue"]
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(issues)

    print(f"Rows checked: {total}")
    print(f"Validation issues: {len(issues)}")
    print(f"Issue report: {output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
