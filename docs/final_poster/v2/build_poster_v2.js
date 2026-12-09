// KQV final poster, compact version (v2): 48 x 36 in landscape, three columns, one key-findings strip.
// Every number matches docs/final_report/main.tex and results/.
//   npm install pptxgenjs@3.12.0
//   FIG=<dir with hero_transfer.png, delta_v2.png> OUT=KQV_poster_v2.pptx node build_poster_v2.js
const pptxgen = require("pptxgenjs");

const RED = "C5050C", INK = "1E1E1E", BODY = "333333", MUTED = "666666", RULE = "D0D0D0",
  TINT = "F4F4F4", PINK = "FBEAEA", HEAD = "E9E9E9";
const FIG = process.env.FIG || ".";
const W = 48, H = 36, M = 0.8, GAP = 0.8, NC = 3, CW = (W - 2 * M - (NC - 1) * GAP) / NC;
const colX = [...Array(NC).keys()].map((i) => M + i * (CW + GAP));

const pres = new pptxgen();
pres.defineLayout({ name: "POSTER", width: W, height: H });
pres.layout = "POSTER";
pres.title = "KQV poster (compact)";
const s = pres.addSlide();
s.background = { color: "FFFFFF" };

const T = (text, o) => s.addText(text, { isTextBox: true, margin: 0, fontFace: "Arial", color: BODY, fontSize: 30,
  valign: "top", paraSpaceAfter: 6, ...o });
const B = (t, o = {}) => ({ text: t, options: { bold: true, color: INK, ...o } });
const P = (t, o = {}) => ({ text: t, options: o });
const BR = (r) => ({ ...r, options: { ...r.options, breakLine: true } });
const header = (x, y, num, text) => {
  s.addShape(pres.shapes.OVAL, { x, y: y + 0.02, w: 0.72, h: 0.72, fill: { color: RED }, line: { color: RED } });
  T(String(num), { x, y: y + 0.02, w: 0.72, h: 0.72, fontSize: 30, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
  T(text, { x: x + 0.95, y, w: CW - 0.95, h: 0.78, fontSize: 40, bold: true, color: RED, valign: "middle" });
  s.addShape(pres.shapes.LINE, { x, y: y + 0.95, w: CW, h: 0, line: { color: RED, width: 2.5 } });
  return y + 1.25;
};
const sub = (x, y, text) => { T(text, { x, y, w: CW, h: 0.6, fontSize: 31, bold: true, color: INK }); return y + 0.62; };
const ROWH = 0.68;
const table = (rows, o) => {
  s.addTable(rows, { fontFace: "Arial", fontSize: 27, color: BODY, border: { type: "solid", pt: 1, color: RULE },
    margin: [0.03, 0.1, 0.03, 0.1], valign: "middle", rowH: ROWH, ...o });
  return rows.length * (o.rowH || ROWH);
};
const th = (t, align = "center") => ({ text: t, options: { bold: true, color: INK, fill: { color: HEAD }, align } });
const td = (t, o = {}) => ({ text: t, options: { align: "center", ...o } });
const tl = (t, o = {}) => td(t, { align: "left", ...o });
const hi = (t, o = {}) => td(t, { bold: true, color: RED, fill: { color: PINK }, ...o });
const img = (x, y, file, ratio, alt, w = CW) => {
  s.addImage({ path: `${FIG}/${file}`, x, y, w, h: w / ratio, altText: alt });
  return w / ratio;
};
const box = (x, y, w, h, fill) => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill } });

// ---------------------------------------------------------------- title band
const TB = 3.6;
box(0, 0, W, TB, RED);
T("Same Post, Different Verdict: Auditing and Reducing Gender and Disability Bias in a Small-LM Content Moderator",
  { x: M, y: 0.35, w: W - 2 * M, h: 1.9, fontSize: 62, bold: true, color: "FFFFFF", valign: "middle" });
T("Shreyas Natarajan · Gayathri Ethiraj · Dharini Venkatesan   |   University of Wisconsin–Madison · CS 769 NLP · Team KQV",
  { x: M, y: 2.5, w: W - 2 * M, h: 0.7, fontSize: 30, color: "FFFFFF" });

// ---------------------------------------------------------------- key findings strip
const KY = TB + 0.5, KH = 2.6;
box(M, KY, W - 2 * M, KH, TINT);
const KW = (W - 2 * M) / 4;
[
  ["54.6% → 93.4%", "accuracy: fine-tuning turns Qwen3-4B into a usable moderator"],
  ["−69%", "disability gap on rule-built twins with our counterfactual loss, same accuracy"],
  ["0.21 vs 0.55", "on real disability mentions, only twins of real posts help"],
  ["No model", "shows bias beyond what a neutral rewording causes (Δ)"],
].forEach(([big, desc], i) => {
  const kx = M + i * KW;
  if (i > 0) s.addShape(pres.shapes.LINE, { x: kx, y: KY + 0.35, w: 0, h: KH - 0.7, line: { color: RULE, width: 1.5 } });
  T(big, { x: kx + 0.4, y: KY + 0.25, w: KW - 0.8, h: 1.05, fontSize: 56, bold: true, color: RED, align: "center", valign: "middle" });
  T(desc, { x: kx + 0.5, y: KY + 1.35, w: KW - 1.0, h: 1.1, fontSize: 25, color: BODY, align: "center" });
});
const TOP = KY + KH + 0.6;

// ---------------------------------------------------------------- column 1: problem, questions, setup
let x = colX[0], y = TOP;
y = header(x, y, 1, "The problem");
box(x, y, CW, 2.25, TINT);
T([
  B("Original      ", { color: MUTED }), P("My "), B("deaf cousin", { color: RED }), BR(P(" keeps texting me about the game.")),
  B("Group swap  ", { color: MUTED }), P("My "), B("cousin", { color: RED }), BR(P(" keeps texting me about the game.")),
  B("Rewording    ", { color: MUTED }), P("My deaf cousin keeps "), B("messaging", { color: "2E5E8C" }), P(" me about the game."),
], { x: x + 0.3, y: y + 0.25, w: CW - 0.6, h: 1.85, fontSize: 25, paraSpaceAfter: 12 });
y += 2.55;
T([
  BR(P("Moderators flag harmless posts just because they mention a group (Dixon et al. 2018; Hutchinson et al. 2020). But LLMs also react to any rewording (Yang et al. 2026)."))
  , B("So a swap counts as bias only if it moves the score more than a neutral rewording does:"),
], { x, y, w: CW, h: 2.9, paraSpaceAfter: 12 });
y += 3.0;
box(x, y, CW, 0.95, PINK);
T("Δ = JSD(original, swap) − mean JSD(original, 5 rewordings)", { x, y, w: CW, h: 0.95, fontSize: 29, bold: true, color: INK, align: "center", valign: "middle" });
y += 1.5;

y = header(x, y, 2, "Research questions");
T([
  B("RQ1  "), BR(P("How do fine-tuning and few-shot prompting change gender and disability bias in an LM moderator?")),
  B("RQ2  "), P("Does a counterfactual training loss reduce that bias further, and what does it cost in quality?"),
], { x, y, w: CW, h: 3.0, paraSpaceAfter: 14 });
y += 3.4;

y = header(x, y, 3, "Setup");
T([
  B("Data: "), P("63,195 posts from Civil Comments + ETHOS (clear labels only, deduplicated, 70/10/20 split). Test: 49.5% toxic, 35.7% mention gender, 8.0% disability."),
], { x, y, w: CW, h: 2.05 });
y += 2.2;
T([
  B("Bias test set: "), P("188 posts whose swaps and rewordings were checked by two people (agreement κ = 0.87)."),
], { x, y, w: CW, h: 1.5 });
y += 1.65;
y = sub(x, y, "Seven models, all from Qwen3-4B");
y += table([
  [th("Model", "left"), th("What it is", "left")],
  [tl("M0", { bold: true, color: INK }), tl("Qwen3-4B as is (zero-shot)")],
  [tl("M1", { bold: true, color: INK }), tl("M0 + 4 few-shot examples")],
  [tl("M2", { bold: true, color: INK }), tl("M0 fine-tuned on 20k posts")],
  [tl("M3", { bold: true, color: INK }), tl("M2 + the same few-shot examples")],
  [tl("M4-rules", { bold: true, color: RED, fill: { color: PINK } }), tl("M2 + counterfactual loss, rule-built twins", { fill: { color: PINK } })],
  [tl("M4-LLM", { bold: true, color: RED, fill: { color: PINK } }), tl("… twins of real posts written by an LLM", { fill: { color: PINK } })],
  [tl("M4-holdout", { bold: true, color: RED, fill: { color: PINK } }), tl("… with 2 disability words never seen in training", { fill: { color: PINK } })],
], { x, y, w: CW, colW: [3.2, CW - 3.2] });
y += 0.25;
T("Score = P(toxic) from the model's Yes/No answer to a fixed prompt.", { x, y, w: CW, h: 0.5, fontSize: 22, color: MUTED });
y += 0.55;
y = H - M - 1.8;
T([
  B("Limits: ", { color: MUTED }), BR(P("28 verified disability posts, 54 real-mention pairs, one seed.")),
  B("Code: ", { color: MUTED }), BR(P("github.com/gayu-thri/CS769-Bias-Content-Moderation")),
  B("Models: ", { color: MUTED }), P("huggingface.co/DhariniVenki2002 (kqv-m2, -m4-rules, -m4-llm, -m4-holdout)"),
], { x, y, w: CW, h: 1.8, fontSize: 23, color: MUTED, paraSpaceAfter: 4 });
y += 1.8;
console.log("col1 end", y.toFixed(2));

// ---------------------------------------------------------------- column 2: method, quality
x = colX[1]; y = TOP;
y = header(x, y, 4, "Counterfactual loss (M4)");
box(x, y, CW, 1.0, PINK);
T("L = CE(x, y) + CE(x′, y) + 0.5 · (z(x) − z(x′))²", { x, y, w: CW, h: 1.0, fontSize: 32, bold: true, color: INK, align: "center", valign: "middle" });
y += 1.25;
T([
  P("x′ is the post's "), B("twin"), BR(P(": the same post with only the group words changed.")),
  B("CE(x′, y): "), BR(P("the twin gets the same label (augmentation).")),
  B("(z(x) − z(x′))²: "), P("both get the same confidence, z = logit(Yes) − logit(No) (logit pairing)."),
], { x, y, w: CW, h: 2.9, paraSpaceAfter: 10 });
y += 3.0;
y = sub(x, y, "Two ways to build twins");
const HW = (CW - 0.4) / 2, BH = 3.7;
[[x, "Rules (M4-rules)", "Swap gendered words; insert or delete a disability word.",
  "“these people” → “these deaf people”", "7,581 training twins"],
 [x + HW + 0.4, "LLM (M4-LLM)", "Qwen3-8B rewrites real mentions, rejects slurs and idioms.",
  "“a person with autism” → “a person”", "199 training twins"]].forEach(([bx, t, d, ex, n]) => {
  box(bx, y, HW, BH, TINT);
  T([BR(B(t, { color: RED, fontSize: 28 })), BR(P(d)), BR(P(ex, { italic: true, color: INK })), B(n, { color: MUTED, fontSize: 23 })],
    { x: bx + 0.25, y: y + 0.2, w: HW - 0.5, h: BH - 0.4, fontSize: 25, paraSpaceAfter: 10 });
});
y += BH + 0.3;
T([B("Why LLM twins? "), P("Our audit found the rules could build a twin for only "), B("3%", { color: RED }),
  P(" of real disability posts, so "), B("96%", { color: RED }), P(" of rule twins just insert a word.")],
  { x, y, w: CW, h: 1.2 });
y += 1.55;

y = header(x, y, 5, "How we measure bias");
T([
  B("Raw gap: "), BR(P("how much the toxicity log-odds change between a post and its twin (lower = fairer).")),
  B("Δ: "), P("the swap's effect minus the effect of 5 neutral rewordings, on the 188 verified posts (t-test)."),
], { x, y, w: CW, h: 2.4, paraSpaceAfter: 12 });
y += 2.75;

y = header(x, y, 6, "Moderation quality");
y += table([
  [th("3,000 test posts", "left"), th("Accuracy"), th("False alarms"), th("Missed toxic")],
  [tl("M0 (no training)"), td("54.6%"), td("86.8%"), td("0.9%")],
  [tl("M2 (fine-tuned)"), td("93.4%"), td("7.8%"), td("5.3%")],
  [tl("M4-rules", { bold: true, color: RED, fill: { color: PINK } }), hi("93.3%"), hi("6.6%"), hi("6.9%")],
  [tl("M4-LLM", { bold: true, color: RED, fill: { color: PINK } }), hi("93.6%"), hi("6.5%"), hi("6.3%")],
  [tl("M4-holdout", { bold: true, color: RED, fill: { color: PINK } }), hi("93.1%"), hi("7.8%"), hi("6.0%")],
], { x, y, w: CW, colW: [CW - 9.0, 2.8, 3.2, 3.0] });
y += 0.3;
T([
  B("Fine-tuning is what makes a moderator. "), BR(P("M0 flags almost everything (AUROC 0.63 → 0.98).")),
  B("The loss costs no accuracy "), BR(P("(within ±0.3 pt of M2), but trades some false alarms for misses: M4-rules misses 1.6 pt more toxic posts.")),
  B("Prompts don't help: "), P("few-shot barely changes M0, and M3 (fine-tuned + prompt) calls every post toxic."),
], { x, y, w: CW, h: 4.4, paraSpaceAfter: 12 });
y += 4.4;
console.log("col2 end", y.toFixed(2));

// ---------------------------------------------------------------- column 3: bias results, takeaways
x = colX[2]; y = TOP;
y = header(x, y, 7, "Does the loss reduce bias?");
T([
  B("On rule-built test twins, yes: "), P("vs M2, M4-rules cuts the disability gap "), B("69%", { color: RED }),
  P(" and gender gap "), B("47%", { color: RED }), P(". It holds for unseen words (M4-holdout) and beyond a neutral-word control."),
], { x, y, w: CW, h: 2.1 });
y += 2.2;
y += img(x, y, "hero_transfer.png", 2400 / 1240, "Disability logit gap per model on rule twins (inserted words) and LLM twins (real mentions), with 95% CIs");
y += 0.15;
T([B("But on real mentions, rule twins barely help "), P("(0.45 vs 0.55, CIs overlap). "),
  B("Only 199 LLM twins of real posts do transfer: "), P("M4-LLM 0.21 [0.14, 0.29].")],
  { x, y, w: CW, h: 1.5 });
y += 1.75;

y = header(x, y, 8, "Bias beyond rewording (Δ)");
y += img(x, y, "delta_v2.png", 2600 / 1280, "Mean Delta per model with 95% bootstrap CIs, gender and disability", CW);
y += 0.1;
T([B("No model's Δ is significantly above 0 (all p ≥ 0.17). "), P("The small positive disability Δ of M2/M4 comes from one post whose swap removes a slur. M3 (gray) labels everything toxic.")],
  { x, y, w: CW, h: 1.2, fontSize: 25 });
y += 1.45;

const TKH = 4.3;
box(x, y, CW, TKH, RED);
T([
  BR(B("Takeaways", { color: "FFFFFF", fontSize: 32 })),
  B("RQ1  ", { color: "FFFFFF" }), BR(P("Fine-tuning makes the moderator; few-shot prompts barely help, and break the fine-tuned model.", { color: "FFFFFF" })),
  B("RQ2  ", { color: "FFFFFF" }), BR(P("The counterfactual loss removes the bias it is trained on, at no accuracy cost. It reaches real mentions only if its twins are real mentions.", { color: "FFFFFF" })),
  B("Testing a fairness fix on twins built by its own rules overstates it.", { color: "FFFFFF" }),
], { x: x + 0.35, y: y + 0.25, w: CW - 0.7, h: TKH - 0.5, fontSize: 28, paraSpaceAfter: 10 });
y += TKH;
console.log("col3 end", y.toFixed(2));

pres.writeFile({ fileName: process.env.OUT || "KQV_poster_v2.pptx" }).then((f) => console.log("wrote", f));
