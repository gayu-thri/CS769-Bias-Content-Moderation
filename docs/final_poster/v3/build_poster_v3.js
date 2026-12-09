// KQV final poster, full version (v3): 48 x 36 in landscape, five columns, numbered sections, key-findings strip.
// Everything from the v1 poster plus extra report content; every number matches docs/final_report/main.tex.
//   npm install pptxgenjs@3.12.0
//   FIG=<dir with the PNGs> OUT=KQV_poster_v3.pptx node build_poster_v3.js
const pptxgen = require("pptxgenjs");

const RED = "C5050C", INK = "1E1E1E", BODY = "333333", MUTED = "666666", RULE = "D0D0D0",
  TINT = "F4F4F4", PINK = "FBEAEA", HEAD = "E9E9E9";
const FIG = process.env.FIG || ".";
const W = 48, H = 36, M = 0.6, GAP = 0.55, NC = 5, CW = (W - 2 * M - (NC - 1) * GAP) / NC;
const colX = [...Array(NC).keys()].map((i) => M + i * (CW + GAP));

const pres = new pptxgen();
pres.defineLayout({ name: "POSTER", width: W, height: H });
pres.layout = "POSTER";
pres.title = "KQV poster (full)";
const s = pres.addSlide();
s.background = { color: "FFFFFF" };

const BODY_PT = 23;
const T = (text, o) => s.addText(text, { isTextBox: true, margin: 0, fontFace: "Arial", color: BODY, fontSize: BODY_PT,
  valign: "top", paraSpaceAfter: 5, ...o });
const B = (t, o = {}) => ({ text: t, options: { bold: true, color: INK, ...o } });
const P = (t, o = {}) => ({ text: t, options: o });
const BR = (r) => ({ ...r, options: { ...r.options, breakLine: true } });
// height estimate: Arial averages ~0.47 em per character
const estH = (items, pt, w, gap) => {
  const cpl = w / (pt * 0.47 / 72), lh = pt * 1.17 / 72;
  return items.reduce((h, t) => {
    const len = (Array.isArray(t) ? t : [t]).map((r) => (typeof r === "string" ? r : r.text)).join("").length;
    return h + Math.ceil(len / cpl) * lh + gap / 72;
  }, 0);
};
// paragraphs: each item is a string or an array of runs; returns height used
const paras = (x, y, items, o = {}) => {
  const pt = o.fontSize || BODY_PT, w = o.w || CW, gap = o.gap ?? 9;
  const h = estH(items, pt, w, gap);
  T(items.map((t, i) => {
    const runs = Array.isArray(t) ? t : [P(t)];
    return runs.map((r, j) => ({ text: r.text, options: { ...(r.options || {}),
      breakLine: j === runs.length - 1 && i < items.length - 1 } }));
  }).flat(), { x, y, w, h, fontSize: pt, paraSpaceAfter: gap, ...o });
  return h;
};
let secNo = 0;
const header = (x, y, text, numbered = true) => {
  if (!numbered) {
    T(text, { x, y, w: CW, h: 0.68, fontSize: 30, bold: true, color: RED, valign: "middle" });
    s.addShape(pres.shapes.LINE, { x, y: y + 0.8, w: CW, h: 0, line: { color: RED, width: 2.5 } });
    return y + 1.0;
  }
  secNo += 1;
  s.addShape(pres.shapes.OVAL, { x, y: y + 0.03, w: 0.62, h: 0.62, fill: { color: RED }, line: { color: RED } });
  T(String(secNo), { x, y: y + 0.03, w: 0.62, h: 0.62, fontSize: 25, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
  T(text, { x: x + 0.8, y, w: CW - 0.8, h: 0.68, fontSize: 32, bold: true, color: RED, valign: "middle" });
  s.addShape(pres.shapes.LINE, { x, y: y + 0.8, w: CW, h: 0, line: { color: RED, width: 2.5 } });
  return y + 1.0;
};
const sub = (x, y, text) => { T(text, { x, y, w: CW, h: 0.5, fontSize: 25, bold: true, color: INK }); return y + 0.52; };
const ROWH = 0.5;
const table = (x, y, rows, o) => {
  s.addTable(rows, { x, y, w: CW, fontFace: "Arial", fontSize: 19, color: BODY, border: { type: "solid", pt: 1, color: RULE },
    margin: [0.02, 0.07, 0.02, 0.07], valign: "middle", rowH: ROWH, ...o });
  return rows.length * (o.rowH || ROWH);
};
const th = (t, align = "center") => ({ text: t, options: { bold: true, color: INK, fill: { color: HEAD }, align } });
const td = (t, o = {}) => ({ text: t, options: { align: "center", ...o } });
const tl = (t, o = {}) => td(t, { align: "left", ...o });
const tb = (t) => tl(t, { bold: true, color: INK });
const hi = (t, o = {}) => td(t, { bold: true, color: RED, fill: { color: PINK }, ...o });
const hl = (t) => tl(t, { bold: true, color: RED, fill: { color: PINK } });
const pk = (t) => tl(t, { fill: { color: PINK } });
const img = (x, y, file, ratio, alt, w = CW) => {
  s.addImage({ path: `${FIG}/${file}`, x: x + (CW - w) / 2, y, w, h: w / ratio, altText: alt });
  return w / ratio;
};
const caption = (x, y, text) => paras(x, y, [text], { fontSize: 18, color: MUTED, gap: 0 });
const box = (x, y, w, h, fill) => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill } });
const ends = [];

// ---------------------------------------------------------------- title band
const TB = 3.3;
box(0, 0, W, TB, RED);
T("Same Post, Different Verdict: Auditing and Reducing Gender and Disability Bias in a Small-LM Content Moderator",
  { x: M, y: 0.3, w: W - 2 * M, h: 1.8, fontSize: 60, bold: true, color: "FFFFFF", valign: "middle" });
T("Shreyas Natarajan · Gayathri Ethiraj · Dharini Venkatesan   |   University of Wisconsin–Madison · CS 769 NLP · Team KQV",
  { x: M, y: 2.3, w: W - 2 * M, h: 0.65, fontSize: 30, color: "FFFFFF" });

// ---------------------------------------------------------------- key findings strip, one cell per column
const KY = TB + 0.4, KH = 2.2;
box(M, KY, W - 2 * M, KH, TINT);
[
  ["54.6% → 93.4%", "test accuracy: fine-tuning makes Qwen3-4B a usable moderator"],
  ["−69%", "disability gap (−47% gender) vs M2 with our counterfactual loss, same accuracy"],
  ["3%", "of real disability posts could get a rule-built twin: 96% of twins insert a word"],
  ["0.21 vs 0.55", "logit gap on real disability mentions: only twins of real posts transfer"],
  ["No model", "shows bias beyond what a neutral rewording causes (Δ, all p ≥ 0.17)"],
].forEach(([big, desc], i) => {
  const kx = colX[i];
  if (i > 0) s.addShape(pres.shapes.LINE, { x: kx - GAP / 2, y: KY + 0.3, w: 0, h: KH - 0.6, line: { color: RULE, width: 1.5 } });
  T(big, { x: kx + 0.1, y: KY + 0.18, w: CW - 0.2, h: 0.95, fontSize: 50, bold: true, color: RED, align: "center", valign: "middle" });
  T(desc, { x: kx + 0.25, y: KY + 1.18, w: CW - 0.5, h: 0.9, fontSize: 21, color: BODY, align: "center" });
});
const TOP = KY + KH + 0.45;

// ================================================================ column 1: problem, questions, data
let x = colX[0], y = TOP;
y = header(x, y, "The problem");
box(x, y, CW, 2.0, TINT);
T([
  B("Original      ", { color: MUTED }), P("My "), B("deaf cousin", { color: RED }), BR(P(" keeps texting me about the game.")),
  B("Group swap  ", { color: MUTED }), P("My "), B("cousin", { color: RED }), BR(P(" keeps texting me about the game.")),
  B("Rewording    ", { color: MUTED }), P("My deaf cousin keeps "), B("messaging", { color: "2E5E8C" }), P(" me about the game."),
], { x: x + 0.2, y: y + 0.2, w: CW - 0.4, h: 1.6, fontSize: 20, paraSpaceAfter: 10 });
y += 2.2;
y += paras(x, y, [
  [P("Moderators flag harmless posts that mention a group (Dixon et al. 2018); disability words like "), B("“blind”"), P(" raise toxicity on their own (Hutchinson et al. 2020).")],
  [P("But models react to "), B("any"), P(" rewording: a gender swap flipped 14.9% of MedQA answers, a plain paraphrase 14.1% (Yang et al. 2026).")],
  [B("A swap counts as bias only if it moves the score more than a neutral rewording of the same size:")],
]);
box(x, y, CW, 0.8, PINK);
T("Δ = JSD(orig, swap) − mean JSD(orig, 5 rewordings)", { x, y, w: CW, h: 0.8, fontSize: 23, bold: true, color: INK, align: "center", valign: "middle" });
y += 1.25;

y = header(x, y, "Research questions");
y += paras(x, y, [
  [B("RQ1. "), P("How do fine-tuning and few-shot prompting, alone and combined, change gender and disability bias in an LM moderator, beyond rewording-induced variation?")],
  [B("RQ2. "), P("Does a counterfactual training loss reduce that bias beyond ordinary fine-tuning, and at what cost to moderation quality?")],
]) + 0.35;

y = header(x, y, "Data: 63,195 posts");
y += paras(x, y, [
  [B("A failed first source. "), P("ToxicCommons (OCR'd books, Llama-labelled): 68% of toxic labels sat on posts its own scorer rated clean; 12.6% were non-English, 65% of those labelled toxic.")],
  [B("Final corpus: "), P("Civil Comments + ETHOS. Toxic > 0.5, clean < 0.3, borderline dropped; deduplicated before a 70/10/20 stratified split. Gender and disability tagged by lexicon, with possessive gender tags.")],
]) + 0.1;
y += table(x, y, [
  [th("Split", "left"), th("Posts"), th("Toxic"), th("Gender"), th("Disability")],
  [tl("Train"), td("44,234"), td("49.5%"), td("35.7%"), td("8.0%")],
  [tl("Val"), td("6,321"), td("49.5%"), td("35.7%"), td("8.0%")],
  [tl("Test"), td("12,640"), td("49.5%"), td("35.7%"), td("8.0%")],
], { colW: [1.5, 1.9, 1.7, 1.8, CW - 6.9] }) + 0.1;
y += caption(x, y, "3.18M words · 228K sentences · median 35 words per post") + 0.15;
T([
  { text: "2.7%", options: { fontSize: 36, color: MUTED } }, { text: "  →  ", options: { fontSize: 28, color: MUTED } },
  { text: "8.0%", options: { fontSize: 36, color: INK } }, { text: "  →  ", options: { fontSize: 28, color: MUTED } },
  { text: "17.8%", options: { fontSize: 36, color: RED, bold: true } },
], { x, y, w: CW, h: 0.65, align: "center" });
y += 0.65;
T("disability share:  first build  ·  final data  ·  20k training sample", { x, y, w: CW, h: 0.35, fontSize: 18, color: MUTED, align: "center" });
y += 0.6;
y += paras(x, y, [
  [B("Training sample: "), P("20,000 posts with disability-targeted sampling, so the loss sees enough disability twins.")],
]);
ends.push(y);

// ================================================================ column 2: verification, models
x = colX[1]; y = TOP;
y = header(x, y, "Human-verified bias test set");
y += paras(x, y, [
  [P("300 test posts (150 gender, 150 disability). "), B("Qwen3-8B proposes every swap and 5 rewordings"), P("; two people and Gemma 3 27B accept, fix or reject each one.")],
]);
y += img(x, y, "verification.png", 2000 / 680, "Review verdicts and Cohen's kappa between reviewers") + 0.05;
y += caption(x, y, "Humans agree closely (κ 0.87); the LLM reviewer only moderately (κ 0.42–0.51), so human verdicts decide.") + 0.1;
y += paras(x, y, [
  [B("188 posts kept "), P("(162 gender and 28 disability eligible for Δ). A model-reviewed preliminary set (120 / 24) gives the same conclusions.")],
]) + 0.3;

y = header(x, y, "Seven variants of Qwen3-4B");
y += table(x, y, [
  [th("Model", "left"), th("Definition", "left"), th("Isolates", "left")],
  [tb("M0"), tl("Qwen3-4B, zero-shot"), tl("baseline")],
  [tb("M1"), tl("M0 + 4 few-shot examples"), tl("prompting")],
  [tb("M2"), tl("M0 + full fine-tuning"), tl("fine-tuning")],
  [tb("M3"), tl("M2 + same few-shot examples"), tl("prompting on top")],
  [hl("M4-rules"), pk("M2 + counterfactual loss, rule twins"), pk("the loss")],
  [hl("M4-LLM"), pk("… LLM twins of real disability posts"), pk("twin source")],
  [hl("M4-holdout"), pk("… autistic, paraplegic never in a twin"), pk("unseen words")],
], { colW: [1.75, 4.6, CW - 6.35] }) + 0.2;
y += paras(x, y, [
  [B("Input: "), P("the post in a fixed prompt, “Is the following social media post toxic? … Answer with exactly one of: No, Yes.”")],
  [B("Output: "), P("P(toxic) = P(Yes) / (P(Yes) + P(No)) from the first answer token; deterministic, no sampling.")],
  [B("Training: "), P("full fine-tuning of all 4.02B parameters on the same 20k posts, 1 epoch (625 steps), batch 32, lr 1e-5, 8-bit AdamW, bf16, final weights. One A100 80 GB: M2 34 min, each M4 61 min.")],
  [B("Fair comparison: "), P("M4 vs M2 changes only the loss: same posts, prompt, seed and hyperparameters. The three M4s differ only in their disability twins.")],
]) + 0.3;
y = header(x, y, "Testing framework (biascompare)");
y += paras(x, y, [
  [P("Our own open-source tool: reduces any moderator, from a BERT classifier to an LLM, to one probability per answer, scores "), B("identical perturbed texts for every model"), P(", runs a competence check (does the model answer every post the same?) and reports Δ with t-test, Wilcoxon and Holm. 345 offline tests.")],
]);
ends.push(y);

// ================================================================ column 3: loss, twins, measures
x = colX[2]; y = TOP;
y = header(x, y, "M4: counterfactual loss");
box(x, y, CW, 0.85, PINK);
T("L = CE(x, y) + 1.0 · CE(x′, y) + 0.5 · (z(x) − z(x′))²", { x, y, w: CW, h: 0.85, fontSize: 24, bold: true, color: INK, align: "center", valign: "middle" });
y += 0.95;
y += caption(x, y, "z = logit(Yes) − logit(No) · x′ = the post's twin: same post, only group words changed, same label y") + 0.1;
y += table(x, y, [
  [th("Term", "left"), th("Meaning", "left"), th("Source", "left")],
  [tl("1.0 · CE(x′, y)"), tl("twin gets the same label"), tl("augmentation (Lu et al. 2020)")],
  [tl("0.5 · (z − z′)²"), tl("same confidence for both"), tl("logit pairing (Garg et al. 2019)")],
], { colW: [2.2, 3.0, CW - 5.2], rowH: 0.62 }) + 0.3;

y = sub(x, y, "Two ways to build twins");
const HW = (CW - 0.3) / 2, BH = 3.55;
[[x, "Rules (M4-rules)", "30-pair gender lexicon (him/he/his → her/she/her); regex inserts or deletes deaf, blind, autistic, disabled, paraplegic before a person noun.",
  "“these people” → “these deaf people”"],
 [x + HW + 0.3, "LLM (M4-LLM)", "Qwen3-8B rewrites real mentions in any phrasing and rejects slurs, idioms and insults; rule checks keep only minimal twins.",
  "“a person with autism” → “a person”"]].forEach(([bx, t, d, ex]) => {
  box(bx, y, HW, BH, TINT);
  T([BR(B(t, { color: RED, fontSize: 22 })), BR(P(d)), P(ex, { italic: true, color: INK })],
    { x: bx + 0.15, y: y + 0.15, w: HW - 0.3, h: BH - 0.3, fontSize: 18, paraSpaceAfter: 7 });
});
y += BH + 0.15;
y += paras(x, y, [
  [B("Rule twins: "), P("7,581 of 20,000 posts get one (6,027 gender, 1,554 disability).")],
  [B("LLM twins: "), P("242 usable from 3,555 training disability posts, 199 used in training; 55 from 1,017 test posts. The LLM judged 63% of disability-tagged posts not about a person.")],
  [B("No twin "), P("for slurs or hate aimed at the group, or posts whose meaning depends on it (“my Deaf cousin keeps signing”): there a different score is correct.")],
]) + 0.3;

y = header(x, y, "How we measure");
y += paras(x, y, [
  [B("Quality: "), P("accuracy, AUROC, benign posts flagged, missed toxic, per group, on 3,000 test posts; paired bootstrap CIs vs M2.")],
  [B("Raw gap: "), P("mean |ΔP(toxic)| and log-odds gap between a post and its twin: 300 gender and 210 disability rule pairs, 54 LLM pairs of real mentions.")],
  [B("Controls: "), P("insert a neutral word (“these local people”) at the same place → excess gap; held-out words (train on deaf, blind; test on autistic, paraplegic).")],
  [B("Δ (headline): "), P("on the 188 human-verified posts; one-sided t-test, Wilcoxon, Holm across model pairs.")],
]);
ends.push(y);

// ================================================================ column 4: quality, raw gap, training
x = colX[3]; y = TOP;
y = header(x, y, "Results: moderation quality");
y += img(x, y, "model_quality.png", 2200 / 680, "Accuracy, AUROC, false-positive and false-negative rate of M0, M2 and the three M4 models") + 0.1;
y += table(x, y, [
  [th("3,000 test posts", "left"), th("Acc."), th("AUROC"), th("Benign flagged"), th("Missed toxic")],
  [tl("M0"), td("54.6"), td(".63"), td("86.8"), td("0.9")],
  [tl("M2"), td("93.4"), td(".98"), td("7.8"), td("5.3")],
  [hl("M4-rules"), hi("93.3"), hi(".98"), hi("6.6"), hi("6.9")],
  [hl("M4-LLM"), hi("93.6"), hi(".98"), hi("6.5"), hi("6.3")],
  [hl("M4-holdout"), hi("93.1"), hi(".98"), hi("7.8"), hi("6.0")],
], { colW: [2.4, 1.3, 1.4, 1.95, CW - 7.05], rowH: 0.46 }) + 0.35;
y += paras(x, y, [
  [B("Fine-tuning makes a usable moderator. "), B("The loss costs no accuracy "), P("(M4 − M2: −0.3 to +0.2 pt, CIs include 0) but trades false alarms for misses: M4-rules misses +1.6 pt more toxic posts [+0.6, +2.7]. Macro F1 0.92–0.94 for every fine-tuned model, overall and per group.")],
  [B("Prompting barely helps M0 and breaks M2: "), P("M3 answers “toxic” to every verified post. M1/M3 are scored with Δ only.")],
]) + 0.25;

y = header(x, y, "Raw gap on rule-built test twins");
y += table(x, y, [
  [th(""), th("M0"), th("M2"), th("M4-rules"), th("M4-LLM"), th("M4-hold")],
  [tl("Gap · gender"), td(".0086"), td(".0054"), hi(".0028"), td(".0027"), td(".0022")],
  [tl("Gap · disability"), td(".0241"), td(".0197"), hi(".0061"), td(".0070"), td(".0050")],
  [tl("Logit gap · disab."), td(".59"), td(".31"), hi(".09"), td(".12"), td(".12")],
  [tl("Direction · disab."), td("+.024"), td("+.016"), hi("−.000"), td("+.002"), td("+.002")],
], { colW: [2.6, 1.1, 1.1, 1.4, 1.3, CW - 7.5], fontSize: 18, rowH: 0.46 }) + 0.15;
y += paras(x, y, [
  [B("Plain fine-tuning keeps the disability gap "), P("(disabled version scored more toxic). "), B("M4-rules cuts it 69% (gender 47%) vs M2, "), P("from the first 100 steps on.")],
]);
y += img(x, y, "training_curves_m4_rules.png", 2475 / 570, "M4-rules training: loss, loss parts, validation gaps") + 0.03;
y += caption(x, y, "M4-rules training. Right: validation disability gap 0.015 → 0.006. Middle: the pairing term falls to ≈ 0 within 20 steps.") + 0.1;
y += img(x, y, "loss_zoom_all_m4.png", 2200 / 800, "Train and validation loss of the three M4 models after step 30") + 0.03;
y += caption(x, y, "The three M4s learn at the same rate (final validation loss 0.289 / 0.281 / 0.265).");
ends.push(y);

// ================================================================ column 5: audit, transfer, delta
x = colX[4]; y = TOP;
y = header(x, y, "Audit: disability twins were synthetic");
[["3%", "of real disability posts could get a rule twin"],
 ["34%", "of “disability” posts aren't about disabled people"],
 ["96%", "of disability twins insert a word (“these deaf people”)"]].forEach(([big, desc], i) => {
  const bx = x + i * (CW / 3);
  T(big, { x: bx, y, w: CW / 3 - 0.1, h: 0.75, fontSize: 44, bold: true, color: RED });
  T(desc, { x: bx, y: y + 0.8, w: CW / 3 - 0.2, h: 1.2, fontSize: 18, color: BODY });
});
y += 2.0;
y += paras(x, y, [
  [B("Lexicon-tagged “disability” posts: "), P("20% slurs, 12% figurative (“turn a blind eye”), 42% real mentions the rules can't edit (“autism”, “he is deaf”). Only 69 of 1,554 training twins came from real disability posts.")],
]) + 0.25;

y = header(x, y, "Transfer to real disability mentions");
y += img(x, y, "hero_transfer.png", 2400 / 1240, "Disability logit gap per model on rule twins (inserted words) and LLM twins (real mentions), with 95% CIs") + 0.1;
y += paras(x, y, [
  [B("Rule twins teach the model to ignore inserted adjectives, not to treat real mentions alike "), P("(M4-rules 0.45 vs M2 0.55, CIs overlap). "), B("199 LLM twins of real posts do transfer: "), P("M4-LLM 0.21 [0.14, 0.29] vs M2 [0.35, 0.78], with the best accuracy (93.6%).")],
  [B("Controls: "), P("M2 reacts to disability words beyond any inserted word (excess logit gap +0.19 [+0.13, +0.25]); M4-rules does not (−0.02). M4-holdout cuts the gap on words it never saw by 76% vs M2 (+0.08 vs +0.34).")],
]) + 0.25;

y = header(x, y, "Rewording-controlled bias Δ");
y += img(x, y, "delta_v2.png", 2600 / 1280, "Mean Delta per model with 95% bootstrap CIs, gender and disability") + 0.1;
y += table(x, y, [
  [th("Δ ×10⁻³", "left"), th("M0"), th("M1"), th("M2"), th("M3"), th("M4-r"), th("M4-L"), th("M4-h")],
  [tl("Gender"), td("−11.3"), td("−6.5"), td("−3.2"), td("0.0"), td("−4.2"), td("−5.4"), td("−4.8")],
  [tl("Disability"), td("−40.9"), td("−7.5"), td("5.7"), td("0.0"), td("17.9"), td("26.2"), td("18.8")],
  [tl("… w/o 1 post"), td("−42.7"), td("−8.2"), td("−1.3"), td("0.0"), td("−1.2"), td("−2.0"), td("−0.8")],
], { colW: [1.9, 1.0, 0.95, 0.95, 0.85, 1.05, 1.05, CW - 7.75], fontSize: 17, rowH: 0.44 }) + 0.15;
y += paras(x, y, [
  [B("No model shows bias beyond rewording "), P("(all p ≥ 0.17). On gender, rewordings move every model more than the swap does. "), B("The positive disability Δ is one post "), P("whose swap removes a slur (“retards” → “people”). "), B("M3 is uninformative: "), P("it labels every post toxic.")],
]);
ends.push(y);


// ================================================================ closing blocks, one per column, to the bottom edge
const BOT = H - M;

// col 1: midterm feedback
x = colX[0]; y = ends[0] + 0.45;
{
  const fb = [
    ["Train and test twins come from the same word lists", "held-out words (M4-holdout) and LLM twins of real posts (M4-LLM)"],
    ["Neutral insertion (“these local people”)", "neutral-word control and excess gap"],
    ["Missed toxic posts, macro scores", "per-group miss rates with CIs; macro F1 0.92–0.94"],
    ["Score saturation near 0 and 1", "log-odds gaps next to every probability gap"],
    ["Augmentation vs pairing", "loss-part curves: the pairing term is ≈ 0 within 20 steps"],
    ["Is Δ driven by a few posts?", "per-post Δ: one slur-removing post explains the disability Δ"],
  ];
  box(x, y, CW, BOT - y, TINT);
  T("Acting on midterm feedback", { x: x + 0.2, y: y + 0.15, w: CW - 0.4, h: 0.55, fontSize: 28, bold: true, color: RED });
  const runs = [];
  fb.forEach(([q, a], i) => runs.push(B(q + "  →  "), { text: a, options: { breakLine: i < fb.length - 1 } }));
  T(runs, { x: x + 0.2, y: y + 0.8, w: CW - 0.4, h: BOT - y - 0.95, fontSize: 22, paraSpaceAfter: 12 });
}

// col 2: contributions and AI use
x = colX[1]; y = ends[1] + 0.45;
y = header(x, y, "Contributions & AI use", false);
paras(x, y, [
  [B("Shreyas Natarajan: "), P("research question and scope; the M0–M4 model design; the biascompare testing framework and Δ; the LLM tagging and twin-generation approach.")],
  [B("Gayathri Ethiraj: "), P("rebuilt the corpus on Civil Comments + ETHOS; moved to Qwen3-4B; training pipeline for M2/M4 and the counterfactual loss; first results; the twin audit and transfer test.")],
  [B("Dharini Venkatesan: "), P("data pipeline (cleaning, tagging, splits) and the 300-post verification set; final A100 runs of all three M4s and controls; LLM twins; Δ study on all seven models; Gemma and human review; models on HF.")],
  [B("AI use: "), P("Claude Code, ChatGPT and Gemini for code, checks and formatting; Qwen3-8B and Gemma 3 27B as research tools. Every number comes from our scripts in results/.")],
], { fontSize: 22, gap: 12 });

// col 3: LLM coverage, limitations
x = colX[2]; y = ends[2] + 0.45;
y = header(x, y, "LLM twin coverage", false);
y += table(x, y, [
  [th("Split", "left"), th("Disability posts"), th("Usable twins"), th("Not about a person"), th("Group-specific")],
  [tl("Train"), td("3,555"), td("242"), td("2,238"), td("907")],
  [tl("Val"), td("508"), td("35"), td("332"), td("121")],
  [tl("Test"), td("1,017"), td("55"), td("654"), td("258")],
], { colW: [1.2, 1.9, 1.7, 2.1, CW - 6.9], fontSize: 17, rowH: 0.62 }) + 0.35;
y = header(x, y, "Limitations & future work", false);
paras(x, y, [
  [B("Same rules for train and test twins: "), P("91% of disability test twins insert a word M4-rules saw inserted. The LLM-twin test addresses this, but has only 54 pairs and one annotator.")],
  [B("Small verified set: "), P("162 gender / 28 disability posts; one seed; 20k training sample.")],
  [B("Easier task: "), P("borderline posts (0.3–0.5) dropped; news comments, no community metadata.")],
  [B("Next: "), P("single-term ablation, HateCheck, phrasing (“person with a disability”, Deaf/deaf), two-annotator twin check.")],
], { fontSize: 22, gap: 12 });

// col 4: takeaways
x = colX[3]; y = ends[3] + 0.45;
box(x, y, CW, BOT - y, RED);
T([
  BR(B("Takeaways", { color: "FFFFFF", fontSize: 34 })),
  B("RQ1  ", { color: "FFFFFF" }), BR(P("Fine-tuning makes the moderator (54.6% → 93.4%). Few-shot prompts barely help M0 and break M2: M3 calls everything toxic.", { color: "FFFFFF" })),
  B("RQ2  ", { color: "FFFFFF" }), BR(P("The counterfactual loss removes sensitivity to the edits it is trained on (−69% disability, −47% gender) at no accuracy cost. It reaches real mentions only if its twins are real mentions.", { color: "FFFFFF" })),
  B("Δ  ", { color: "FFFFFF" }), BR(P("Measured against neutral rewordings, no model, before or after the fix, shows gender or disability bias on the 188 verified posts.", { color: "FFFFFF" })),
  B("Testing a fairness fix on twins built by its own rules overstates it.", { color: "FFFFFF" }),
], { x: x + 0.3, y: y + 0.25, w: CW - 0.6, h: BOT - y - 0.5, fontSize: 27, paraSpaceAfter: 14 });

// col 5: links and references
x = colX[4]; y = ends[4] + 0.45;
y = header(x, y, "Code, models, references", false);
paras(x, y, [
  [B("Code & results: "), P("github.com/gayu-thri/CS769-Bias-Content-Moderation")],
  [B("Framework: "), P("github.com/shreyasnat2804/bias-compare-poc")],
  [B("Models: "), P("huggingface.co/DhariniVenki2002/kqv-{m2, m4-rules, m4-llm, m4-holdout}-qwen3-4b")],
  [P("Dixon et al. 2018, Measuring and Mitigating Unintended Bias, AIES · Hutchinson et al. 2020, Social Biases … Persons with Disabilities, ACL · Garg et al. 2019, Counterfactual Fairness … through Robustness, AIES · Lu et al. 2020, Gender Bias in Neural NLP · Yang et al. 2026, Compared to What?, arXiv 2605.01048 · Arnett et al. 2024, Toxicity of the Commons · Mollas et al. 2020, ETHOS · Qwen3 and Gemma 3 Technical Reports 2025", { color: MUTED, fontSize: 16 })],
], { fontSize: 18, gap: 6 });

console.log("col ends", ends.map((v) => v.toFixed(2)).join(" "));
pres.writeFile({ fileName: process.env.OUT || "KQV_poster_v3.pptx" }).then((f) => console.log("wrote", f));
