#!/usr/bin/env bash
# Run the whole test suite. Two groups, because they need different `biascompare` packages:
#  - the proof-of-concept tests use the legacy package in src/ (pyproject's pythonpath = ["src"]);
#  - the pipeline tests (training, tagging, review, Δ driver, run-all, report filler) use the bias
#    framework, bias-compare-poc branch claude/testing-framework-llm-bert-njfxy2.
# Usage: FRAMEWORK=/path/to/bias-compare-poc bash tests/run_tests.sh
set -euo pipefail
cd "$(dirname "$0")/.."
FRAMEWORK="${FRAMEWORK:-../bias-compare-poc}"
PIPELINE="tests/test_bias_study.py tests/test_fill_results.py tests/test_review_flow.py tests/test_run_all.py tests/test_tag_twins.py tests/test_train_controls.py tests/test_fewshot_rescore.py"
LEGACY=$(ls tests/test_*.py | grep -v -e bias_study -e fill_results -e review_flow -e run_all -e tag_twins -e train_controls -e fewshot_rescore)
echo "== proof-of-concept package (src/)"
python -m pytest -q -p no:cacheprovider $LEGACY
echo "== pipeline, against the framework in $FRAMEWORK"
python -m pytest -q -p no:cacheprovider -o pythonpath="$FRAMEWORK/src" $PIPELINE
