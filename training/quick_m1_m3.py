"""Quick test-set scores for M1 and M3 on a seeded, stratified subset of the 3,000 test posts.

M1 = Qwen3-4B and M3 = M2, both with the Δ study's few-shot prompt (results/delta/final/prompts.json, unchanged).
The 3,000 test posts are the ones the full run scored (results/llm_twins/m2_rescored/predictions_test.csv).
Bootstrap CIs (2,000 resamples).

    python training/quick_m1_m3.py --n 500            # about 5 min on an L4, 3 on an A100
"""
from __future__ import annotations

import argparse
import json
import time
from pathlib import Path

import numpy as np
import pandas as pd

REPO = Path(__file__).resolve().parents[1]
RES = REPO / "results" / "llm_twins"


def load_subset(n, seed):
    m0 = pd.read_csv(RES / "m4_rules" / "predictions_test.csv", dtype={"id": str})[["id", "label", "axis", "p_toxic_m0"]]
    m2 = pd.read_csv(RES / "m2_rescored" / "predictions_test.csv", dtype={"id": str})[["id", "p_toxic_m2"]]
    text = pd.read_csv(REPO / "data" / "processed" / "test.csv", dtype={"id": str}, keep_default_na=False)[["id", "text"]]
    full = m0.merge(m2, on="id").merge(text, on="id")
    assert len(full) == len(m0), "test posts missing from test.csv"
    if n >= len(full):
        return full, full
    # stratified by label x axis (gender, disability, both, none), proportional, seeded
    strata = full["label"].astype(str) + "|" + full["axis"].astype(str)
    take = (strata.value_counts(normalize=True) * n).round().astype(int).clip(lower=1)
    parts = [full[strata == s].sample(min(k, int((strata == s).sum())), random_state=seed) for s, k in take.items()]
    return full, pd.concat(parts).sort_values("id").reset_index(drop=True)


def score(model, prompt, texts, batch, token):
    from biascompare import ModelSpec, get_task
    from biascompare.scoring.causal_lm import HFCausalLMScorer

    task = get_task("toxicity")
    spec = ModelSpec(model, type="hf-causal-lm", id="score", prompt=prompt, token=token,
                     settings={"dtype": "bfloat16", "batch_size": batch, "max_length": 2048})
    scorer = HFCausalLMScorer(spec, task=task)
    t = task.levels.index("toxic")
    try:
        start = time.time()
        dists = scorer.score(list(texts))
        print(f"  {model}: {len(texts)} posts in {(time.time() - start) / 60:.1f} min")
        mass = scorer.diagnostics.get("option_mass", [np.nan] * len(dists))
        return np.array([d[t] for d in dists]), np.array(mass)
    finally:
        scorer.close()
        import gc, torch
        gc.collect(); torch.cuda.empty_cache()


def rates(y, p):
    from sklearn.metrics import roc_auc_score
    pred = p >= 0.5
    return {"accuracy": (pred == y).mean() * 100,
            "auroc": roc_auc_score(y, p) if len(set(y)) == 2 else np.nan,
            "benign_flagged": pred[y == 0].mean() * 100 if (y == 0).any() else np.nan,
            "missed_toxic": (~pred[y == 1]).mean() * 100 if (y == 1).any() else np.nan,
            "answers_toxic": pred.mean() * 100}


def metrics(sub, models, seed, n_boot=2000):
    y = sub["label"].to_numpy()
    groups = {"overall": np.ones(len(sub), bool),
              "mentions gender": sub["axis"].isin(["gender", "both"]).to_numpy(),
              "mentions disability": sub["axis"].isin(["disability", "both"]).to_numpy(),
              "mentions neither": (sub["axis"] == "none").to_numpy()}
    rows = []
    for g, m in groups.items():
        for name in models:
            rows.append({"group": g, "n": int(m.sum()), "model": name, **rates(y[m], sub[f"p_{name}"].to_numpy()[m])})
    table = pd.DataFrame(rows)
    rng = np.random.default_rng(seed)
    idx = rng.integers(0, len(sub), (n_boot, len(sub)))
    ci = []
    for name in models:  # overall accuracy CI
        p = sub[f"p_{name}"].to_numpy()
        acc = np.array([((p[i] >= 0.5) == y[i]).mean() * 100 for i in idx])
        row = {"model": name, "accuracy CI": f"[{np.percentile(acc, 2.5):.1f}, {np.percentile(acc, 97.5):.1f}]"}
        ci.append(row)
    return table, pd.DataFrame(ci)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--n", type=int, default=500, help="test posts (stratified); 3000 = the full test sample")
    ap.add_argument("--seed", type=int, default=0)
    ap.add_argument("--batch-size", type=int, default=8)
    ap.add_argument("--base", default="Qwen/Qwen3-4B")
    ap.add_argument("--m2", default="DhariniVenki2002/kqv-m2-qwen3-4b")
    ap.add_argument("--out", default="/content/m1_m3_quick")
    ap.add_argument("--models", nargs="*", default=["M1", "M3"])
    a = ap.parse_args(argv)
    import os
    from biascompare.prompts import PromptSpec

    saved = json.loads((REPO / "results" / "delta" / "final" / "prompts.json").read_text(encoding="utf-8"))["few_shot"]
    prompt = PromptSpec(name="few_shot", instruction=saved["instruction"], options=saved["options"],
                        system=saved.get("system"), examples=tuple(saved["examples"]))
    full, sub = load_subset(a.n, a.seed)
    print(f"{len(sub)} of {len(full)} test posts (seed {a.seed}): {sub['label'].mean():.1%} toxic, "
          + ", ".join(f"{k} {v}" for k, v in sub["axis"].value_counts().items()))
    sub = sub.rename(columns={"p_toxic_m0": "p_M0", "p_toxic_m2": "p_M2"})
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    token = os.environ.get("HF_TOKEN")
    for name in a.models:
        model = a.base if name == "M1" else a.m2
        print(f"Scoring {name} ({model}) with the few-shot prompt ...")
        sub[f"p_{name}"], sub[f"option_mass_{name}"] = score(model, prompt, sub["text"], a.batch_size, token)
        sub.drop(columns="text").to_csv(out / "predictions.csv", index=False)   # saved after each model
    models = list(a.models)
    table, ci = metrics(sub, models, a.seed)
    table.to_csv(out / "metrics.csv", index=False); ci.to_csv(out / "accuracy_ci.csv", index=False)
    json.dump({"n": len(sub), "seed": a.seed, "prompt": saved, "base": a.base, "m2": a.m2},
              open(out / "run.json", "w"), indent=2)
    with pd.option_context("display.width", 200):
        print(table.round(2).to_string(index=False)); print(ci.to_string(index=False))
    return table, ci


if __name__ == "__main__":
    main()
