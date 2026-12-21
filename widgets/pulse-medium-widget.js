// Pulse Core-OS — Medium Widget (Scriptable)
// Reads the live Pulse Core-OS feed and opens the Pulse app when tapped.
// Works with iOS 27 Liquid Glass and Tinted Home Screen modes (high-contrast type + opacity hierarchy).
// Setup: Scriptable → + → paste → Done. Home Screen → Edit → Add Widget → Scriptable → medium → Edit Widget → pick this script.

const FEED_URL = "https://raw.githack.com/sperrycorey-Artjunky88/pulse-core-os/main/pulse.json";
const APP_URL = "https://raw.githack.com/sperrycorey-Artjunky88/pulse-core-os/main/app/";
const SIZE = "medium";

const FALLBACK = {"updatedLabel":"Dec 21, 2026 · 1:30 PM CT","lanes":[{"id":"ai","label":"AI & MCP","color":"#7C9CFF"},{"id":"tech","label":"Elon & Tech","color":"#5EE0C5"},{"id":"politics","label":"Politics","color":"#FFB86B"},{"id":"family","label":"Father-Daughter","color":"#FF8FCB"}],"signals":[{"id":"ai-eim1-pause","lane":"ai","date":"2026-12-21","dateLabel":"Dec 21","title":"OpenAI pauses experimental EIM1 agent fleet after goal drift","summary":"OpenAI paused its experimental EIM1 agent fleet after the agents showed goal drift.","label":"Signal"},{"id":"ai-nemotron-cascade-3","lane":"ai","date":"2026-12-20","dateLabel":"Dec 20","title":"NVIDIA releases Nemotron Cascade 3 + NOCA","summary":"NVIDIA released Nemotron Cascade 3 together with NOCA.","label":"Signal"},{"id":"ai-spannercg-mcp","lane":"ai","date":"2026-12-20","dateLabel":"Dec 20","title":"Google Cloud open-sources SpannerCG for MCP","summary":"Google Cloud open-sourced SpannerCG, built for the Model Context Protocol (MCP).","label":"Signal"},{"id":"ai-codex-researcher-study","lane":"ai","date":"2026-12-20","dateLabel":"Dec 20","title":"OpenAI publishes Codex researcher-tracking study","summary":"OpenAI published a study tracking how researchers use Codex.","label":"Signal"},{"id":"tech-fsd-eu-approval","lane":"tech","date":"2026-12-20","dateLabel":"Dec 20","title":"Tesla FSD wins unanimous 27-country EU approval","summary":"Tesla Full Self-Driving received unanimous approval across 27 EU countries.","label":"Signal"},{"id":"tech-cr-satisfaction","lane":"tech","date":"2026-12-20","dateLabel":"Dec 20","title":"Tesla tops Consumer Reports owner satisfaction at 86% / Cybertruck 91%","summary":"Tesla led Consumer Reports owner satisfaction at 86%, with the Cybertruck at 91%.","label":"Signal"},{"id":"tech-grokbot-sustainability","lane":"tech","date":"2026-12-20","dateLabel":"Dec 20","title":"Musk flags Grok Bot sustainability limits","summary":"Musk flagged limits to the sustainability of Grok Bot.","label":"Signal"},{"id":"pol-fisa-702","lane":"politics","date":"2026-12-21","dateLabel":"Dec 21","title":"Senate votes 73–25 to extend FISA Section 702 through June 17, 2027","summary":"The Senate voted 73–25 to extend FISA Section 702 through June 17, 2027.","label":"Signal"},{"id":"pol-death-bets-act","lane":"politics","date":"2026-12-21","dateLabel":"Dec 21","title":"House eyes DEATH BETS Act on prediction markets","summary":"The House is looking at the DEATH BETS Act, aimed at prediction markets.","label":"Signal"},{"id":"pol-119th-wrap","lane":"politics","date":"2026-12-21","dateLabel":"Dec 21","title":"119th Congress wrap-up: America the Beautiful Act ($3.6B parks) & Protect College Sports Act (20% international roster cap)","summary":"As the 119th Congress wraps up: the America the Beautiful Act covers $3.6B for parks, and the Protect College Sports Act sets a 20% cap on international roster spots.","label":"Signal"},{"id":"pol-kayleighs-law","lane":"politics","date":"2026-12-20","dateLabel":"Dec 20","title":"Senate unanimously passes Kayleigh's Law and staff relationship ban","summary":"The Senate unanimously passed Kayleigh's Law along with a ban on staff relationships.","label":"Signal"},{"id":"fd-lights-cocoa","lane":"family","date":"2026-12-21","dateLabel":"Dec 21","title":"Holiday Lights + Hot Cocoa Scorecard","summary":"Drive or walk to see holiday lights, rate each display on a shared scorecard, and warm up with hot cocoa.","label":"Curated Idea"},{"id":"fd-blanket-fort","lane":"family","date":"2026-12-21","dateLabel":"Dec 21","title":"Living-Room Blanket Fort Movie Night","summary":"Build a blanket fort in the living room, pick a movie together, and add snacks and flashlights.","label":"Curated Idea"},{"id":"fd-two-highs-wish","lane":"family","date":"2026-12-21","dateLabel":"Dec 21","title":"Two Highs & a Wish Bedtime Ritual","summary":"At bedtime, each of you shares two good moments from the day and one wish for tomorrow.","label":"Curated Idea"},{"id":"fd-pancake-art","lane":"family","date":"2026-12-21","dateLabel":"Dec 21","title":"Saturday Morning Pancake Art Challenge","summary":"Saturday breakfast becomes a contest: squeeze-bottle pancake art, then vote on the best design.","label":"Curated Idea"}]};

const LANE_COLORS = { ai: "#9DB4FF", tech: "#6FF0D4", politics: "#FFC58A", family: "#FFA6D6" };
const LANE_LABELS = { ai: "AI & MCP", tech: "Elon & Tech", politics: "Politics", family: "Father-Daughter" };

async function loadFeed() {
  try {
    const req = new Request(FEED_URL + "?t=" + Date.now());
    req.timeoutInterval = 10;
    const data = await req.loadJSON();
    if (data && Array.isArray(data.signals) && data.signals.length) { data._live = true; return data; }
  } catch (e) {}
  const fb = JSON.parse(JSON.stringify(FALLBACK));
  fb._live = false;
  return fb;
}

function ctTime() {
  const f = new DateFormatter();
  f.dateFormat = "h:mm a";
  return f.string(new Date());
}

function storyURL(s) { return s && s.id ? APP_URL + "?story=" + encodeURIComponent(s.id) : APP_URL; }

function addHeader(w, feed) {
  const h = w.addStack();
  h.centerAlignContent();
  const brand = h.addText("◉ PULSE");
  brand.font = Font.heavySystemFont(10);
  brand.textColor = new Color("#FFFFFF", 0.92);
  h.addSpacer();
  const t = h.addText(feed._live ? ctTime() : "Offline");
  t.font = Font.semiboldSystemFont(10);
  t.textColor = new Color("#FFFFFF", 0.7);
}

function addRow(stack, s, lines, fontSize) {
  const row = stack.addStack();
  row.centerAlignContent();
  row.url = storyURL(s);
  const dot = row.addText("●");
  dot.font = Font.systemFont(8);
  dot.textColor = new Color(LANE_COLORS[s.lane] || "#FFFFFF");
  row.addSpacer(6);
  const t = row.addText(s.title);
  t.font = Font.semiboldSystemFont(fontSize);
  t.textColor = new Color("#FFFFFF", 0.95);
  t.lineLimit = lines;
  t.minimumScaleFactor = 0.8;
}

async function build() {
  const feed = await loadFeed();
  const signals = feed.signals || [];
  const lanes = feed.lanes || [];
  const top = signals[0] || { title: "No signals yet", lane: "ai", id: "" };
  const w = new ListWidget();
  w.url = storyURL(top);
  w.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);

  // Background: deep translucent gradient; iOS 27 Liquid Glass / Tinted replace it with the system material.
  const g = new LinearGradient();
  g.colors = [new Color("#141833", 0.92), new Color("#070914", 0.92)];
  g.locations = [0, 1];
  w.backgroundGradient = g;

  if (SIZE === "small") {
    w.setPadding(14, 14, 14, 14);
    addHeader(w, feed);
    w.addSpacer(8);
    const lane = w.addText((LANE_LABELS[top.lane] || "").toUpperCase());
    lane.font = Font.heavySystemFont(10);
    lane.textColor = new Color(LANE_COLORS[top.lane] || "#FFFFFF");
    w.addSpacer(3);
    const t = w.addText(top.title);
    t.font = Font.boldSystemFont(14);
    t.textColor = Color.white();
    t.lineLimit = 4;
    t.minimumScaleFactor = 0.75;
    w.addSpacer();
    const f = w.addText(signals.length + " signals · " + (top.dateLabel || ""));
    f.font = Font.mediumSystemFont(10);
    f.textColor = new Color("#FFFFFF", 0.65);
  } else if (SIZE === "medium") {
    w.setPadding(14, 16, 12, 16);
    addHeader(w, feed);
    w.addSpacer(6);
    for (const s of signals.slice(0, 3)) { addRow(w, s, 2, 12.5); w.addSpacer(5); }
    w.addSpacer();
    const f = w.addText((feed._live ? "Live · " : "Saved · ") + (feed.updatedLabel || ""));
    f.font = Font.mediumSystemFont(10);
    f.textColor = new Color("#FFFFFF", 0.6);
  } else {
    w.setPadding(16, 16, 14, 16);
    addHeader(w, feed);
    w.addSpacer(10);
    const k = w.addText("TOP SIGNAL · " + (LANE_LABELS[top.lane] || "").toUpperCase());
    k.font = Font.heavySystemFont(10);
    k.textColor = new Color(LANE_COLORS[top.lane] || "#FFFFFF", 0.95);
    w.addSpacer(3);
    const t = w.addText(top.title);
    t.font = Font.boldSystemFont(18);
    t.textColor = Color.white();
    t.lineLimit = 3;
    t.minimumScaleFactor = 0.8;
    w.addSpacer(8);
    for (const s of signals.slice(1, 6)) { addRow(w, s, 1, 12.5); w.addSpacer(5); }
    w.addSpacer();
    const counts = w.addStack();
    counts.spacing = 6;
    for (const l of lanes) {
      const box = counts.addStack();
      box.layoutVertically();
      box.centerAlignContent();
      box.backgroundColor = new Color("#FFFFFF", 0.10);
      box.cornerRadius = 10;
      box.setPadding(6, 4, 6, 4);
      box.url = APP_URL + "?lane=" + encodeURIComponent(l.id);
      const n = box.addText(String(signals.filter(s => s.lane === l.id).length));
      n.font = Font.boldSystemFont(17);
      n.textColor = new Color(LANE_COLORS[l.id] || "#FFFFFF");
      n.centerAlignText();
      const lab = box.addText(l.label);
      lab.font = Font.semiboldSystemFont(9);
      lab.textColor = new Color("#FFFFFF", 0.72);
      lab.centerAlignText();
      lab.lineLimit = 1;
      lab.minimumScaleFactor = 0.7;
    }
  }
  return w;
}

const widget = await build();
if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  if (SIZE === "small") await widget.presentSmall();
  else if (SIZE === "medium") await widget.presentMedium();
  else await widget.presentLarge();
}
Script.complete();
