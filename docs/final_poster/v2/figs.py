import json, sys
from pathlib import Path
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, numpy as np, pandas as pd
RES = Path(sys.argv[1]); OUT = Path(sys.argv[2])
RED, GRAY, INK, INK2, GRID, DARK = "#C5050C", "#A8A8A8", "#222222", "#555555", "#E4E4E4", "#5B5B5B"
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 20, "axes.edgecolor": GRID, "xtick.color": INK2,
  "ytick.color": INK, "axes.spines.top": False, "axes.spines.right": False, "axes.spines.left": False})

# Hero: disability logit gap, inserted-word twins vs real-mention twins
models = ["M0", "M2", "M4-rules", "M4-LLM", "M4-holdout"]
ins = [(0.59,0.27,0.96),(0.31,0.25,0.37),(0.09,0.07,0.11),(0.12,0.10,0.14),(0.12,0.09,0.15)]
real = [(0.63,0.18,1.18),(0.55,0.35,0.78),(0.45,0.24,0.70),(0.21,0.14,0.29),(0.45,0.23,0.72)]
fig, ax = plt.subplots(figsize=(12, 6.2))
x = np.arange(len(models)); w = 0.38
for off, data, col, lab in [(-w/2, ins, GRAY, "Rule twins: inserted word (210 pairs)"),
                            (w/2, real, RED, "LLM twins: real mentions (54 pairs)")]:
    m = np.array([d[0] for d in data]); lo = m - np.array([d[1] for d in data]); hi = np.array([d[2] for d in data]) - m
    ax.bar(x+off, m, w*0.92, color=col, label=lab, zorder=2)
    ax.errorbar(x+off, m, yerr=[lo, hi], fmt="none", ecolor=INK, elinewidth=1.6, capsize=5, zorder=3)
    for xi, v in zip(x+off, m):
        ax.text(xi, 0.015, f"{v:.2f}", ha="center", va="bottom", color="white", fontsize=17, fontweight="bold", zorder=4)
ax.set_xticks(x, models, fontsize=21); ax.tick_params(length=0)
ax.set_ylabel("disability logit gap (lower = fairer)", color=INK2, fontsize=18)
ax.grid(axis="y", color=GRID); ax.set_axisbelow(True); ax.set_ylim(0, 1.2)
ax.legend(frameon=False, loc="upper right", fontsize=18)
fig.tight_layout(); fig.savefig(OUT/"hero_transfer.png", dpi=200); plt.close(fig)

# Delta dot plot
def boot(d, n=5000):
    r = np.random.default_rng(0); mm = r.choice(d, size=(n, len(d))).mean(1); return np.percentile(mm, [2.5, 97.5])
study = json.loads((RES/"delta/final/study.json").read_text())
summ = pd.read_csv(RES/"delta/final/delta_summary.csv")
order = [("M0","M0"),("M1","M1"),("M2","M2"),("M3","M3"),("M4","M4-rules"),("M4-LLM","M4-LLM"),("M4-holdout","M4-holdout")]
fig, axes = plt.subplots(1, 2, figsize=(13, 6.4), sharey=True)
for ax, axis in zip(axes, ["gender", "disability"]):
    ms = {m["id"]: m for m in study["axes"][axis]["models"]}
    y = np.arange(len(order))[::-1]
    lim = 0
    for yi, (mid, lab) in zip(y, order):
        d = np.array([p["delta"] for p in ms[mid]["per_post"] if p.get("delta") is not None], float)
        lo, hi = boot(d); lim = max(lim, abs(lo), abs(hi))
        s = summ[(summ.axis == axis) & (summ.model == mid)].iloc[0]
        col = GRAY if s.share_toxic >= 0.999 else (RED if lab.startswith("M4") else DARK)
        ax.plot([lo, hi], [yi, yi], color=col, lw=4, solid_capstyle="round")
        ax.plot(d.mean(), yi, "o", color=col, ms=14, mec="white", mew=2.5)
    n = int(summ[(summ.axis == axis)].n_eligible.iloc[0])
    ax.axvline(0, color=INK, lw=1.5); ax.set_xlim(-lim*1.15, lim*1.15)
    ax.set_yticks(y, [l for _, l in order], fontsize=20); ax.tick_params(length=0); ax.tick_params(axis="x", labelsize=16)
    ax.grid(axis="x", color=GRID); ax.set_axisbelow(True)
    ax.set_title(f"{axis.capitalize()}  ({n} posts)", loc="left", fontsize=22, fontweight="bold", color=INK)
    ax.set_xlabel("← rewording moves it more     swap →", color=INK2, fontsize=17)
fig.tight_layout(); fig.savefig(OUT/"delta_v2.png", dpi=200); plt.close(fig)
