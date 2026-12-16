// Kør med: node todo/test-format.mjs
// Sikrer at opgaver.md-formatet stadig læses og skrives korrekt.
import assert from "node:assert/strict";
import { parse, serialize, isoWeek, DEFAULT_TITLE } from "./format.js";

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

const example = `# Vores ugentlige opgaver

## 2026-W51
- [ ] Gør rent i køkkenet
- [x] Købe ind

## 2026-W50
- [x] Vaske tøj
`;

test("læser eksemplet korrekt", () => {
  const p = parse(example);
  assert.equal(p.title, "Vores ugentlige opgaver");
  assert.equal(p.sections.length, 2);
  assert.equal(p.sections[0].week, "2026-W51");
  assert.deepEqual(p.sections[0].items, [
    { text: "Gør rent i køkkenet", done: false, rec: false },
    { text: "Købe ind", done: true, rec: false },
  ]);
});

test("round-trip giver samme indhold (uger sorteret)", () => {
  const p = parse(example);
  const sorted = { ...p, sections: [...p.sections].sort((a, b) => a.week.localeCompare(b.week)) };
  const again = parse(serialize(p));
  assert.deepEqual(again, sorted);
});

test("serialize sorterer uger", () => {
  const out = serialize({
    title: "Titel",
    sections: [
      { week: "2026-W51", items: [] },
      { week: "2026-W50", items: [{ text: "A", done: false }] },
    ],
  });
  assert.ok(out.indexOf("## 2026-W50") < out.indexOf("## 2026-W51"));
});

test("tom fil giver standardtitel og ingen uger", () => {
  const p = parse("");
  assert.equal(p.title, DEFAULT_TITLE);
  assert.deepEqual(p.sections, []);
});

test("CRLF og ekstra tomme linjer", () => {
  const p = parse("# T\r\n\r\n\r\n## 2026-W01\r\n- [X] Hej\r\n\r\n");
  assert.equal(p.title, "T");
  assert.deepEqual(p.sections[0].items, [{ text: "Hej", done: true, rec: false }]);
});

test("ukendte linjer ignoreres", () => {
  const p = parse("# T\nTilfældig tekst\n## 2026-W02\n* punkt\n- [ ] Ja\n");
  assert.deepEqual(p.sections[0].items, [{ text: "Ja", done: false, rec: false }]);
});

test("opgave uden for en uge ignoreres", () => {
  const p = parse("# T\n- [ ] Lost\n## 2026-W03\n- [ ] Found\n");
  assert.deepEqual(p.sections[0].items, [{ text: "Found", done: false, rec: false }]);
});

test("linjeskift i tekst bliver til mellemrum", () => {
  const out = serialize({ title: "T", sections: [{ week: "2026-W04", items: [{ text: "a\nb", done: false }] }] });
  assert.ok(out.includes("- [ ] a b"));
});

test("tom titel bruger standard", () => {
  assert.ok(serialize({ title: "  ", sections: [] }).startsWith("# " + DEFAULT_TITLE));
});

test("isoWeek giver ISO-uge", () => {
  assert.equal(isoWeek(new Date(2026, 11, 16)), "2026-W51");
  assert.equal(isoWeek(new Date(2026, 0, 1)), "2026-W01");
});

test("(fast) læses og skrives som rec", () => {
  const p = parse("# T\n## 2026-W10\n- [ ] (fast) Gør rent\n- [ ] Kun denne\n");
  assert.deepEqual(p.sections[0].items, [
    { text: "Gør rent", done: false, rec: true },
    { text: "Kun denne", done: false, rec: false },
  ]);
  const out = serialize(p);
  assert.ok(out.includes("- [ ] (fast) Gør rent"));
  assert.ok(out.includes("- [ ] Kun denne\n") || out.endsWith("- [ ] Kun denne\n"));
});

test("indkøbslisten læses og skrives", () => {
  const p = parse("# T\n## 2026-W10\n- [x] Gør rent\n\n## Indkøb\n- [ ] Mælk\n- [x] Æg\n");
  assert.deepEqual(p.shop, [
    { text: "Mælk", done: false },
    { text: "Æg", done: true },
  ]);
  assert.deepEqual(p.sections[0].items, [{ text: "Gør rent", done: true, rec: false }]);
  assert.deepEqual(parse(serialize(p)), p);
});

test("opgaver under Indkøb hører ikke til sidste uge", () => {
  const p = parse("## 2026-W10\n- [ ] A\n## Indkøb\n- [ ] B\n");
  assert.equal(p.sections[0].items.length, 1);
  assert.equal(p.shop.length, 1);
});

test("tom indkøbsliste skrives ikke", () => {
  assert.ok(!serialize({ title: "T", sections: [], shop: [] }).includes("## " + "Indkøb"));
});

test("skjult husholdnings-blok bevares ved gem", () => {
  const block = '<!-- husholdning-data\n{"names":["A","B"]}\n-->';
  const p = parse("# T\n## 2026-W10\n- [ ] Gør rent\n\n" + block + "\n");
  assert.equal(p.extra, block);
  const out = serialize(p);
  assert.ok(out.includes(block));
  assert.equal(parse(out).extra, block);
  assert.deepEqual(parse(out).sections[0].items, [{ text: "Gør rent", done: false, rec: false }]);
});

let failed = 0;
for (const [name, fn] of tests) {
  try { fn(); console.log("PASS  " + name); }
  catch (e) { failed++; console.log("FAIL  " + name + "\n      " + e.message.split("\n")[0]); }
}
console.log(failed ? `\n${failed} fejlede` : `\nAlle ${tests.length} tests bestået`);
process.exitCode = failed ? 1 : 0;
