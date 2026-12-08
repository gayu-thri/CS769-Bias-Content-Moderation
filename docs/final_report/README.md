# Final report and poster

Final versions, with the results of the full run on 2026-12-07 (`results/`).

| File | What it is |
|-|-|
| `KQV_final_report.pdf` | The report, compiled (ACL style: 8 pages of main text, then limitations, ethics, code, contributions, references and appendix). Passes aclpubcheck (`aclpubcheck --paper_type long`) |
| `main.tex`, `custom.bib`, `figures/` | Its source, for Overleaf |
| `../final_poster/KQV_poster.pdf`, `KQV_poster.pptx` | The poster (48 × 36 in), PDF and editable PowerPoint |
| `../final_poster/build_poster.js` | Script that builds the poster |
| `template/` | The earlier drafts with `\todo` placeholders; `fill_results.py` (and `run_all.py`'s report step) fill these |

**Still to fill by the team** (red `\todo` in `main.tex`): the Overleaf edit link, each member's contribution line, and
each member's AI use. Everything else is final.

## Overleaf

1. Create a project from the official **ACL Conference** template.
2. Replace its `main.tex` with this one; upload `custom.bib` and the `figures/` folder.
3. Fill the three `\todo`s, then remove the `\todo` macro and run aclpubcheck.

Local build (TeX Live with `acl.sty` and `acl_natbib.bst` from github.com/acl-org/acl-style-files next to `main.tex`):

```bash
pdflatex main && bibtex main && pdflatex main && pdflatex main
```

## Figures

All figures are redrawn from `results/`:

```bash
python results/figures/make_figures.py            # delta_final, model_quality, verification
python results/figures/make_loss_curves.py        # loss_log_*, loss_zoom_*
python results/figures/make_framework_figures.py  # framework_gender, framework_disability (needs the bias framework)
```

`transfer.png` and `training_curves_m4_*.png` come from `results/llm_twins/`. `training_curves_M2_M4.png` and
`M0_M2_M4.png` are from the first training run (appendix of the report).

## Poster

```bash
npm install pptxgenjs@3.12.0
FIG=docs/final_report/figures OUT=docs/final_poster/KQV_poster.pptx node docs/final_poster/build_poster.js
soffice --headless --convert-to pdf --outdir docs/final_poster docs/final_poster/KQV_poster.pptx
```
