// Formatet for opgaver.md. Må kun ændres med tests, der bekræfter, at
// eksisterende filer stadig læses korrekt (se todo/test-format.mjs).
//
// Eksempel:
//   # HSSG-HUB
//
//   ## 2026-W51
//   - [ ] (fast) Gør rent i køkkenet
//   - [x] Købe ind
//
//   ## Indkøb
//   - [ ] Mælk
//
// "(fast)" betyder, at opgaven gælder hver uge fra den uge, den blev oprettet.
// "## Indkøb" er listen over ting, vi mangler at købe ind.

export const DEFAULT_TITLE = "HSSG-HUB";
export const SHOP_HEADING = "Indkøb";

export function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const w = Math.ceil(((t - y0) / 86400000 + 1) / 7);
  return t.getUTCFullYear() + "-W" + String(w).padStart(2, "0");
}

// Læser teksten. Ukendte linjer ignoreres, så små manuelle ændringer i filen
// ikke vælter siden.
export function parse(text) {
  const raw = String(text || "");
  const hidden = raw.match(/<!-- husholdning-data\n[\s\S]*?\n-->/);
  const extra = hidden ? hidden[0] : "";
  const lines = raw.replace(/\r/g, "").split("\n");
  let title = null;
  const sections = [];
  const shop = [];
  let cur = null;      // den aktuelle ugesektion
  let inShop = false;  // står vi i indkøbslisten?
  for (const line of lines) {
    if (title === null && cur === null && !inShop) {
      const t = line.match(/^#\s+(.*)$/);
      if (t) { title = t[1].trim(); continue; }
    }
    const w = line.match(/^##\s+(\d{4}-W\d{2})\s*$/);
    if (w) { cur = { week: w[1], items: [] }; sections.push(cur); inShop = false; continue; }
    const h = line.match(/^##\s+(.*?)\s*$/);
    if (h) { cur = null; inShop = h[1] === SHOP_HEADING; continue; }
    const m = line.match(/^- \[( |x|X)\] (.*)$/);
    if (!m) continue;
    const text = m[2].trim();
    if (!text) continue;
    const done = m[1] !== " ";
    if (inShop) {
      shop.push({ text, done });
    } else if (cur) {
      const f = text.match(/^\(fast\)\s+(.*)$/);
      cur.items.push({ text: f ? f[1] : text, done, rec: !!f });
    }
  }
  return { title: title || DEFAULT_TITLE, sections, shop, extra };
}

function line(it, prefix = "") {
  return "- [" + (it.done ? "x" : " ") + "] " + prefix + String(it.text).replace(/\s*\n\s*/g, " ").trim();
}

// Skriver filen. Uger sorteres, og indkøbslisten står sidst.
export function serialize({ title, sections, shop = [], extra = "" }) {
  const out = ["# " + (String(title || "").trim() || DEFAULT_TITLE), ""];
  for (const s of [...sections].sort((a, b) => a.week.localeCompare(b.week))) {
    out.push("## " + s.week);
    for (const it of s.items) out.push(line(it, it.rec ? "(fast) " : ""));
    out.push("");
  }
  if (shop.length) {
    out.push("## " + SHOP_HEADING);
    for (const it of shop) out.push(line(it));
    out.push("");
  }
  if (extra) out.push(extra, "");
  return out.join("\n");
}
