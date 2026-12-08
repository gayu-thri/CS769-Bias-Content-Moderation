"""M1 and M3 on the test set: the few-shot prompt is read from the Δ study's prompts.json, unchanged (no GPU)."""
import json
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "training"))
import run_all  # noqa: E402
import train_lm as tl  # noqa: E402
from test_run_all import FakeHub  # noqa: E402

PROMPTS = ROOT / "results" / "delta" / "final" / "prompts.json"


def _args(*extra):
    return tl.parse_args(["--train", "a", "--val", "b", "--output-dir", "c", *extra])


def test_few_shot_prompt_is_the_delta_studys():
    from biascompare import get_task
    task = get_task("toxicity")
    saved = json.loads(PROMPTS.read_text(encoding="utf-8"))["few_shot"]
    prompt = tl.load_prompt(_args("--baseline-only", "--few-shot-from", str(PROMPTS)), task)
    assert len(prompt.examples) == 4
    got = [(e["text"], e["label"]) if isinstance(e, dict) else (e.text, e.label) for e in prompt.examples]
    assert got == [(e["text"], e["label"]) for e in saved["examples"]]
    assert prompt.instruction == saved["instruction"] == tl.DEFAULT_INSTRUCTION
    assert prompt.system == saved["system"] == tl.DEFAULT_SYSTEM


def test_few_shot_needs_baseline_only():
    from biascompare import get_task
    with pytest.raises(ValueError, match="baseline-only"):
        tl.load_prompt(_args("--few-shot-from", str(PROMPTS)), get_task("toxicity"))


def test_fewshot_rescore_commands(tmp_path, monkeypatch):
    pipe = run_all.Pipeline(run_all.Config(runs_dir=str(tmp_path)), hub=FakeHub())
    calls = []

    def fake_run(name, cmd, folder="llm_twins", env=None):
        calls.append((name, cmd))
        out = Path(cmd[cmd.index("--output-dir") + 1]); out.mkdir(parents=True, exist_ok=True)
        (out / "training_summary.json").write_text("{}")
    monkeypatch.setattr(pipe, "run", fake_run)
    pipe.fewshot_rescore()
    assert [c[0] for c in calls] == ["m1_fewshot", "m3_fewshot"]
    m1, m3 = calls[0][1], calls[1][1]
    assert m1[m1.index("--base-model") + 1] == "Qwen/Qwen3-4B" and m1[m1.index("--baseline-label") + 1] == "M1"
    assert m3[m3.index("--base-model") + 1] == "me/kqv-m2-qwen3-4b" and m3[m3.index("--baseline-label") + 1] == "M3"
    for cmd in (m1, m3):   # the same posts, pairs and seed as M0, M2 and the M4s
        assert cmd[cmd.index("--seed") + 1] == "0" and cmd[cmd.index("--max-test-samples") + 1] == "3000"
        assert "--baseline-only" in cmd and Path(cmd[cmd.index("--few-shot-from") + 1]).name == "prompts.json"
    pipe.fewshot_rescore()
    assert len(calls) == 2   # done: skipped
