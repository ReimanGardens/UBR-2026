#!/usr/bin/env python3
"""
Transform US-CANADA LIST.xlsx into a SQL seed file for the butterflies table.

Excel layout:
  Col A  - Common Name
  Col B  - Scientific Name
  Col C  - Common Family Name
  Col D  - Scientific Family Name
  Col E  - Common Subfamily Name
  Col F  - Scientific Subfamily Name
  Col G  - CONCATENATE formula (skip)
  Cols H..BF - Individual state/province abbreviations (one per cell)
  Col BG - Region string (skip - derived from H..BF)

DB storage: states are joined with ',' (StringListConverter).
"""

import sys
import os

try:
    import openpyxl
except ImportError:
    print("ERROR: openpyxl is required. Run: pip install openpyxl", file=sys.stderr)
    sys.exit(1)

EXCEL_PATH = os.path.join(
    os.path.expanduser("~"), "Downloads", "US-CANADA LIST.xlsx"
)
OUTPUT_PATH = os.path.join(
    os.path.dirname(__file__), "seed_butterflies.sql"
)

# Columns H through BF are indices 7..57 (0-based)
STATE_COL_START = 7
STATE_COL_END = 58  # exclusive (col BG index 58 is the Region summary — skip it)


def escape_sql(value):
    """Escape single quotes for SQL string literals."""
    if value is None:
        return "NULL"
    return "'" + str(value).replace("'", "''") + "'"


def extract_states(row):
    """
    Collect state abbreviations from columns H..BF.
    Handles two formats:
      - Individual abbreviation per cell (e.g. 'AL', 'AR', ...)
      - Space-separated list in a single cell (e.g. 'AL AR AZ ...')
    Returns a list of uppercase abbreviation strings.
    """
    states = []
    for cell in row[STATE_COL_START:STATE_COL_END]:
        if cell is None:
            continue
        value = str(cell).strip()
        if not value:
            continue
        # If the cell contains spaces it's a pre-concatenated list
        if " " in value:
            states.extend(v for v in value.split() if v)
        else:
            states.append(value)
    return states


def main():
    print(f"Reading: {EXCEL_PATH}")
    wb = openpyxl.load_workbook(EXCEL_PATH)
    ws = wb.active  # Sheet1

    rows_written = 0
    skipped = 0

    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        f.write("-- Butterfly seed data generated from US-CANADA LIST.xlsx\n")
        f.write("-- Table: butterflies\n\n")
        f.write("SET FOREIGN_KEY_CHECKS = 0;\n\n")
        f.write(
            "INSERT INTO butterflies "
            "(common_name, scientific_name, common_family_name, scientific_family_name, "
            "common_subfamily_name, scientific_subfamily_name, states) VALUES\n"
        )

        entries = []
        for i, row in enumerate(ws.iter_rows(values_only=True)):
            if i == 0:
                # Header row — skip
                continue

            common_name = row[0]
            scientific_name = row[1]
            common_family = row[2]
            scientific_family = row[3]
            common_subfamily = row[4]
            scientific_subfamily = row[5]

            if not common_name and not scientific_name:
                skipped += 1
                continue

            states = extract_states(row)
            states_str = ",".join(states)

            entry = (
                f"  ({escape_sql(common_name)}, {escape_sql(scientific_name)}, "
                f"{escape_sql(common_family)}, {escape_sql(scientific_family)}, "
                f"{escape_sql(common_subfamily)}, {escape_sql(scientific_subfamily)}, "
                f"{escape_sql(states_str)})"
            )
            entries.append(entry)
            rows_written += 1

        f.write(",\n".join(entries))
        f.write(";\n\n")
        f.write("SET FOREIGN_KEY_CHECKS = 1;\n")

    print(f"Done. {rows_written} butterflies written, {skipped} empty rows skipped.")
    print(f"Output: {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
