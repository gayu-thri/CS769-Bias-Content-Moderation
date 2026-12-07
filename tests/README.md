# Tests

Run everything with the bias framework checked out next to this repository:

```bash
git clone -b claude/testing-framework-llm-bert-njfxy2 https://github.com/shreyasnat2804/bias-compare-poc ../bias-compare-poc
pip install numpy scipy pandas matplotlib pyyaml pytest
FRAMEWORK=../bias-compare-poc bash tests/run_tests.sh
```

A plain `pytest` run fails 3 pipeline tests: pyproject puts the legacy proof-of-concept package in `src/` on the
path, and it shadows the framework that the pipeline code imports. `run_tests.sh` runs the two groups separately.

| Group | Files | Tests | Needs |
|-|-|-|-|
| Proof of concept (`src/biascompare`, legacy) | `test_compare`, `test_data`, `test_inputs`, `test_metrics`, `test_no_controls`, `test_perturb`, `test_scoring`, `test_stats`, `test_viz` | 190 | `src/` |
| Pipeline | `test_bias_study` (Δ driver), `test_fill_results` (report filler), `test_review_flow` (tagging review, human sheet), `test_run_all`, `test_tag_twins` (LLM twins), `test_train_controls` (neutral and held-out controls) | 41 | the framework |

Last run (2026-12-07, Python 3.13, offline): 190 + 41 passed. The framework's own suite
(`cd ../bias-compare-poc && pip install -e .[dev] && pytest -q`) passed 345 tests.
