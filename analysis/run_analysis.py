#!/usr/bin/env python
"""
Customer Segmentation and Retention Analysis -- single entry point.

The thinking lives in analysis/sql/*.sql. This file is only a harness: it fetches the raw
workbook if missing, converts it once to Parquet, executes the numbered SQL files against
DuckDB in order, prints every headline, writes results/findings.json, and renders the charts.

Run from any working directory:
    /home/rohitctrl/.venvs/dataproj/bin/python /path/to/analysis/run_analysis.py
"""

from __future__ import annotations

import hashlib
import json
import sys
import urllib.request
import zipfile
from pathlib import Path

import duckdb
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

# Make the SVGs byte-reproducible: fix the id hash salt and strip the creation timestamp,
# so a rerun produces identical files rather than a diff full of dates and random ids.
matplotlib.rcParams["svg.hashsalt"] = "customer-segmentation-rfm"

# ---------------------------------------------------------------- paths & constants
ROOT = Path(__file__).resolve().parent.parent
SQL_DIR = ROOT / "analysis" / "sql"
RAW_DIR = ROOT / "data" / "raw"
RESULTS_DIR = ROOT / "results"
CHARTS_DIR = ROOT / "charts"

DATA_URL = "https://archive.ics.uci.edu/static/public/502/online+retail+ii.zip"
ZIP_PATH = RAW_DIR / "online_retail_II.zip"
XLSX_PATH = RAW_DIR / "online_retail_II.xlsx"
PARQUET_PATH = RAW_DIR / "online_retail_II.parquet"
EXPECTED_ZIP_SHA256 = "572e36277c2390fbfde10664750731e0a86f55e33470d91919085f0408e67bfb"

# House chart style.
PRIMARY = "#1f2cd1"
SECONDARY = "#b9b6ac"
INK = "#1a1a1a"
FIGSIZE = (4.33, 2.53)


def sha256_of(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


# ---------------------------------------------------------------- data acquisition
def ensure_raw_data() -> dict:
    """Download + unzip + convert to Parquet, only doing the work that is missing."""
    RAW_DIR.mkdir(parents=True, exist_ok=True)

    if not ZIP_PATH.exists():
        print(f"[data] downloading {DATA_URL}")
        urllib.request.urlretrieve(DATA_URL, ZIP_PATH)
    else:
        print(f"[data] using cached {ZIP_PATH.name}")

    digest = sha256_of(ZIP_PATH)
    size = ZIP_PATH.stat().st_size
    print(f"[data] sha256 = {digest}")
    print(f"[data] bytes  = {size}")
    if digest != EXPECTED_ZIP_SHA256:
        print(
            f"[data] WARNING: sha256 differs from the recorded value "
            f"{EXPECTED_ZIP_SHA256}. The upstream file may have changed.",
            file=sys.stderr,
        )
    with ZIP_PATH.open("rb") as fh:
        if fh.read(2) != b"PK":
            raise SystemExit(
                "[data] downloaded file is not a zip archive (likely an HTML error page). Aborting."
            )

    if not XLSX_PATH.exists():
        print("[data] extracting workbook")
        with zipfile.ZipFile(ZIP_PATH) as zf:
            zf.extractall(RAW_DIR)

    if not PARQUET_PATH.exists():
        print("[data] converting xlsx -> parquet (one-off, ~60s)")
        import pandas as pd

        book = pd.ExcelFile(XLSX_PATH, engine="openpyxl")
        frames = []
        for sheet in book.sheet_names:
            frame = book.parse(
                sheet,
                dtype={"Invoice": str, "StockCode": str, "Description": str, "Country": str},
            )
            frame["source_sheet"] = sheet
            frames.append(frame)
        combined = pd.concat(frames, ignore_index=True)
        combined.columns = [
            "invoice", "stock_code", "description", "quantity",
            "invoice_date", "price", "customer_id", "country", "source_sheet",
        ]
        for col in ["invoice", "stock_code", "description", "country", "source_sheet"]:
            combined[col] = combined[col].astype("string")
        combined["invoice_date"] = pd.to_datetime(combined["invoice_date"])
        combined.to_parquet(PARQUET_PATH, index=False)
    else:
        print(f"[data] using cached {PARQUET_PATH.name}")

    return {"sha256": digest, "bytes": size}


# ---------------------------------------------------------------- SQL execution
def run_sql(con: duckdb.DuckDBPyConnection) -> None:
    con.execute(f"SET VARIABLE parquet_path = '{PARQUET_PATH.as_posix()}'")
    for path in sorted(SQL_DIR.glob("*.sql")):
        print(f"[sql ] {path.name}")
        con.execute(path.read_text())


# ---------------------------------------------------------------- charts
def _bare_axes(ax) -> None:
    for side in ("top", "right"):
        ax.spines[side].set_visible(False)
    for side in ("left", "bottom"):
        ax.spines[side].set_color(INK)
        ax.spines[side].set_linewidth(0.6)
    ax.tick_params(colors=INK, labelsize=6.5, length=2.5, width=0.6)
    for label in ax.get_xticklabels() + ax.get_yticklabels():
        label.set_color(INK)


def _save(fig, name: str) -> str:
    CHARTS_DIR.mkdir(parents=True, exist_ok=True)
    out = CHARTS_DIR / name
    # No bbox_inches="tight": it crops to content, which silently overrides figsize and
    # gives every chart a different aspect ratio. Constrained layout fits the labels
    # INSIDE the fixed house-style canvas instead, so all four SVGs come out identical
    # in size and sit on the page plates at the same scale.
    fig.savefig(out, transparent=True, metadata={"Date": None})
    plt.close(fig)
    print(f"[chart] {out}")
    return str(out)


def chart_segment_sizes(con) -> str:
    df = con.execute(
        "SELECT segment, n_customers, pct_revenue FROM segment_summary ORDER BY n_customers ASC"
    ).df()
    fig, ax = plt.subplots(figsize=FIGSIZE, layout="constrained")
    # Colour by economic weight: segments carrying under 10% of revenue are de-emphasised.
    colours = [PRIMARY if p >= 10 else SECONDARY for p in df["pct_revenue"]]
    ax.barh(df["segment"], df["n_customers"], color=colours, height=0.68)
    for y, (n, p) in enumerate(zip(df["n_customers"], df["pct_revenue"])):
        ax.text(n + max(df["n_customers"]) * 0.015, y, f"{n:,}  ({p:.0f}% rev)",
                va="center", fontsize=6, color=INK)
    ax.set_xlim(0, max(df["n_customers"]) * 1.42)
    ax.set_xlabel("customers", fontsize=6.5, color=INK)
    ax.set_xticks([])
    _bare_axes(ax)
    ax.spines["bottom"].set_visible(False)
    return _save(fig, "rfm_segment_sizes.svg")


def chart_revenue_concentration(con) -> str:
    df = con.execute(
        "SELECT monetary_quintile, pct_revenue, n_customers FROM monetary_quintiles ORDER BY monetary_quintile DESC"
    ).df()
    labels = [f"Q{q}" for q in df["monetary_quintile"]]
    labels[0] = "Q5\ntop 20%"
    fig, ax = plt.subplots(figsize=FIGSIZE, layout="constrained")
    colours = [PRIMARY] + [SECONDARY] * (len(df) - 1)
    bars = ax.bar(labels, df["pct_revenue"], color=colours, width=0.62)
    for bar, pct in zip(bars, df["pct_revenue"]):
        ax.text(bar.get_x() + bar.get_width() / 2, pct + 1.6, f"{pct:.1f}%",
                ha="center", fontsize=6.5, color=INK)
    ax.set_ylim(0, max(df["pct_revenue"]) * 1.2)
    ax.set_ylabel("share of net revenue", fontsize=6.5, color=INK)
    ax.set_yticks([])
    _bare_axes(ax)
    ax.spines["left"].set_visible(False)
    return _save(fig, "revenue_concentration.svg")


def chart_retention_curve(con) -> str:
    avg = con.execute(
        "SELECT month_offset, pct_retained FROM cohort_retention_avg WHERE month_offset BETWEEN 1 AND 12 ORDER BY 1"
    ).df()
    cohorts = con.execute(
        """SELECT cohort_month, month_offset, pct_retained
           FROM cohort_retention
           WHERE month_offset BETWEEN 1 AND 12 AND cohort_size >= 50
           ORDER BY cohort_month, month_offset"""
    ).df()
    fig, ax = plt.subplots(figsize=FIGSIZE, layout="constrained")
    for _, grp in cohorts.groupby("cohort_month"):
        ax.plot(grp["month_offset"], grp["pct_retained"],
                color=SECONDARY, linewidth=0.7, alpha=0.85, zorder=1)
    ax.plot(avg["month_offset"], avg["pct_retained"],
            color=PRIMARY, linewidth=1.9, zorder=3)
    ax.scatter(avg["month_offset"], avg["pct_retained"], color=PRIMARY, s=7, zorder=4)
    last = avg.iloc[-1]
    first = avg.iloc[0]
    ax.text(first["month_offset"] + 0.15, first["pct_retained"] + 1.6,
            f"{first['pct_retained']:.1f}%", fontsize=6.5, color=PRIMARY)
    ax.text(last["month_offset"], last["pct_retained"] + 1.8,
            f"{last['pct_retained']:.1f}%", fontsize=6.5, color=PRIMARY, ha="right")
    ax.set_xlabel("months after first purchase", fontsize=6.5, color=INK)
    ax.set_ylabel("% of cohort purchasing", fontsize=6.5, color=INK)
    ax.set_xticks(range(1, 13))
    ax.set_ylim(0, max(cohorts["pct_retained"].max(), avg["pct_retained"].max()) * 1.12)
    _bare_axes(ax)
    return _save(fig, "cohort_retention.svg")


def chart_churn_risk_by_value(con) -> str:
    df = con.execute(
        "SELECT monetary_quintile, pct_at_risk, n_at_risk FROM churn_risk_by_value ORDER BY monetary_quintile"
    ).df()
    fig, ax = plt.subplots(figsize=FIGSIZE, layout="constrained")
    colours = [PRIMARY if q == 5 else SECONDARY for q in df["monetary_quintile"]]
    bars = ax.bar([f"Q{q}" for q in df["monetary_quintile"]], df["pct_at_risk"],
                  color=colours, width=0.62)
    for bar, pct in zip(bars, df["pct_at_risk"]):
        ax.text(bar.get_x() + bar.get_width() / 2, pct + 1.2, f"{pct:.0f}%",
                ha="center", fontsize=6.5, color=INK)
    ax.set_ylim(0, max(df["pct_at_risk"]) * 1.22)
    ax.set_xlabel("monetary quintile (Q5 = top spenders)", fontsize=6.5, color=INK)
    ax.set_ylabel("% at churn risk", fontsize=6.5, color=INK)
    ax.set_yticks([])
    _bare_axes(ax)
    ax.spines["left"].set_visible(False)
    return _save(fig, "churn_risk_by_value.svg")


# ---------------------------------------------------------------- main
def main() -> None:
    provenance = ensure_raw_data()
    con = duckdb.connect()
    run_sql(con)

    metrics = con.execute(
        "SELECT metric_key, value_num, value_txt, unit, label FROM headline_metrics"
    ).fetchall()
    facts = con.execute("SELECT fact_key, value_txt, label FROM headline_facts").fetchall()
    drops = con.execute("SELECT * FROM drop_log ORDER BY step_no").df()
    segments = con.execute("SELECT * FROM segment_summary").df()
    quintiles = con.execute("SELECT * FROM monetary_quintiles").df()
    retention = con.execute("SELECT * FROM cohort_retention_avg ORDER BY month_offset").df()
    churn_by_value = con.execute("SELECT * FROM churn_risk_by_value").df()
    churn_by_rule = con.execute("SELECT * FROM churn_risk_summary").df()
    overlap = con.execute("SELECT * FROM profile_overlap").df()
    raw_profile = con.execute("SELECT * FROM profile_raw").df()

    print("\n" + "=" * 74)
    print("DROPPED-ROW ACCOUNTING")
    print("=" * 74)
    print(drops.to_string(index=False))

    print("\n" + "=" * 74)
    print("RFM SEGMENTS")
    print("=" * 74)
    print(segments.to_string(index=False))

    print("\n" + "=" * 74)
    print("REVENUE CONCENTRATION BY MONETARY QUINTILE")
    print("=" * 74)
    print(quintiles.to_string(index=False))

    print("\n" + "=" * 74)
    print("CHURN RISK BY RULE APPLIED")
    print("=" * 74)
    print(churn_by_rule.to_string(index=False))

    print("\n" + "=" * 74)
    print("CHURN RISK BY MONETARY QUINTILE")
    print("=" * 74)
    print(churn_by_value.to_string(index=False))

    print("\n" + "=" * 74)
    print("AVERAGE COHORT RETENTION (right-censored cells excluded)")
    print("=" * 74)
    print(retention.to_string(index=False))

    print("\n" + "=" * 74)
    # Banner deliberately does NOT start with "HEADLINE": a re-runner greps ^HEADLINE and
    # the banner would show up as a bogus 41st metric.
    print("PUBLISHED NUMBERS")
    print("=" * 74)
    for key, _num, txt, unit, _label in metrics:
        print(f"HEADLINE {key} = {txt}")
    for key, txt, _label in facts:
        print(f"HEADLINE {key} = {txt}")

    charts = [
        chart_revenue_concentration(con),
        chart_segment_sizes(con),
        chart_retention_curve(con),
        chart_churn_risk_by_value(con),
    ]

    RESULTS_DIR.mkdir(parents=True, exist_ok=True)
    findings = {
        "project": "customer-segmentation-rfm",
        "dataset": {
            "name": "UCI Online Retail II",
            "source_url": DATA_URL,
            "sha256": provenance["sha256"],
            "bytes": provenance["bytes"],
            "rows_raw": int(raw_profile.loc[0, "raw_rows"]),
            "rows_final_lines": int(con.execute("SELECT count(*) FROM clean_lines").fetchone()[0]),
            "invoices_in_both_sheets": int(overlap.loc[0, "invoices_in_both_sheets"]),
            "duplicate_rows_cross_sheet": int(overlap.loc[0, "duplicate_rows_cross_sheet"]),
            "duplicate_rows_within_sheet": int(overlap.loc[0, "duplicate_rows_within_sheet"]),
        },
        "metrics": {
            key: {"value": num, "display": txt, "unit": unit, "label": label}
            for key, num, txt, unit, label in metrics
        },
        "facts": {key: {"value": txt, "label": label} for key, txt, label in facts},
        "drop_log": json.loads(drops.to_json(orient="records")),
        "segment_summary": json.loads(segments.to_json(orient="records")),
        "monetary_quintiles": json.loads(quintiles.to_json(orient="records")),
        "cohort_retention_avg": json.loads(retention.to_json(orient="records")),
        "churn_risk_by_value": json.loads(churn_by_value.to_json(orient="records")),
        "churn_risk_by_rule": json.loads(churn_by_rule.to_json(orient="records")),
        "charts": [Path(c).name for c in charts],
    }
    out = RESULTS_DIR / "findings.json"
    out.write_text(json.dumps(findings, indent=2, default=str))
    print(f"\n[out ] {out}")

    # Segment table as CSV, for the site and for review.
    seg_csv = RESULTS_DIR / "segment_table.csv"
    segments.to_csv(seg_csv, index=False)
    print(f"[out ] {seg_csv}")

    # The priority action list: top-quintile customers flagged at churn risk.
    prio = con.execute(
        """SELECT customer_id, country, segment, frequency, recency_days,
                  round(net_revenue, 2) AS net_revenue,
                  round(risk_threshold_days, 1) AS risk_threshold_days,
                  overdue_ratio, rule_applied
           FROM churn_risk
           WHERE is_churn_risk AND m_score = 5
           ORDER BY net_revenue DESC"""
    ).df()
    prio_csv = RESULTS_DIR / "priority_retention_list.csv"
    prio.to_csv(prio_csv, index=False)
    print(f"[out ] {prio_csv}  ({len(prio)} customers)")


if __name__ == "__main__":
    main()
