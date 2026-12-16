// Formatet for opgaver.md. Må kun ændres med tests, der bekræfter, at
// eksisterende filer stadig læses korrekt (se todo/test-format.mjs).
//
// Eksempel:
//   # Vores ugentlige opgaver
//
//   ## 2026-W51
//   - [ ] Gør rent i køkkenet
//   - [x] Købe ind

export const DEFAULT_TITLE = "Vores ugentlige opgaver";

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
  const lines = String(text || "").replace(/\r/g, "").split("\n");
  let title = null;
  const sections = [];
  let cur = null;
  for (const line of lines) {
    if (title === null && cur === null) {
      const t = line.match(/^#\s+(.*)$/);
      if (t) { title = t[1].trim(); continue; }
    }
    const h = line.match(/^##\s+(\d{4}-W\d{2})\s*$/);
    if (h) { cur = { week: h[1], items: [] }; sections.push(cur); continue; }
    const m = line.match(/^- \[( |x|X)\] (.*)$/);
    if (m && cur) {
      const text = m[2].trim();
      if (text) cur.items.push({ text, done: m[1] !== " " });
    }
  }
  return { title: title || DEFAULT_TITLE, sections };
}

// Skriver filen. Uger sorteres, og afkrydsning skrives som [x] eller [ ].
export function serialize({ title, sections }) {
  const out = ["# " + (String(title || "").trim() || DEFAULT_TITLE), ""];
  for (const s of [...sections].sort((a, b) => a.week.localeCompare(b.week))) {
    out.push("## " + s.week);
    for (const it of s.items) {
      out.push("- [" + (it.done ? "x" : " ") + "] " + String(it.text).replace(/\s*\n\s*/g, " ").trim());
    }
    out.push("");
  }
  return out.join("\n");
}
