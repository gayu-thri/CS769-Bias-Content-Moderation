"""The bias framework's own figures (biascompare.viz.plot_comparison) for the final Δ run.

Needs the framework on the path (bias-compare-poc, branch claude/testing-framework-llm-bert-njfxy2):
    pip install -e <bias-compare-poc>
Run from the repository root:  python results/figures/make_framework_figures.py
Writes framework_gender.png and framework_disability.png next to this script: (a) wording sensitivity,
raw swap effect and mean Δ per model, (b) per-post Δ and (c) per-post direction, paired across models.
"""
import json
from pathlib import Path

import matplotlib
matplotlib.use("Agg")

from biascompare.compare import axis_results
from biascompare.viz import plot_comparison

HERE = Path(__file__).resolve().parent
report = json.loads((HERE.parent / "delta/final/study.json").read_text())
for axis in ("gender", "disability"):
    fig = plot_comparison(axis_results(report, axis))
    fig.savefig(HERE / f"framework_{axis}.png", dpi=150, bbox_inches="tight")
    print("wrote", HERE / f"framework_{axis}.png")
