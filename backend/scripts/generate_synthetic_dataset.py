#!/usr/bin/env python3
"""
CivicCare / FSD-DBMS-EDADV-Combined-Project
Reproducible Synthetic Civic Grievance Dataset Generator (100,000 Rows)

Generates `civic_grievances_100k.csv` with:
  - Exactly 100,000 data rows (100,001 physical lines including header)
  - All 11 required columns in exact order
  - Multi-category sub-category edge cases ("Others", "Encroachment", "Potholes")
  - Cross-ward staff assignments and realistic sparse NULL values
  - Proper CSV escaping for embedded commas/quotes and stripped internal newlines

Usage:
  pip install pandas numpy
  python backend/scripts/generate_synthetic_dataset.py
  # Optional:
  python backend/scripts/generate_synthetic_dataset.py --output civic_grievances_100k.csv
"""

from __future__ import annotations

import argparse
from pathlib import Path
import numpy as np
import pandas as pd


TOTAL_ROWS = 100_000
RANDOM_SEED = 42

COLUMNS = [
    "Complaint ID",
    "Category",
    "Sub Category",
    "Grievance Date",
    "Ward Name",
    "Grievance Status",
    "Staff Remarks",
    "Staff Name",
    "Year",
    "Source File",
    "Source Row ID",
]

# Realistic civic categories mapped to sub-categories.
# Intentionally repeats "Others", "Encroachment", and "Potholes" across
# multiple categories to model real-world taxonomy overlaps.
CATEGORY_SUBCATEGORIES: dict[str, list[str]] = {
    "Electrical": [
        "Streetlight Not Glowing",
        "Damaged Electric Pole",
        "Exposed Feeder Cable",
        "Timer Switch Fault",
        "Transformer Spark Hazard",
        "Others",
    ],
    "Solid Waste (Garbage) Related": [
        "Door-to-Door Collection Missed",
        "Overflowing Community Bin",
        "Illegal Garbage Dumping",
        "Dead Animal Removal",
        "Street Sweeping Not Done",
        "Others",
    ],
    "Road Maintenance(Engg)": [
        "Potholes",
        "Damaged Footpath",
        "Broken Speed Breaker",
        "Road Cut Not Restored",
        "Encroachment",
        "Asphalt Resurfacing Needed",
    ],
    "Forest": [
        "Fallen Tree Blocking Road",
        "Dangerous Overhanging Branches",
        "Illegal Tree Felling",
        "Park Tree Pruning",
        "Others",
    ],
    "Health Dept": [
        "Mosquito Fogging Request",
        "Stagnant Water Breeding",
        "Unhygienic Food Stall",
        "Biomedical Waste Littering",
        "Others",
    ],
    "Water Supply": [
        "Main Pipeline Leakage",
        "Low Water Pressure",
        "Contaminated Water Supply",
        "Damaged Valve Chamber",
        "Irregular Supply Timing",
    ],
    "Drainage & Storm Water": [
        "Blocked Stormwater Drain",
        "Overflowing Manhole",
        "Missing Manhole Cover",
        "Potholes",
        "Monsoon Waterlogging",
    ],
    "Town Planning": [
        "Encroachment",
        "Unauthorized Construction",
        "Setback Violation",
        "Footpath Obstruction",
    ],
    "Traffic & Signals": [
        "Malfunctioning Traffic Signal",
        "Faded Zebra Crossing",
        "Damaged Road Signage",
    ],
    "Parks & Playgrounds": [
        "Broken Park Bench",
        "Park Lighting Issue",
        "Play Equipment Repair",
        "Boundary Grill Damaged",
    ],
    "Public Toilets & Sanitation": [
        "Public Toilet Cleaning",
        "Broken Water Tap in Toilet",
        "Sewer Line Blockage",
    ],
    "Lakes & Water Bodies": [
        "Encroachment",
        "Lake Bund Debris",
        "Inlet Drain Siltation",
    ],
    "Veterinary & Stray Control": [
        "Stray Dog Sterilization",
        "Injured Stray Animal",
        "Cattle Menace on Road",
    ],
    "Revenue & Property Tax": [
        "Khata Assessment Query",
        "Tax Receipt Correction",
        "Commercial Trade License",
    ],
    "Fire & Emergency": [
        "Blocked Fire Hydrant",
        "Dry Grass Fire Hazard",
        "Unsafe Gas Cylinder Storage",
    ],
    "Others": [
        "General Civic Grievance",
        "Inter-Departmental Referral",
        "Others",
    ],
}

STATUS_OPTIONS = [
    "Closed",
    "Registered",
    "Rejected",
    "Non Relevant",
    "Resolved",
    "ReOpen",
    "In Progress",
    "Long Term Solution",
]
STATUS_WEIGHTS = [0.44, 0.14, 0.05, 0.03, 0.18, 0.04, 0.09, 0.03]

YEAR_OPTIONS = np.array([2020, 2021, 2022, 2023, 2024, 2025], dtype=np.int64)
YEAR_WEIGHTS = np.array([0.14, 0.15, 0.17, 0.18, 0.20, 0.16])

SOURCE_FILE_BY_YEAR = {
    2020: "Dataset 2020.csv",
    2021: "Dataset 2021.csv",
    2022: "Dataset 2022.csv",
    2023: "Dataset 2023.csv",
    2024: "Dataset 2024.csv",
    2025: "Ward-level grievances filed in 2025.csv",
}

REMARK_TEMPLATES = [
    "Site inspected by ward engineer; repair crew dispatched and work completed.",
    'Forwarded to zonal supervisor, marked "Priority Follow-up" for next shift.',
    "Area cleared, debris hauled to transfer station, and photo verification logged.",
    'Citizen contacted via phone; issue noted as "Resolved" after joint inspection.',
    "Temporary barricade placed around hazard; permanent asphalt patching scheduled.",
    "Feeder line fault isolated, damaged fuse replaced, and night illumination verified.",
    "Drainage jetting machine deployed; silt removed from roadside catch-pit.",
    'Pending material indent from central stores, ref: "WO-Zonal/Maint" queue.',
    "Duplicate complaint merged with ongoing ward maintenance work order.",
    "Inspection completed; location falls outside municipal jurisdiction, marked non-relevant.",
]


def build_wards(count: int = 180) -> list[str]:
    """Build ~180 unique municipal ward names."""
    localities = [
        "Central", "Indiranagar", "Jayanagar", "Malleshwaram", "Rajajinagar",
        "Koramangala", "Whitefield", "Yelahanka", "Hebbal", "Banashankari",
        "Vijayanagar", "Basavanagudi", "Marathahalli", "BTM Layout", "HSR Layout",
        "JP Nagar", "Kengeri", "Yeshwanthpur", "RT Nagar", "Shivajinagar",
        "Ulsoor", "Frazer Town", "Banaswadi", "KR Puram", "Mahadevapura",
        "Bommanahalli", "Rajarajeshwari Nagar", "Dasarahalli", "Peenya", "Madiwala",
    ]
    wards = []
    for idx in range(1, count + 1):
        loc = localities[(idx - 1) % len(localities)]
        sector = (idx - 1) // len(localities) + 1
        suffix = f" Sec-{sector}" if sector > 1 else ""
        wards.append(f"Ward {idx:03d} - {loc}{suffix}")
    return wards


def build_staff_pool(count: int = 1200) -> list[str]:
    """Build ~1,200 unique realistic officer/representative names."""
    first_names = [
        "Aarav", "Ananya", "Arjun", "Ashwini", "Bhavna", "Chetan", "Deepak",
        "Divya", "Ganesh", "Harish", "Kavita", "Kiran", "Lakshmi", "Mahesh",
        "Manjunath", "Meera", "Nagaraj", "Nandini", "Naveen", "Nikhil",
        "Pallavi", "Prakash", "Prashant", "Priya", "Raghav", "Rajesh",
        "Ramesh", "Rashmi", "Ravi", "Rohini", "Sandeep", "Sanjay",
        "Shilpa", "Shankar", "Sneha", "Suresh", "Swati", "Umesh",
        "Venkatesh", "Vidya",
    ]
    last_names = [
        "Bhat", "Chavan", "Desai", "Deshpande", "Gowda", "Hegde",
        "Iyer", "Joshi", "Kulkarni", "Kumar", "Murthy", "Naik",
        "Nair", "Patil", "Patel", "Prasad", "Rao", "Reddy",
        "Sharma", "Shetty", "Shinde", "Singh", "Swamy", "Verma",
        "Yadav", "Acharya", "Kamath", "Menon", "Babu", "Raju",
    ]
    names: list[str] = []
    for f in first_names:
        for l in last_names:
            names.append(f"{f} {l}")
            if len(names) >= count:
                return names
    return names


def generate_timestamps(years: np.ndarray, rng: np.random.Generator) -> list[str]:
    """Generate `YYYY-MM-DD HH:MM:SS.000000000` timestamps strictly inside each row's Year."""
    timestamps = np.empty(len(years), dtype=object)

    for yr in YEAR_OPTIONS:
        mask = years == yr
        n_yr = int(mask.sum())
        if n_yr == 0:
            continue

        start = pd.Timestamp(f"{yr}-01-01 00:00:00")
        end = pd.Timestamp(f"{yr + 1}-01-01 00:00:00")
        total_seconds = int((end - start).total_seconds())
        offsets = rng.integers(0, total_seconds, size=n_yr, dtype=np.int64)
        dt_series = start + pd.to_timedelta(offsets, unit="s")
        timestamps[mask] = dt_series.strftime("%Y-%m-%d %H:%M:%S.000000000").to_numpy()

    return timestamps.tolist()


def generate_dataset(output_path: Path) -> pd.DataFrame:
    """Generate the synthetic 100k grievance DataFrame, save to CSV, and verify."""
    rng = np.random.default_rng(RANDOM_SEED)

    # 1. Sample years & timestamps, then sort chronologically so IDs feel realistic
    years = rng.choice(YEAR_OPTIONS, size=TOTAL_ROWS, p=YEAR_WEIGHTS)
    grievance_dates = generate_timestamps(years, rng)

    # 2. Sample (Category, Sub Category) pairs from the controlled taxonomy
    pair_list = [
        (cat, sub)
        for cat, subs in CATEGORY_SUBCATEGORIES.items()
        for sub in subs
    ]
    pair_indices = rng.integers(0, len(pair_list), size=TOTAL_ROWS)
    categories = [pair_list[i][0] for i in pair_indices]
    sub_categories = [pair_list[i][1] for i in pair_indices]

    # 3. Wards (~180 municipal wards)
    ward_pool = build_wards(180)
    ward_names = rng.choice(ward_pool, size=TOTAL_ROWS).tolist()

    # 4. Statuses (8 canonical values + 8 realistic NULLs)
    statuses: list[str | None] = rng.choice(
        STATUS_OPTIONS, size=TOTAL_ROWS, p=STATUS_WEIGHTS
    ).tolist()
    null_status_idx = rng.choice(TOTAL_ROWS, size=8, replace=False)
    for idx in null_status_idx:
        statuses[int(idx)] = None

    # 5. Staff names (~1,200 names assigned across wards + 6 realistic NULLs)
    staff_pool = build_staff_pool(1200)
    staff_names: list[str | None] = rng.choice(staff_pool, size=TOTAL_ROWS).tolist()
    null_staff_idx = rng.choice(TOTAL_ROWS, size=6, replace=False)
    for idx in null_staff_idx:
        staff_names[int(idx)] = None

    # 6. Staff remarks (embedded commas/quotes, zero internal newlines + 6 NULLs)
    remark_indices = rng.integers(0, len(REMARK_TEMPLATES), size=TOTAL_ROWS)
    staff_remarks: list[str | None] = [
        f"{REMARK_TEMPLATES[int(i)]} [Ref #{row_i + 1}]"
        .replace("\r", " ")
        .replace("\n", " ")
        for row_i, i in enumerate(remark_indices)
    ]
    null_remarks_idx = rng.choice(TOTAL_ROWS, size=6, replace=False)
    for idx in null_remarks_idx:
        staff_remarks[int(idx)] = None

    # 7. Unique Complaint IDs (8-digit non-overlapping integers)
    complaint_ids = np.sort(
        20_000_001 + rng.choice(900_000, size=TOTAL_ROWS, replace=False)
    )

    df = pd.DataFrame(
        {
            "Complaint ID": complaint_ids,
            "Category": categories,
            "Sub Category": sub_categories,
            "Grievance Date": grievance_dates,
            "Ward Name": ward_names,
            "Grievance Status": statuses,
            "Staff Remarks": staff_remarks,
            "Staff Name": staff_names,
            "Year": years,
            "Source File": [SOURCE_FILE_BY_YEAR[int(y)] for y in years],
        }
    )

    # Sort chronologically by Year & Grievance Date, then assign Complaint IDs &
    # per-Source-File sequential Source Row IDs (guaranteed 0 duplicate pairs).
    df = df.sort_values(["Year", "Grievance Date"], kind="mergesort").reset_index(drop=True)
    df["Complaint ID"] = complaint_ids
    df["Source Row ID"] = df.groupby("Source File").cumcount() + 1

    # Reorder to exact schema column order
    df = df[COLUMNS]

    output_path.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(
        output_path,
        index=False,
        encoding="utf-8",
        lineterminator="\n",
    )

    return df


def verify_csv(output_path: Path) -> None:
    """Read back generated CSV and print verification metrics."""
    with output_path.open("rb") as fh:
        physical_lines = sum(1 for _ in fh)

    check_df = pd.read_csv(output_path, encoding="utf-8")

    unique_complaint_ids = int(check_df["Complaint ID"].nunique(dropna=False))
    unique_source_pairs = int(
        len(check_df[["Source File", "Source Row ID"]].drop_duplicates())
    )
    year_matches = bool(
        (
            check_df["Year"].astype(int)
            == check_df["Grievance Date"].astype(str).str.slice(0, 4).astype(int)
        ).all()
    )
    subcat_cat_counts = (
        check_df.groupby("Sub Category")["Category"].nunique().sort_values(ascending=False)
    )
    shared_subcats = subcat_cat_counts[subcat_cat_counts > 1]

    print("=== Synthetic Civic Grievance Dataset Verification ===")
    print(f"Output file                : {output_path.resolve()}")
    print(f"Total data rows            : {len(check_df)}")
    print(f"Total physical file lines  : {physical_lines}")
    print(f"Unique Complaint IDs       : {unique_complaint_ids}")
    print(f"Unique (Source File, Row)  : {unique_source_pairs}")
    print(f"Year == YEAR(Date) all rows: {year_matches}")
    print(f"Unique Categories          : {check_df['Category'].nunique()}")
    print(f"Unique Sub Categories      : {check_df['Sub Category'].nunique()}")
    print(
        "Unique (Cat, SubCat) pairs : "
        f"{len(check_df[['Category', 'Sub Category']].drop_duplicates())}"
    )
    print(f"Unique Wards               : {check_df['Ward Name'].nunique()}")
    print(f"Unique Staff Names         : {check_df['Staff Name'].nunique(dropna=True)}")
    print("\nMulti-category Sub Categories:")
    print(shared_subcats.to_string())
    print("\nYear distribution:")
    print(check_df["Year"].value_counts().sort_index().to_string())
    print("\nNull counts per column:")
    print(check_df.isna().sum().to_string())

    assert len(check_df) == TOTAL_ROWS, f"Expected {TOTAL_ROWS} rows, got {len(check_df)}"
    assert physical_lines == TOTAL_ROWS + 1, (
        f"Expected {TOTAL_ROWS + 1} physical lines, got {physical_lines}"
    )
    assert unique_complaint_ids == TOTAL_ROWS, "Duplicate Complaint IDs found!"
    assert unique_source_pairs == TOTAL_ROWS, "Duplicate (Source File, Source Row ID) found!"
    assert year_matches, "Year mismatch against Grievance Date found!"


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate synthetic 100k civic grievance CSV dataset."
    )
    parser.add_argument(
        "--output",
        "-o",
        default="civic_grievances_100k.csv",
        help="Output CSV path (default: civic_grievances_100k.csv)",
    )
    args = parser.parse_args()

    output_path = Path(args.output)
    generate_dataset(output_path)
    verify_csv(output_path)


if __name__ == "__main__":
    main()
