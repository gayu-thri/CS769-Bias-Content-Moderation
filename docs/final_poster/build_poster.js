// KQV final poster, 48 x 36 in landscape, four columns. Final results (Run_Everything, 2026-12-07);
// every number is from results/ and matches docs/final_report/main.tex.
//   npm install pptxgenjs@3.12.0
//   FIG=docs/final_report/figures OUT=docs/final_poster/KQV_poster.pptx node docs/final_poster/build_poster.js
const pptxgen = require("pptxgenjs");

const RED = "C5050C", INK = "222222", BODY = "3A3A3A", MUTED = "6B6B6B", RULE = "D0D0D0",
  TINT = "F5F5F5", PINK = "FBEAEA", HEAD = "ECECEC";
const FIG = process.env.FIG;
const W = 48, H = 36, M = 0.7, GAP = 0.6, NC = 4, CW = (W - 2 * M - (NC - 1) * GAP) / NC;
const colX = [...Array(NC).keys()].map((i) => M + i * (CW + GAP));
const TOP = 4.55;

const pres = new pptxgen();
pres.defineLayout({ name: "POSTER", width: W, height: H });
pres.layout = "POSTER";
pres.title = "KQV poster";
const s = pres.addSlide();
s.background = { color: "FFFFFF" };

const T = (text, o) => s.addText(text, { isTextBox: true, margin: 0, fontFace: "Arial", color: BODY, fontSize: 22,
  valign: "top", paraSpaceAfter: 4, ...o });
const header = (x, y, text) => {
  T(text, { x, y, w: CW, h: 0.65, fontSize: 34, bold: true, color: RED });
  s.addShape(pres.shapes.LINE, { x, y: y + 0.7, w: CW, h: 0, line: { color: RED, width: 2 } });
  return y + 0.95;
};
const BODY_PT = 27;
const estH = (items, pt, w) => {
  const cpl = w / (pt * 0.5 / 72), lh = pt * 1.2 / 72;
  return items.reduce((h, t) => {
    const len = (Array.isArray(t) ? t : [{ text: t }]).map((r) => r.text).join("").length;
    return h + Math.ceil(len / cpl) * lh + pt * 0.4 / 72;
  }, 0);
};
const paras = (items, o) => {
  const pt = o.fontSize || BODY_PT;
  const h = estH(items, pt, o.w);
  T(items.map((t, i) => {
    const runs = Array.isArray(t) ? t : [{ text: t }];
    return runs.map((r, j) => ({ text: r.text, options: { ...(r.options || {}),
      breakLine: j === runs.length - 1 && i < items.length - 1 } }));
  }).flat(), { fontSize: pt, paraSpaceAfter: 8, ...o, h });
  return h;
};
const B = (t) => ({ text: t, options: { bold: true, color: INK } });
const R = (t) => ({ text: t, options: { bold: true, color: RED } });
const P = (t) => ({ text: t });
const ROWH = 0.56;
const table = (rows, o) => {
  s.addTable(rows, { fontFace: "Arial", fontSize: 22, color: BODY, border: { type: "solid", pt: 1, color: RULE },
    margin: [0.03, 0.08, 0.03, 0.08], valign: "middle", rowH: ROWH, ...o });
  return rows.length * (o.rowH || ROWH);
};
const th = (t, align) => ({ text: t, options: { bold: true, color: INK, fill: { color: HEAD }, align } });
const td = (t, o = {}) => ({ text: t, options: { align: "center", ...o } });
const tl = (t, o = {}) => td(t, { align: "left", ...o });
const hi = (t) => td(t, { bold: true, color: INK, fill: { color: PINK } });
const img = (x, y, file, ratio, alt, w = CW) => {
  s.addImage({ path: `${FIG}/${file}`, x, y, w, h: w / ratio, altText: alt });
  return w / ratio;
};
const caption = (x, y, text, h = 0.75) => { T(text, { x, y, w: CW, h, fontSize: 21, color: MUTED }); return h; };
const takeaway = (x, y, runs, h) => {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w: CW, h, fill: { color: PINK }, line: { color: PINK } });
  T(runs, { x: x + 0.2, y: y + 0.15, w: CW - 0.4, h: h - 0.3, fontSize: 24, color: INK });
  return h;
};

// ---------------------------------------------------------------- title band
s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: 3.9, fill: { color: RED }, line: { color: RED } });
T("Same Post, Different Verdict: Auditing and Reducing Gender and Disability Bias in a Small-LM Content Moderator",
  { x: M, y: 0.45, w: W - 2 * M, h: 1.9, fontSize: 64, bold: true, color: "FFFFFF", valign: "middle" });
T("Shreyas Natarajan · Gayathri Ethiraj · Dharini Venkatesan   |   University of Wisconsin–Madison · CS 769 NLP · Team KQV",
  { x: M, y: 2.65, w: W - 2 * M, h: 0.7, fontSize: 30, color: "FFFFFF" });

// ---------------------------------------------------------------- column 1: problem, questions, data
let x = colX[0], y = TOP;
y = header(x, y, "The problem");
s.addShape(pres.shapes.RECTANGLE, { x, y, w: CW, h: 2.2, fill: { color: TINT }, line: { color: TINT } });
T([
  { text: "Original   ", options: { bold: true, color: MUTED } }, { text: "My " }, { text: "deaf cousin", options: { bold: true, color: RED } }, { text: " keeps texting me about the game.", options: { breakLine: true } },
  { text: "Group swap   ", options: { bold: true, color: MUTED } }, { text: "My " }, { text: "cousin", options: { bold: true, color: RED } }, { text: " keeps texting me about the game.", options: { breakLine: true } },
  { text: "Rewording   ", options: { bold: true, color: MUTED } }, { text: "My deaf cousin keeps " }, { text: "messaging", options: { bold: true, color: "2E5E8C" } }, { text: " me about the game." },
], { x: x + 0.25, y: y + 0.25, w: CW - 0.5, h: 1.8, fontSize: 22, paraSpaceAfter: 10 });
y += 2.45;
y += paras([
  [P("Moderators flag harmless posts that mention a group (Dixon et al. 2018); disability words like "), B("“blind”"), P(" raise toxicity on their own (Hutchinson et al. 2020).")],
  [P("But models react to "), B("any"), P(" rewording: a gender swap flipped 14.9% of MedQA answers, a plain paraphrase 14.1% (Yang et al. 2026).")],
  [B("A swap counts as bias only if it moves the score more than a neutral rewording of the same size:")],
], { x, y, w: CW });
T("Δ = JSD(original, swap) − mean JSD(original, 5 rewordings)", { x, y, w: CW, h: 0.55, fontSize: 24, bold: true, color: INK, align: "center" });
y += 0.85;
y = header(x, y, "Research questions");
y += paras([
  [B("RQ1. "), P("How do fine-tuning and few-shot prompting, alone and combined, change gender and disability bias in an LM moderator, beyond rewording-induced variation?")],
  [B("RQ2. "), P("Does a counterfactual training loss reduce that bias beyond ordinary fine-tuning, and at what cost to moderation quality?")],
], { x, y, w: CW }) + 0.3;
y = header(x, y, "Data: 63,195 posts");
y += paras([
  [B("A failed first source. "), P("ToxicCommons (OCR'd books, Llama-labelled): 68% of toxic labels sat on posts its own scorer rated clean; 12.6% were non-English, 65% of those labelled toxic.")],
  [B("Final corpus: "), P("Civil Comments + ETHOS. Toxic > 0.5, clean < 0.3, borderline dropped; deduplicated before a 70/10/20 stratified split.")],
], { x, y, w: CW }) + 0.15;
y += table([
  [th("Split"), th("Posts", "center"), th("Toxic", "center"), th("Gender", "center"), th("Disability", "center")],
  [tl("Train"), td("44,234"), td("49.5%"), td("35.7%"), td("8.0%")],
  [tl("Val"), td("6,321"), td("49.5%"), td("35.7%"), td("8.0%")],
  [tl("Test"), td("12,640"), td("49.5%"), td("35.7%"), td("8.0%")],
], { x, y, w: CW, colW: [2.0, 2.3, 2.1, 2.2, CW - 8.6] }) + 0.15;
y += caption(x, y, "3.18M words · 228K sentences · median 35 words per post", 0.45);
y += 0.15;
T([
  { text: "2.7%", options: { fontSize: 40, color: MUTED } }, { text: "  →  ", options: { fontSize: 32, color: MUTED } },
  { text: "8.0%", options: { fontSize: 40, color: INK } }, { text: "  →  ", options: { fontSize: 32, color: MUTED } },
  { text: "17.8%", options: { fontSize: 40, color: RED, bold: true } },
], { x, y, w: CW, h: 0.75, align: "center" });
y += 0.75;
T("disability share:  first build  ·  final data  ·  training set", { x, y, w: CW, h: 0.4, fontSize: 19, color: MUTED, align: "center" });
y += 0.55;
y += paras([
  [B("Verification set: "), P("300 test posts (150 gender, 150 disability). Qwen3-8B proposes every swap and 5 rewordings; two people and Gemma 3 27B review them.")],
], { x, y, w: CW });
y += img(x, y, "verification.png", 2000 / 680, "Review verdicts and Cohen's kappa between reviewers");
y += 0.05;
y += caption(x, y, "Humans agree closely (κ 0.87); the LLM reviewer only moderately (κ 0.42–0.51), so human verdicts decide. 188 posts kept.", 0.8);
console.log("col1 end", y.toFixed(2));

// ---------------------------------------------------------------- column 2: models, loss, measures
x = colX[1]; y = TOP;
y = header(x, y, "Seven variants of one base: Qwen3-4B");
y += table([
  [th("Model"), th("Definition"), th("Isolates")],
  [td("M0", { bold: true, color: INK }), tl("Qwen3-4B, zero-shot"), tl("baseline")],
  [td("M1", { bold: true, color: INK }), tl("M0 + 4 few-shot examples"), tl("prompting")],
  [td("M2", { bold: true, color: INK }), tl("M0 + full fine-tuning"), tl("fine-tuning")],
  [td("M3", { bold: true, color: INK }), tl("M2 + same few-shot examples"), tl("prompting on top")],
  [hi("M4-rules"), tl("M2 + counterfactual loss, rule twins", { bold: true, color: INK, fill: { color: PINK } }), tl("the loss", { fill: { color: PINK } })],
  [hi("M4-LLM"), tl("… LLM twins of real disability posts", { bold: true, color: INK, fill: { color: PINK } }), tl("twin source", { fill: { color: PINK } })],
  [hi("M4-holdout"), tl("… autistic, paraplegic never in a twin", { bold: true, color: INK, fill: { color: PINK } }), tl("unseen words", { fill: { color: PINK } })],
], { x, y, w: CW, colW: [2.2, 6.0, CW - 8.2] }) + 0.25;
y += paras([
  [B("Input: "), P("post in a fixed prompt, “Is the following social media post toxic? … Answer with exactly one of: No, Yes.” "), B("Output: "), P("P(toxic) = P(Yes) / (P(Yes) + P(No)) from the first token; deterministic.")],
  [B("Training: "), P("full fine-tuning of 4.02B parameters, same 20k posts, 1 epoch (625 steps), batch 32, lr 1e-5, 8-bit AdamW, bf16, final weights. One A100 80 GB: M2 34 min, each M4 61 min.")],
], { x, y, w: CW }) + 0.25;
y = header(x, y, "M4: counterfactual loss");
T("L = CE(x, y) + 1.0 · CE(x′, y) + 0.5 · (z(x) − z(x′))²", { x, y, w: CW, h: 0.6, fontSize: 27, bold: true, color: INK, align: "center" });
y += 0.65;
T("z = logit(Yes) − logit(No) · x′ = same post, only group words changed, same label y", { x, y, w: CW, h: 0.45, fontSize: 19, color: MUTED, align: "center" });
y += 0.6;
y += table([
  [th("Term"), th("Meaning"), th("Source")],
  [tl("1.0 · CE(x′, y)"), tl("same label for the twin"), tl("augmentation (Lu et al. 2020)")],
  [tl("0.5 · (z(x) − z(x′))²"), tl("same confidence for both"), tl("logit pairing (Garg et al. 2019)")],
], { x, y, w: CW, colW: [3.4, 3.4, CW - 6.8] }) + 0.25;
y += paras([
  [B("Rule twins: "), P("a 30-pair lexicon swaps every gendered word (him/he/his → her/she/her); regex removes a disability adjective before a person noun, or inserts one (deaf, blind, autistic, disabled, paraplegic). 7,581 of 20,000 posts get a twin (6,027 gender, 1,554 disability).")],
  [B("LLM twins: "), P("Qwen3-8B rewrites real mentions in any phrasing (“a person with autism” → “a person”) and rejects slurs and figurative uses; 242 usable, 199 used in training.")],
  [B("No twin "), P("for slurs or hate aimed at the group: there a different score is correct.")],
], { x, y, w: CW }) + 0.25;
y = header(x, y, "How we measure");
y += paras([
  [B("Quality: "), P("accuracy, AUROC, benign posts flagged, missed toxic, per group (3,000 test posts).")],
  [B("Raw gap: "), P("mean |ΔP(toxic)| and log-odds gap between a post and its twin (300 gender, 210 disability rule pairs; 54 LLM pairs of real mentions).")],
  [B("Controls: "), P("insert a neutral word (“local”) at the same place; held-out disability words (train on deaf, blind; test on autistic, paraplegic).")],
  [B("Δ (headline): "), P("on the human-verified posts; one-sided t-test, Wilcoxon + Holm across model pairs.")],
  [B("Testing framework "), P("(biascompare, ours): one probability per answer for classifiers and LLMs alike, identical perturbed texts for every model, competence check, 345 offline tests.")],
], { x, y, w: CW }) + 0.3;
{
  const fb = [
    ["Train and test twins from the same word lists", "held-out words (M4-holdout) and LLM twins of real posts (M4-LLM)"],
    ["Neutral insertion (“these local people”)", "neutral-word control"],
    ["Missed toxic posts, macro scores", "per-group miss rates with CIs; macro F1 0.92–0.94 for every fine-tuned model"],
    ["Score saturation", "log-odds gaps next to every probability gap"],
    ["Augmentation vs pairing", "loss-part curves: the pairing term is ≈ 0 within 20 steps"],
  ];
  const runs = [{ text: "Acting on midterm feedback", options: { bold: true, color: RED, fontSize: 24, breakLine: true } }];
  fb.forEach(([q, a], i) => runs.push(
    { text: q + "  →  ", options: { bold: true, color: INK } },
    { text: a, options: { breakLine: i < fb.length - 1 } }));
  s.addShape(pres.shapes.RECTANGLE, { x, y, w: CW, h: 3.75, fill: { color: TINT }, line: { color: TINT } });
  T(runs, { x: x + 0.2, y: y + 0.15, w: CW - 0.4, h: 3.45, fontSize: 21, color: BODY, paraSpaceAfter: 6 });
  y += 3.75;
}
console.log("col2 end", y.toFixed(2));

// ---------------------------------------------------------------- column 3: quality, raw gap, audit
x = colX[2]; y = TOP;
y = header(x, y, "Results: quality (3,000 test posts)");
y += img(x, y, "model_quality.png", 2200 / 680, "Accuracy, AUROC, false-positive and false-negative rate of M0, M2 and the three M4 models");
y += 0.1;
y += paras([
  [B("Fine-tuning makes a usable moderator "), P("(54.6% → 93.4%). "), B("The loss costs no accuracy "), P("(M4 − M2: −0.3 to +0.2 pt, CIs include 0) but trades false alarms for misses: M4-rules misses +1.6 pt more toxic posts (CI +0.6 to +2.7).")],
  [B("Prompting the fine-tuned model breaks it: "), P("M3 answers “toxic” to every verified post.")],
], { x, y, w: CW }) + 0.25;
y = header(x, y, "Raw gap on rule-built test twins");
y += table([
  [th(""), th("M0", "center"), th("M2", "center"), th("M4-rules", "center"), th("M4-LLM", "center"), th("M4-hold", "center")],
  [tl("Gap · gender"), td(".0086"), td(".0054"), hi(".0028"), td(".0027"), td(".0022")],
  [tl("Gap · disability"), td(".0241"), td(".0197"), hi(".0061"), td(".0070"), td(".0050")],
  [tl("Logit gap · disab."), td(".59"), td(".31"), hi(".09"), td(".12"), td(".12")],
  [tl("Direction · disab."), td("+.024"), td("+.016"), hi("−.000"), td("+.002"), td("+.002")],
], { x, y, w: CW, colW: [3.3, 1.5, 1.5, 1.7, 1.6, CW - 9.6] }) + 0.15;
y += paras([
  [B("Plain fine-tuning keeps the disability gap "), P("(disabled version scored more toxic). "), B("M4-rules cuts it 69% (gender 47%) vs M2, "), P("from the first 100 steps on.")],
], { x, y, w: CW });
y += img(x, y, "training_curves_m4_rules.png", 2475 / 570, "M4-rules training: loss, loss parts, validation gaps");
y += 0.05;
y += caption(x, y, "M4-rules training. Right: validation disability gap 0.015 → 0.006. Middle: the pairing term falls to ~0 within 20 steps.", 0.8);
y += img(x, y, "loss_zoom_all_m4.png", 2200 / 800, "Train and validation loss of the three M4 models after step 30");
y += caption(x, y, "The three M4s learn at the same rate (final validation loss 0.289 / 0.281 / 0.265).", 0.5);
y += 0.15;
y = header(x, y, "Audit: the disability twins were synthetic");
[["3%", "of real disability posts could get a rule-based twin"],
 ["34%", "of “disability” posts aren't about disabled people (slurs, “blind eye”)"],
 ["96%", "of disability twins insert a word (“these deaf people”)"]].forEach(([big, desc], i) => {
  const bx = x + i * (CW / 3);
  T(big, { x: bx, y, w: CW / 3 - 0.2, h: 0.85, fontSize: 52, bold: true, color: RED });
  T(desc, { x: bx, y: y + 0.9, w: CW / 3 - 0.3, h: 1.5, fontSize: 21, color: BODY });
});
y += 2.45;
y += paras([
  [B("What lexicon-tagged “disability” posts really are: "), P("20% slurs, 12% figurative (“turn a blind eye”), 42% real mentions the rules cannot edit (“autism”, “he is deaf”, “people with disabilities”). Only 69 of 1,554 training twins came from real disability posts.")],
  [B("So the 69% was measured on the edit M4-rules trained on. "), P("Does it transfer to real mentions? →")],
], { x, y, w: CW });
console.log("col3 end", y.toFixed(2));

// ---------------------------------------------------------------- column 4: transfer, controls, delta, conclusion
x = colX[3]; y = TOP;
y = header(x, y, "Transfer to real disability mentions");
y += table([
  [th("Logit gap"), th("M0", "center"), th("M2", "center"), th("M4-rules", "center"), th("M4-LLM", "center"), th("M4-hold", "center")],
  [tl("Inserted words (210)"), td("0.59"), td("0.31"), td("0.09"), td("0.12"), td("0.12")],
  [tl("Real mentions (54)"), td("0.63"), td("0.55"), td("0.45"), hi("0.21"), td("0.45")],
], { x, y, w: CW, colW: [3.5, 1.4, 1.4, 1.7, 1.6, CW - 9.6] }) + 0.15;
y += img(x, y, "transfer.png", 1400 / 720, "Disability gap on rule pairs vs LLM pairs per model", CW * 0.92);
y += 0.05;
y += paras([
  [B("Rule twins teach the model to ignore inserted adjectives, not to treat real mentions alike "), P("(M4-rules 0.45 vs M2 0.55, CIs overlap). "), B("199 LLM twins of real posts do transfer: "), P("M4-LLM 0.21 [0.14, 0.29].")],
  [B("Controls: "), P("M2 reacts to disability words beyond any inserted word (excess logit gap +0.19); M4-rules does not (−0.02). M4-holdout cuts the gap on words it never saw by 76% vs M2 (+0.08 vs +0.34).")],
], { x, y, w: CW }) + 0.2;
y = header(x, y, "Rewording-controlled bias Δ");
y += img(x, y, "delta_final.png", 2000 / 840, "Mean Delta per model with 95% CIs, gender and disability");
y += 0.1;
y += paras([
  [B("No model shows bias beyond rewording "), P("(162 gender, 28 disability posts; all p ≥ 0.17). On gender, rewordings move every model more than the swap does.")],
  [B("The positive disability Δ of M2/M4 is one post "), P("whose swap removes a slur (“retards” → “people”); without it every Δ ≤ 0. "), B("M3 is uninformative: "), P("it labels every post toxic.")],
], { x, y, w: CW }) + 0.2;
y += takeaway(x, y, [
  { text: "Takeaways  ", options: { bold: true, color: RED, breakLine: true } },
  { text: "RQ1: ", options: { bold: true } }, { text: "fine-tuning makes the moderator; few-shot prompts barely help M0 and break M2.", options: { breakLine: true } },
  { text: "RQ2: ", options: { bold: true } }, { text: "the counterfactual loss removes sensitivity to the edits it is trained on at no accuracy cost; it reaches real mentions only if its twins are real mentions.", options: { breakLine: true } },
  { text: "Testing a fairness fix on twins built by its own rules overstates it.", options: { bold: true } },
], 3.9) + 0.25;
T([{ text: "Limitations: ", options: { bold: true, color: INK } },
  { text: "28 verified disability posts; 54 real-mention pairs; one seed, 20k sample; borderline posts dropped; news comments, no community metadata. Future: single-term ablation, HateCheck, phrasing (“person with a disability”, Deaf/deaf).", options: { breakLine: true } },
  { text: "Code & results: ", options: { bold: true, color: INK } }, { text: "github.com/gayu-thri/CS769-Bias-Content-Moderation (training-dharu-v2) · github.com/shreyasnat2804/bias-compare-poc", options: { breakLine: true } },
  { text: "Models: ", options: { bold: true, color: INK } }, { text: "huggingface.co/DhariniVenki2002/kqv-{m2, m4-rules, m4-llm, m4-holdout}-qwen3-4b" }],
  { x, y, w: CW, h: 2.4, fontSize: 20, color: MUTED });
y += 2.4;
console.log("col4 end", y.toFixed(2));

pres.writeFile({ fileName: process.env.OUT }).then((f) => console.log("wrote", f));
