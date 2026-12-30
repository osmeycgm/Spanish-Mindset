import React, { useState, useMemo } from "react";

/* =====================================================================
   SPANISH FOR ENGLISH SPEAKERS — UNIT 4: "¿Qué llevas puesto?"
   Modeled on Interchange Intro, Unit 4: clothing and colors · weather
   and seasons · finding the owners of objects · possessives ·
   the present continuous · and / but / so · adjective placement.
   Self-contained: React only. Audio = browser Spanish voice.
   ===================================================================== */

/* ------------------------- helpers ------------------------- */

function speak(text, queue = false) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    if (!queue) synth.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[¿¡_]/g, ""));
    const voices = synth.getVoices();
    const v =
      voices.find((x) => /es[-_](MX|US|419|CL|AR|CO)/i.test(x.lang)) ||
      voices.find((x) => /^es/i.test(x.lang));
    if (v) u.voice = v;
    u.lang = v ? v.lang : "es-MX";
    u.rate = 0.85;
    synth.speak(u);
  } catch (e) {
    /* no audio available */
  }
}

const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
const shuffle = (arr, seed) =>
  [...arr].sort((a, b) => hash(a + seed) - hash(b + seed) || String(a).localeCompare(String(b)));
const loose = (s) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const strict = (s) => s.trim().toLowerCase();
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/* ------------------------- data ------------------------- */

// a = definite article; p = plural noun (null = always plural)
const CLOTHES = [
  { e: "👕", a: "la", n: "camiseta", p: "camisetas", en: "T-shirt", cat: "Arriba", note: "Chile: polera · México: playera · Argentina: remera" },
  { e: "👔", a: "la", n: "camisa", p: "camisas", en: "shirt", cat: "Arriba" },
  { e: "👚", a: "la", n: "blusa", p: "blusas", en: "blouse", cat: "Arriba" },
  { e: "🧶", a: "el", n: "suéter", p: "suéteres", en: "sweater", cat: "Arriba" },
  { e: "🧥", a: "la", n: "chaqueta", p: "chaquetas", en: "jacket", cat: "Arriba", note: "México: chamarra · Argentina: campera" },
  { e: "🧥", a: "el", n: "abrigo", p: "abrigos", en: "coat", cat: "Arriba" },
  { e: "☔", a: "el", n: "impermeable", p: "impermeables", en: "raincoat", cat: "Arriba" },
  { e: "🤵", a: "el", n: "traje", p: "trajes", en: "suit", cat: "Arriba" },
  { e: "👗", a: "el", n: "vestido", p: "vestidos", en: "dress", cat: "Arriba" },
  { e: "👖", a: "los", n: "pantalones", p: null, en: "pants", cat: "Abajo", note: "always plural" },
  { e: "👖", a: "los", n: "jeans", p: null, en: "jeans", cat: "Abajo", note: "Spain: vaqueros" },
  { e: "🩳", a: "los", n: "pantalones cortos", p: null, en: "shorts", cat: "Abajo", note: "also: shorts" },
  { e: "SKIRT", a: "la", n: "falda", p: "faldas", en: "skirt", cat: "Abajo" },
  { e: "🧦", a: "los", n: "calcetines", p: null, en: "socks", cat: "Pies", note: "always plural" },
  { e: "👞", a: "los", n: "zapatos", p: null, en: "shoes", cat: "Pies" },
  { e: "👟", a: "las", n: "zapatillas", p: null, en: "sneakers", cat: "Pies", note: "México: tenis" },
  { e: "🥾", a: "las", n: "botas", p: null, en: "boots", cat: "Pies" },
  { e: "👠", a: "los", n: "tacones", p: null, en: "high heels", cat: "Pies", note: "zapatos de tacón" },
  { e: "🧢", a: "la", n: "gorra", p: "gorras", en: "cap", cat: "Accesorios" },
  { e: "👒", a: "el", n: "sombrero", p: "sombreros", en: "hat", cat: "Accesorios" },
  { e: "🧣", a: "la", n: "bufanda", p: "bufandas", en: "scarf", cat: "Accesorios" },
  { e: "🧤", a: "los", n: "guantes", p: null, en: "gloves", cat: "Accesorios" },
  { e: "🕶️", a: "los", n: "lentes de sol", p: null, en: "sunglasses", cat: "Accesorios", note: "Spain: gafas de sol" },
  { e: "🩱", a: "el", n: "traje de baño", p: "trajes de baño", en: "swimsuit", cat: "Accesorios" },
];
const byN = (n) => CLOTHES.find((c) => c.n === n);
const gOf = (c) => (c.a === "el" || c.a === "los" ? "m" : "f");

const COLORS = [
  { m: "rojo", f: "roja", ms: "rojos", fs: "rojas", hex: "#D62828", en: "red" },
  { m: "azul", f: "azul", ms: "azules", fs: "azules", hex: "#1D4ED8", en: "blue" },
  { m: "verde", f: "verde", ms: "verdes", fs: "verdes", hex: "#2E9D4B", en: "green" },
  { m: "amarillo", f: "amarilla", ms: "amarillos", fs: "amarillas", hex: "#F4C20D", en: "yellow" },
  { m: "naranja", f: "naranja", ms: "naranjas", fs: "naranjas", hex: "#F77F00", en: "orange" },
  { m: "morado", f: "morada", ms: "morados", fs: "moradas", hex: "#7B2CBF", en: "purple" },
  { m: "rosado", f: "rosada", ms: "rosados", fs: "rosadas", hex: "#F472B6", en: "pink" },
  { m: "negro", f: "negra", ms: "negros", fs: "negras", hex: "#111827", en: "black" },
  { m: "blanco", f: "blanca", ms: "blancos", fs: "blancas", hex: "#FFFFFF", en: "white" },
  { m: "gris", f: "gris", ms: "grises", fs: "grises", hex: "#6B7280", en: "gray" },
  { m: "marrón", f: "marrón", ms: "marrones", fs: "marrones", hex: "#8B5A2B", en: "brown" },
  { m: "celeste", f: "celeste", ms: "celestes", fs: "celestes", hex: "#7DD3FC", en: "light blue" },
];

function phrase(c, col, many) {
  const g = gOf(c);
  const pl = !c.p || many;
  const art = pl ? (g === "m" ? "unos" : "unas") : g === "m" ? "un" : "una";
  const noun = pl ? c.p || c.n : c.n;
  const color = pl ? (g === "m" ? col.ms : col.fs) : g === "m" ? col.m : col.f;
  return `${art} ${noun} ${color}`;
}
function listPhrase(names) {
  const parts = names.map((n) => {
    const c = byN(n);
    return c.p ? `${gOf(c) === "m" ? "un" : "una"} ${c.n}` : c.n;
  });
  if (parts.length <= 1) return parts.join("");
  return parts.slice(0, -1).join(", ") + " y " + parts[parts.length - 1];
}

/* ------------------------- styles ------------------------- */

const CSS = `
:root{
  --paper:#F7F5F8; --card:#FFFFFF; --ink:#2A1030; --soft:#6D5A72; --line:#E8DDEB;
  --acc:#B5179E; --acc-d:#8A1078; --acc-l:#FBE6F7; --sun:#FFC233; --sun-l:#FFF3CC;
  --ok:#12805C; --ok-l:#DDF5EA; --bad:#C62D3A; --bad-l:#FDE6E7; --m:#1D6FD1; --f:#C2185B;
}
*{box-sizing:border-box}body{margin:0}
.app{min-height:100vh;background:var(--paper);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.5}
.wrap{max-width:940px;margin:0 auto;padding:0 18px 130px}
.top{position:sticky;top:0;z-index:20;background:rgba(247,245,248,.95);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.top-in{max-width:940px;margin:0 auto;padding:10px 18px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.brand{font-family:Georgia,serif;font-weight:700;font-size:18px}
.brand span{color:var(--acc)}
.bar{flex:1;min-width:110px;height:8px;background:var(--line);border-radius:99px;overflow:hidden}
.bar i{display:block;height:100%;background:var(--acc);transition:width .35s}
.toggle{border:1.5px solid var(--ink);background:transparent;color:var(--ink);padding:6px 12px;border-radius:99px;font-size:13px;cursor:pointer;font-weight:600}
.toggle.on{background:var(--ink);color:#fff}
h1,h2,h3{font-family:Georgia,"Times New Roman",serif;margin:0}
.pagehead{padding:34px 0 8px}
.pagehead .es{font-size:clamp(34px,7vw,60px);line-height:1.05;letter-spacing:-.02em;font-weight:700}
.pagehead .en{font-size:18px;color:var(--soft);margin-top:6px}
.sec{margin:26px 0}
.sec > h3{font-size:22px;margin-bottom:4px}
.sub{color:var(--soft);font-size:15px;margin:0 0 14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px}
.grid{display:grid;gap:12px}
.g2{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.g3{grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}
.g4{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
.btn{border:0;background:var(--acc);color:#fff;padding:10px 18px;border-radius:10px;font-weight:700;font-size:15px;cursor:pointer}
.btn:hover{background:var(--acc-d)}.btn:disabled{opacity:.4;cursor:default}
.btn.ghost{background:var(--acc-l);color:var(--acc-d)}
.btn.sm{padding:5px 10px;font-size:13px;border-radius:8px}
.spk{border:0;background:var(--acc-l);color:var(--acc-d);width:34px;height:34px;border-radius:50%;cursor:pointer;font-size:15px;flex:none}
.spk:hover{background:var(--acc);color:#fff}
.note{border-left:5px solid var(--sun);background:var(--sun-l);padding:12px 14px;border-radius:0 10px 10px 0;font-size:15px}
.trap{border-left:5px solid var(--bad);background:var(--bad-l);padding:12px 14px;border-radius:0 10px 10px 0;font-size:15px}
.teach{border:2px dashed var(--ink);background:#fff;padding:12px 14px;border-radius:12px;font-size:14px;margin:18px 0}
.chip{display:inline-flex;align-items:center;gap:6px;border:1.5px solid var(--line);background:#fff;color:var(--ink);border-radius:99px;padding:6px 12px;cursor:pointer;font-size:15px;font-family:inherit}
.chip:hover{border-color:var(--acc)}
.chip.sel{background:var(--acc);color:#fff;border-color:var(--acc)}
.chip.ok{background:var(--ok-l);border-color:var(--ok);color:var(--ok)}
.chip.bad{background:var(--bad-l);border-color:var(--bad);color:var(--bad)}
.chip:disabled{cursor:default}
.opts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.fb{margin-top:10px;font-size:14.5px}.fb.ok{color:var(--ok)}.fb.bad{color:var(--bad)}
.row{display:flex;align-items:center;gap:10px}
table{border-collapse:collapse;width:100%}
td,th{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;font-size:15px}
th{font-family:Georgia,serif;font-size:14px;color:var(--soft)}
.bubble{padding:10px 14px;border-radius:14px;max-width:560px;font-size:17px}
.line{display:flex;gap:10px;align-items:flex-start;margin:10px 0}.line.r{flex-direction:row-reverse}
.av{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:22px;flex:none}
.who{font-size:12px;color:var(--soft);margin-bottom:2px}
.en-line{font-size:14px;color:var(--soft);margin-top:4px}
.blur{filter:blur(5px);cursor:pointer;user-select:none}
.flip{perspective:800px;height:170px;cursor:pointer}
.flip-in{position:relative;width:100%;height:100%;transition:transform .45s;transform-style:preserve-3d}
.flip.on .flip-in{transform:rotateY(180deg)}
.face{position:absolute;inset:0;backface-visibility:hidden;border-radius:14px;border:1px solid var(--line);background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:8px;text-align:center}
.face.back{transform:rotateY(180deg);background:var(--acc);color:#fff;border-color:var(--acc);font-size:14px}
.big{font-family:Georgia,serif;font-weight:700;font-size:18px}
.art{display:inline-block;border-radius:6px;padding:0 7px;color:#fff;font-size:15px}
.art.m{background:var(--m)}.art.f{background:var(--f)}
.match{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px}
.match .chip{width:100%;justify-content:center;border-radius:12px;padding:9px 10px;min-height:44px}
.tile{border:1.5px solid var(--line);border-radius:12px;background:#fff;padding:10px;cursor:pointer;text-align:center;font-family:inherit;color:var(--ink);font-size:15px}
.tile:hover{border-color:var(--acc)}
.sw{width:44px;height:44px;border-radius:50%;border:2px solid var(--line);margin:0 auto 6px}
input[type=text]{width:100%;max-width:340px;padding:9px 11px;border:1.5px solid var(--line);border-radius:10px;font-size:16px;font-family:inherit;background:#fff;color:var(--ink)}
input[type=text]:focus{outline:2px solid var(--acc);border-color:var(--acc)}
input.ok{border-color:var(--ok);background:var(--ok-l)}input.bad{border-color:var(--bad);background:var(--bad-l)}
.check{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;background:#fff;cursor:pointer;margin-bottom:8px}
.check.on{background:var(--ok-l);border-color:var(--ok)}
.cb{width:22px;height:22px;border:2px solid var(--ink);border-radius:6px;display:grid;place-items:center;flex:none;font-size:14px}
.check.on .cb{background:var(--ok);border-color:var(--ok);color:#fff}
.nav{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid var(--line);z-index:30}
.nav-in{max-width:940px;margin:0 auto;padding:10px 18px;display:flex;align-items:center;gap:10px}
.dots{flex:1;display:flex;justify-content:center;gap:6px;flex-wrap:wrap}
.dot{width:11px;height:11px;border-radius:50%;border:0;background:var(--line);cursor:pointer;padding:0}
.dot.cur{background:var(--acc);transform:scale(1.35)}.dot.seen{background:var(--ink)}
:focus-visible{outline:3px solid var(--sun);outline-offset:2px}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
@media (max-width:560px){.dots{display:none}.nav-in{justify-content:space-between}}
`;

/* ------------------------- small pieces ------------------------- */

function Speak({ text }) {
  return (
    <button className="spk" onClick={(e) => { e.stopPropagation(); speak(text); }} aria-label={`Listen: ${text}`} title="Listen">🔊</button>
  );
}
function PageHead({ es, en }) {
  return <div className="pagehead"><div className="es">{es}</div><div className="en">{en}</div></div>;
}
function TeacherNote({ show, children }) {
  if (!show) return null;
  return <div className="teach"><b style={{ fontFamily: "Georgia,serif" }}>Teacher's note.</b> {children}</div>;
}
const Art = ({ a }) => <span className={"art " + (a === "la" || a === "las" ? "f" : "m")}>{a}</span>;

function Pic({ e, size = 34 }) {
  if (e === "SKIRT")
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <rect x="11" y="6" width="18" height="5" rx="1" fill="#B5179E" />
        <path d="M11 11 L29 11 L36 34 L4 34 Z" fill="#B5179E" opacity="0.85" />
      </svg>
    );
  return <span style={{ fontSize: size }}>{e}</span>;
}

/* ------------------------- interactive engines ------------------------- */

function Quiz({ items, title }) {
  const [i, setI] = useState(0);
  const [sel, setSel] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const it = items[i];
  const pick = (o) => {
    if (sel !== null) return;
    setSel(o);
    if (o === it.a) setScore((s) => s + 1);
    if (it.say && !it.listen) speak(it.say);
  };
  const next = () => { if (i + 1 < items.length) { setI(i + 1); setSel(null); } else setDone(true); };
  const reset = () => { setI(0); setSel(null); setScore(0); setDone(false); };

  if (done)
    return (
      <div className="card">
        <h3>{title || "Quiz"}: {score} / {items.length}</h3>
        <p className="sub">{score === items.length ? "Perfect. ¡Muy bien!" : score >= items.length - 1 ? "Almost there. ¡Casi!" : "Good effort. Listen to each answer and try again."}</p>
        <button className="btn" onClick={reset}>Try again</button>
      </div>
    );
  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <b>{title || "Quick check"}</b>
        <span className="sub" style={{ margin: 0 }}>{i + 1} of {items.length}</span>
      </div>
      {it.listen && <div style={{ marginTop: 10 }}><button className="btn sm" onClick={() => speak(it.listen)}>🔊 Listen</button></div>}
      <p style={{ fontSize: 19, margin: "12px 0 0" }}>{it.q}</p>
      <div className="opts">
        {it.o.map((o) => (
          <button key={o} className={"chip " + (sel === null ? "" : o === it.a ? "ok" : o === sel ? "bad" : "")} onClick={() => pick(o)}>{o}</button>
        ))}
      </div>
      {sel !== null && (
        <>
          <div className={"fb " + (sel === it.a ? "ok" : "bad")}>
            <b>{sel === it.a ? "Correct. " : "Not quite. "}</b>{it.why}
            {it.listen && <span> Transcript: <i>{it.listen}</i></span>}
          </div>
          <div style={{ marginTop: 12 }}><button className="btn sm" onClick={next}>{i + 1 < items.length ? "Next question" : "See score"}</button></div>
        </>
      )}
    </div>
  );
}

function WordOrder({ sentences, title }) {
  const [k, setK] = useState(0);
  const target = sentences[k];
  const words = useMemo(() => shuffle(target.split(" "), String(k)), [target, k]);
  const [built, setBuilt] = useState([]);
  const [checked, setChecked] = useState(false);
  const answer = built.map((b) => words[b]).join(" ");
  const right = answer === target;
  const next = () => { setK((k + 1) % sentences.length); setBuilt([]); setChecked(false); };
  return (
    <div className="card">
      <b>{title || "Build the sentence"}</b>
      <p className="sub" style={{ margin: "4px 0 10px" }}>Tap the words in the right order. Tap a word in your sentence to remove it.</p>
      <div className="opts" style={{ minHeight: 52, border: "1.5px dashed var(--line)", borderRadius: 12, padding: 8, marginTop: 0 }}>
        {built.map((b, n) => (
          <button key={n} className={"chip " + (checked ? (right ? "ok" : "bad") : "sel")} onClick={() => !checked && setBuilt(built.filter((_, x) => x !== n))}>{words[b]}</button>
        ))}
      </div>
      <div className="opts">
        {words.map((w, idx) => (
          <button key={idx} className="chip" disabled={built.includes(idx)} style={{ opacity: built.includes(idx) ? 0.3 : 1 }} onClick={() => !checked && setBuilt([...built, idx])}>{w}</button>
        ))}
      </div>
      <div className="row" style={{ marginTop: 12, flexWrap: "wrap" }}>
        <button className="btn sm" disabled={built.length !== words.length || checked} onClick={() => { setChecked(true); if (right) speak(target); }}>Check</button>
        <button className="btn ghost sm" onClick={() => { setBuilt([]); setChecked(false); }}>Clear</button>
        {checked && <button className="btn ghost sm" onClick={next}>Next sentence</button>}
        {checked && <span className={"fb " + (right ? "ok" : "bad")} style={{ margin: 0 }}>{right ? "Correct. ¡Perfecto!" : `Not yet. Answer: ${target}`}</span>}
      </div>
    </div>
  );
}

function Match({ title, pairs, big }) {
  const rights = useMemo(() => shuffle(pairs.map((p) => p[1]), title), [pairs, title]);
  const [sel, setSel] = useState(null);
  const [done, setDone] = useState({});
  const [miss, setMiss] = useState(0);
  const [flash, setFlash] = useState(null);
  const used = Object.values(done);
  const finished = Object.keys(done).length === pairs.length;
  const pickRight = (r) => {
    if (sel === null || used.includes(r)) return;
    if (pairs[sel][1] === r) { setDone({ ...done, [sel]: r }); setSel(null); }
    else { setMiss(miss + 1); setFlash(r); setTimeout(() => setFlash(null), 500); }
  };
  return (
    <div className="card">
      <b>{title}</b>
      <p className="sub" style={{ margin: "4px 0 10px" }}>Tap one on the left, then its partner on the right.</p>
      <div className="match">
        <div className="grid" style={{ gap: 10 }}>
          {pairs.map((p, i) => (
            <button key={p[0]} className={"chip " + (done[i] !== undefined ? "ok" : sel === i ? "sel" : "")} style={big ? { fontSize: 28 } : {}} disabled={done[i] !== undefined} onClick={() => { setSel(i); if (!big) speak(p[0]); }}>{p[0]}</button>
          ))}
        </div>
        <div className="grid" style={{ gap: 10 }}>
          {rights.map((r) => (
            <button key={r} className={"chip " + (used.includes(r) ? "ok" : flash === r ? "bad" : "")} disabled={used.includes(r)} onClick={() => pickRight(r)}>{r}</button>
          ))}
        </div>
      </div>
      {finished && (
        <div className="row" style={{ marginTop: 12 }}>
          <span className={"fb " + (miss === 0 ? "ok" : "")} style={{ margin: 0 }}>{miss === 0 ? "Perfect. ¡Muy bien!" : `Done, with ${miss} mistake${miss > 1 ? "s" : ""}.`}</span>
          <button className="btn ghost sm" onClick={() => { setSel(null); setDone({}); setMiss(0); }}>Try again</button>
        </div>
      )}
    </div>
  );
}

function TypedList({ title, instr, items }) {
  const [ans, setAns] = useState({});
  const [checked, setChecked] = useState(false);
  const res = items.map((it, i) => {
    const v = ans[i] || "";
    return strict(v) === strict(it[1]) ? "ok" : loose(v) === loose(it[1]) ? "accent" : "bad";
  });
  const score = res.filter((r) => r !== "bad").length;
  const all = items.every((_, i) => (ans[i] || "").trim());
  return (
    <div className="card">
      <b>{title}</b>
      <p className="sub" style={{ margin: "4px 0 10px" }}>{instr}</p>
      {items.map((it, i) => (
        <div key={i} className="row" style={{ flexWrap: "wrap", padding: "7px 0", borderBottom: "1px dashed var(--line)" }}>
          <span style={{ minWidth: 150, fontSize: 18 }}>{it[0]} →</span>
          <input type="text" className={checked ? (res[i] === "bad" ? "bad" : "ok") : ""} disabled={checked} value={ans[i] || ""} onChange={(e) => setAns({ ...ans, [i]: e.target.value })} aria-label={`Answer for ${it[0]}`} style={{ maxWidth: 250 }} />
          {checked && res[i] === "ok" && <span style={{ color: "var(--ok)" }}>✓</span>}
          {checked && res[i] === "accent" && <span className="fb" style={{ margin: 0, color: "#9a6b00" }}>Mind the accent → {it[1]}</span>}
          {checked && res[i] === "bad" && <span className="fb bad" style={{ margin: 0 }}>→ {it[1]}</span>}
        </div>
      ))}
      <div className="row" style={{ marginTop: 12 }}>
        {!checked ? (
          <button className="btn" disabled={!all} onClick={() => setChecked(true)}>Check answers</button>
        ) : (
          <>
            <b>{score} / {items.length}</b>
            <button className="btn ghost sm" onClick={() => { setAns({}); setChecked(false); }}>Try again</button>
          </>
        )}
      </div>
    </div>
  );
}

function Dialogue({ title, lines, cast }) {
  const [showEn, setShowEn] = useState(false);
  const [role, setRole] = useState(null);
  const [revealed, setRevealed] = useState({});
  const speakers = [...new Set(lines.map((l) => l.s))];
  const colors = ["#FBE6F7", "#FFF3CC", "#E5ECFB"];
  const playAll = () => { speak("", false); lines.forEach((l) => speak(l.es, true)); };
  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <h3 style={{ fontSize: 20 }}>{title}</h3>
        <div className="row" style={{ flexWrap: "wrap" }}>
          <button className="btn sm" onClick={playAll}>▶ Play all</button>
          <button className="btn ghost sm" onClick={() => setShowEn(!showEn)}>{showEn ? "Hide English" : "Show English"}</button>
        </div>
      </div>
      <div className="opts" style={{ marginBottom: 6, alignItems: "center" }}>
        <span className="sub" style={{ margin: 0 }}>Role-play: hide the lines of</span>
        {speakers.map((s) => (
          <button key={s} className={"chip " + (role === s ? "sel" : "")} onClick={() => { setRole(role === s ? null : s); setRevealed({}); }}>{s}</button>
        ))}
      </div>
      {lines.map((l, i) => {
        const idx = speakers.indexOf(l.s);
        const hidden = role === l.s && !revealed[i];
        return (
          <div key={i} className={"line " + (idx % 2 ? "r" : "")}>
            <div className="av" style={{ background: colors[idx % 3] }}>{cast[l.s] || "🙂"}</div>
            <div>
              <div className="who" style={{ textAlign: idx % 2 ? "right" : "left" }}>{l.s}</div>
              <div className="row" style={{ flexDirection: idx % 2 ? "row-reverse" : "row" }}>
                <div className="bubble" style={{ background: colors[idx % 3] }} onClick={() => hidden && setRevealed({ ...revealed, [i]: true })}>
                  <span className={hidden ? "blur" : ""}>{l.es}</span>
                </div>
                <Speak text={l.es} />
              </div>
              {showEn && <div className="en-line" style={{ textAlign: idx % 2 ? "right" : "left" }}>{l.en}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function FlipCard({ v, known, onKnown }) {
  const [on, setOn] = useState(false);
  return (
    <div className={"flip " + (on ? "on" : "")} onClick={() => setOn(!on)} role="button" tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOn(!on)}>
      <div className="flip-in">
        <div className="face" style={known ? { borderColor: "var(--ok)", background: "var(--ok-l)" } : {}}>
          <Pic e={v.e} size={34} />
          <div className="big"><Art a={v.a} /> {v.n}</div>
          <Speak text={`${v.a} ${v.n}`} />
        </div>
        <div className="face back">
          <div style={{ fontSize: 18, fontWeight: 700 }}>{v.en}</div>
          <div>{v.p ? `plural: ${v.p}` : "always plural"}</div>
          {v.note && v.p && <div style={{ fontSize: 12.5, opacity: 0.95 }}>{v.note}</div>}
          {v.note && !v.p && v.note !== "always plural" && <div style={{ fontSize: 12.5, opacity: 0.95 }}>{v.note}</div>}
          <button className="btn sm" style={{ background: known ? "var(--ok)" : "#fff", color: known ? "#fff" : "var(--acc-d)" }} onClick={(e) => { e.stopPropagation(); onKnown(); }}>
            {known ? "✓ I know it" : "Mark as known"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------- outfit builder ------------------------- */

function OutfitBuilder() {
  const pool = ["camiseta", "camisa", "blusa", "falda", "pantalones", "jeans", "chaqueta", "abrigo", "zapatos", "botas", "zapatillas", "guantes", "bufanda", "gorra"];
  const [item, setItem] = useState("falda");
  const [ci, setCi] = useState(0);
  const [many, setMany] = useState(false);
  const c = byN(item);
  const col = COLORS[ci];
  const pl = !c.p || many;
  const ph = phrase(c, col, many);
  const sentence = pl ? `Son ${ph.replace(/^unos |^unas /, "")}.` : `Es ${ph}.`;
  return (
    <div className="card">
      <b>Outfit builder</b>
      <p className="sub" style={{ margin: "4px 0 10px" }}>Pick a piece of clothing and a color. Watch the color word change.</p>
      <div className="opts" style={{ marginTop: 0 }}>
        {pool.map((n) => <button key={n} className={"chip " + (item === n ? "sel" : "")} onClick={() => setItem(n)}><Pic e={byN(n).e} size={20} /> {n}</button>)}
      </div>
      <div className="opts">
        {COLORS.map((x, i) => (
          <button key={x.m} className={"chip " + (ci === i ? "sel" : "")} onClick={() => setCi(i)}>
            <span style={{ width: 16, height: 16, borderRadius: "50%", background: x.hex, border: "1px solid #bbb", display: "inline-block" }} /> {x.m}
          </button>
        ))}
      </div>
      <div className="opts">
        <button className={"chip " + (!many ? "sel" : "")} onClick={() => setMany(false)} disabled={!c.p}>One</button>
        <button className={"chip " + (many || !c.p ? "sel" : "")} onClick={() => setMany(true)}>Several</button>
      </div>
      <div className="card" style={{ background: "var(--acc-l)", border: 0, marginTop: 12 }}>
        <div className="row" style={{ flexWrap: "wrap" }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: col.hex, border: "2px solid var(--line)", display: "grid", placeItems: "center" }}><Pic e={c.e} size={30} /></div>
          <span style={{ fontFamily: "Georgia,serif", fontSize: 30, fontWeight: 700 }}>{ph}</span>
          <Speak text={ph} />
        </div>
        <div style={{ marginTop: 6, fontSize: 18 }}>{sentence} <Speak text={sentence} /></div>
      </div>
    </div>
  );
}

/* ------------------------- seasons ------------------------- */

function SeasonExplorer() {
  const [south, setSouth] = useState(true);
  const [mi, setMi] = useState(0);
  const months = [["diciembre", "December"], ["marzo", "March"], ["junio", "June"], ["septiembre", "September"]];
  const N = ["invierno", "primavera", "verano", "otoño"];
  const S = ["verano", "otoño", "invierno", "primavera"];
  const season = (south ? S : N)[mi];
  const icon = { invierno: "❄️", verano: "☀️", otoño: "🍂", primavera: "🌸" }[season];
  const wx = { invierno: "Hace frío.", verano: "Hace calor.", otoño: "Hace fresco.", primavera: "Hace fresco." }[season];
  const place = south ? "Chile" : "Estados Unidos";
  const sentence = `En ${place}, en ${months[mi][0]} es ${season}. ${wx}`;
  return (
    <div className="card">
      <b>Seasons around the world</b>
      <p className="sub" style={{ margin: "4px 0 10px" }}>The seasons are opposite in the two hemispheres. Pick a country and a month.</p>
      <div className="opts" style={{ marginTop: 0 }}>
        <button className={"chip " + (south ? "sel" : "")} onClick={() => setSouth(true)}>Chile (south)</button>
        <button className={"chip " + (!south ? "sel" : "")} onClick={() => setSouth(false)}>Estados Unidos (north)</button>
      </div>
      <div className="opts">
        {months.map(([es, en], i) => <button key={es} className={"chip " + (mi === i ? "sel" : "")} onClick={() => setMi(i)}>{es} <span style={{ color: "inherit", opacity: 0.7, fontSize: 13 }}>{en}</span></button>)}
      </div>
      <div className="card" style={{ background: "var(--acc-l)", border: 0, marginTop: 12 }}>
        <div className="row" style={{ flexWrap: "wrap" }}>
          <span style={{ fontSize: 48 }}>{icon}</span>
          <span style={{ fontFamily: "Georgia,serif", fontSize: 26, fontWeight: 700 }}>{sentence}</span>
          <Speak text={sentence} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------- dress for the weather ------------------------- */

function DressUp() {
  const scenarios = [
    { e: "❄️", w: "Nieva y hace mucho frío.", need: ["abrigo", "bufanda", "guantes", "botas"], bad: ["traje de baño", "pantalones cortos", "lentes de sol"] },
    { e: "☀️", w: "Hace mucho calor y hace sol.", need: ["pantalones cortos", "camiseta", "lentes de sol"], bad: ["abrigo", "bufanda", "guantes"] },
    { e: "🌧️", w: "Está lloviendo.", need: ["impermeable", "botas"], bad: ["lentes de sol", "traje de baño"] },
  ];
  const pool = ["abrigo", "bufanda", "guantes", "botas", "traje de baño", "pantalones cortos", "lentes de sol", "gorra", "impermeable", "camiseta", "chaqueta", "zapatillas"];
  const [k, setK] = useState(0);
  const [pick, setPick] = useState([]);
  const [checked, setChecked] = useState(false);
  const sc = scenarios[k];
  const missing = sc.need.filter((n) => !pick.includes(n));
  const wrong = pick.filter((n) => sc.bad.includes(n));
  const ok = missing.length === 0 && wrong.length === 0;
  const toggle = (n) => { if (checked) return; setPick(pick.includes(n) ? pick.filter((x) => x !== n) : [...pick, n]); };
  const sentence = pick.length ? `Llevo ${listPhrase(pick)}.` : "";
  const reset = () => { setPick([]); setChecked(false); };
  return (
    <div className="card">
      <b>Dress for the weather</b>
      <p className="sub" style={{ margin: "4px 0 10px" }}>Read the weather, choose what to wear, then check.</p>
      <div className="row" style={{ flexWrap: "wrap" }}>
        <span style={{ fontSize: 40 }}>{sc.e}</span>
        <span style={{ fontFamily: "Georgia,serif", fontSize: 24, fontWeight: 700 }}>{sc.w}</span>
        <Speak text={sc.w} />
      </div>
      <div className="opts">
        {pool.map((n) => (
          <button key={n} className={"chip " + (checked ? (sc.need.includes(n) && pick.includes(n) ? "ok" : sc.bad.includes(n) && pick.includes(n) ? "bad" : pick.includes(n) ? "sel" : "") : pick.includes(n) ? "sel" : "")} onClick={() => toggle(n)}>
            <Pic e={byN(n).e} size={20} /> {n}
          </button>
        ))}
      </div>
      {sentence && <div style={{ marginTop: 10, fontSize: 18 }}>{sentence} <Speak text={sentence} /></div>}
      <div className="row" style={{ marginTop: 12, flexWrap: "wrap" }}>
        {!checked && <button className="btn sm" disabled={pick.length === 0} onClick={() => setChecked(true)}>Check</button>}
        {checked && <button className="btn ghost sm" onClick={() => { reset(); setK((k + 1) % scenarios.length); }}>Next weather</button>}
        {checked && <button className="btn ghost sm" onClick={reset}>Try again</button>}
        {checked && (
          <span className={"fb " + (ok ? "ok" : "bad")} style={{ margin: 0 }}>
            {ok ? "¡Muy bien! That's a good outfit." : `${missing.length ? "Missing: " + missing.join(", ") + ". " : ""}${wrong.length ? "Not good for this weather: " + wrong.join(", ") + "." : ""}`}
          </span>
        )}
      </div>
    </div>
  );
}

/* ------------------------- pages ------------------------- */

function Cover({ P, set, teacher }) {
  const goals = [
    ["👕", "Name clothes and colors", "una camisa azul · unos zapatos negros"],
    ["🌦️", "Talk about weather and seasons", "Hace frío. Está nevando."],
    ["🧺", "Say whose things are", "¿De quién es? · Es mío."],
    ["👀", "Say what people are wearing", "Lleva un abrigo y botas."],
    ["🔗", "Join ideas", "y · pero · así que"],
    ["🧥", "Dress for the weather", "Llevo un impermeable."],
  ];
  return (
    <>
      <PageHead es="¿Qué llevas puesto?" en="Unit 4 · Clothes, colors, weather and whose is whose" />
      <div className="card" style={{ textAlign: "center", fontSize: 40, letterSpacing: 8 }} aria-hidden="true">👕 👖 🧣 🧤 ☔ 🌦️</div>

      <div className="sec">
        <h3>Make it yours</h3>
        <p className="sub">Your names appear in the conversations and missions.</p>
        <div className="grid g2">
          <label>Your name<br /><input type="text" value={P.me} onChange={(e) => set({ me: e.target.value })} /></label>
          <label>Your partner's name<br /><input type="text" value={P.partner} onChange={(e) => set({ partner: e.target.value })} /></label>
        </div>
      </div>

      <div className="sec">
        <h3>By the end of this unit, you can…</h3>
        <div className="grid g3" style={{ marginTop: 12 }}>
          {goals.map(([ic, t, ex]) => (
            <div className="card" key={t}>
              <div style={{ fontSize: 28 }}>{ic}</div>
              <b>{t}</b>
              <div className="sub" style={{ margin: "6px 0 0" }}>{ex}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="sec">
        <h3>Warm-up: remember Unit 3?</h3>
        <Quiz
          title="Unit 3 recap"
          items={[
            { q: "Nosotros ___ de Chile.", o: ["somos", "son", "soy"], a: "somos", why: "Nosotros → somos.", say: "Nosotros somos de Chile" },
            { q: "How do you ask 'How old is she?'", o: ["¿Cuántos años tiene?", "¿Cuántos años es?", "¿Cómo es?"], a: "¿Cuántos años tiene?", why: "Age uses tener.", say: "¿Cuántos años tiene?" },
            { q: "Tammy es ___. (she is quiet)", o: ["callada", "callado", "calladas"], a: "callada", why: "A woman → -a.", say: "Tammy es callada" },
          ]}
        />
      </div>

      <TeacherNote show={teacher}>
        Mirrors Interchange Intro Unit 4: clothing and colors, weather and seasons, finding the owners of objects. Grammar: possessives (our, their, pronouns, names, whose), the present continuous, and, but, so, and the placement of adjectives. In Spanish, three of these differ in an important way: adjectives go AFTER the noun, clothes use "llevar" (not "estar llevando"), and weather uses "hacer". Plan 4 sessions of 60 min: S1 pages 2–3, S2 pages 4–5, S3 pages 6–7, S4 pages 8–9.
      </TeacherNote>
    </>
  );
}

function Conversation({ P, teacher }) {
  const cast = { [P.me]: "👩", Camila: "👩‍🦰" };
  const d1 = [
    { s: P.me, es: "¡Genial! Nuestra ropa ya está seca. ¿Dónde está mi blusa nueva?", en: "Great! Our clothes are dry now. Where is my new blouse?" },
    { s: "Camila", es: "¿De qué color es?", en: "What color is it?" },
    { s: P.me, es: "Es blanca.", en: "It's white." },
    { s: "Camila", es: "Esta blusa es azul claro. ¿Es tuya?", en: "This blouse is light blue. Is it yours?" },
    { s: P.me, es: "No, no es mía… Espera. ¡Sí es mía! ¡Es un desastre!", en: "No, it's not mine… Wait. It is mine! It's a disaster!" },
    { s: "Camila", es: "¡Ay, no! Toda nuestra ropa está azul claro.", en: "Oh, no! All our clothes are light blue." },
    { s: P.me, es: "Aquí está el problema: estos jeans azules nuevos. ¿De quién son?", en: "Here's the problem: these new blue jeans. Whose are they?" },
    { s: "Camila", es: "Eh… son míos. Perdón.", en: "Uh… they're mine. Sorry." },
  ];
  const d2 = [
    { s: P.me, es: "¡Ay, no!", en: "Oh, no!" },
    { s: "Camila", es: "¿Qué pasa?", en: "What's the matter?" },
    { s: P.me, es: "¡Está nevando! Y hace viento, así que hace mucho frío.", en: "It's snowing! And it's windy, so it's really cold." },
    { s: "Camila", es: "¿Llevas guantes?", en: "Are you wearing gloves?" },
    { s: P.me, es: "No. Están en casa.", en: "No. They're at home." },
    { s: "Camila", es: "¿Y tu bufanda?", en: "What about your scarf?" },
    { s: P.me, es: "También está en casa.", en: "It's at home, too." },
    { s: "Camila", es: "Bueno, llevas tu abrigo.", en: "Well, you're wearing your coat." },
    { s: P.me, es: "Pero mi abrigo no abriga mucho. ¡Y no llevo botas!", en: "But my coat isn't very warm. And I'm not wearing boots!" },
    { s: "Camila", es: "Vamos en taxi.", en: "Let's take a taxi." },
    { s: P.me, es: "¡Buena idea!", en: "Good idea!" },
  ];
  return (
    <>
      <PageHead es="Conversación" en="Listen, read, then act it out" />
      <p className="sub">Step 1: press ▶ Play all and just listen. Step 2: show the English. Step 3: hide your role and say your lines from memory.</p>
      <Dialogue title="1 · ¡Es un desastre!" lines={d1} cast={cast} />
      <div style={{ height: 14 }} />
      <Dialogue title="2 · ¡Hace mucho frío!" lines={d2} cast={cast} />
      <div className="grid g3" style={{ marginTop: 16 }}>
        <div className="note"><b>Weather uses hacer:</b> hace frío, hace viento. Not "es frío".</div>
        <div className="note"><b>"Llevar"</b> = to wear (and to carry): <b>llevas guantes</b>. We say <i>llevas</i>, not "estás llevando".</div>
        <div className="note"><b>"No abriga mucho"</b> = it's not very warm (about clothes). Abrigar comes from <b>abrigo</b>, coat.</div>
      </div>
      <TeacherNote show={teacher}>
        Dialogue 1 shows adjective after the noun (blusa nueva, jeans azules), de quién and possessives; dialogue 2 shows weather with hacer, está nevando, llevar and así que. Don't explain the grammar yet: chunk it, and notice the patterns on the next pages. Ask her husband to play Camila.
      </TeacherNote>
    </>
  );
}

function Vocabulary({ known, setKnown, teacher }) {
  const [filter, setFilter] = useState("Todo");
  const cats = ["Todo", "Arriba", "Abajo", "Pies", "Accesorios"];
  const shown = CLOTHES.filter((c) => filter === "Todo" || c.cat === filter);
  const count = Object.values(known).filter(Boolean).length;
  return (
    <>
      <PageHead es="La ropa" en="Clothes · learn each word with its article" />
      <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
        <p className="sub" style={{ margin: 0 }}>Tap a card to flip it. Say the word, with its article, before you flip.</p>
        <b>{count} / {CLOTHES.length} known</b>
      </div>
      <div className="bar" style={{ margin: "10px 0 12px" }}><i style={{ width: `${(count / CLOTHES.length) * 100}%` }} /></div>
      <div className="opts" style={{ marginTop: 0, marginBottom: 14 }}>
        {cats.map((c) => <button key={c} className={"chip " + (filter === c ? "sel" : "")} onClick={() => setFilter(c)}>{c}</button>)}
      </div>
      <div className="grid g4">
        {shown.map((v) => <FlipCard key={v.n} v={v} known={!!known[v.n]} onKnown={() => setKnown({ ...known, [v.n]: !known[v.n] })} />)}
      </div>
      <div className="grid g2" style={{ marginTop: 20 }}>
        <div className="note"><b>Plural things:</b> los pantalones, los jeans, los calcetines, los zapatos and los guantes are plural, like "pants" and "gloves" in English.</div>
        <div className="trap"><b>Regional words.</b> Clothes change a lot by country: camiseta / polera / playera / remera, chaqueta / chamarra / campera, zapatillas / tenis. Learn the one your family uses first.</div>
      </div>

      <div className="sec">
        <div className="grid g2">
          <Match title="Picture ↔ word" big pairs={[["👕", "la camiseta"], ["👗", "el vestido"], ["🧣", "la bufanda"], ["🧤", "los guantes"], ["🥾", "las botas"], ["🧢", "la gorra"], ["🧦", "los calcetines"], ["☔", "el impermeable"]]} />
          <Quiz
            title="El, la, los or las?"
            items={[
              { q: "___ camisa", o: ["la", "el", "las"], a: "la", why: "Camisa ends in -a → la camisa.", say: "la camisa" },
              { q: "___ abrigo", o: ["el", "la", "los"], a: "el", why: "Abrigo ends in -o → el abrigo.", say: "el abrigo" },
              { q: "___ pantalones", o: ["los", "las", "el"], a: "los", why: "Pantalones is plural and masculine: los pantalones.", say: "los pantalones" },
              { q: "___ botas", o: ["las", "los", "la"], a: "las", why: "Botas is plural and feminine: las botas.", say: "las botas" },
              { q: "___ traje", o: ["el", "la", "los"], a: "el", why: "El traje (memorize it: it ends in -e).", say: "el traje" },
              { q: "___ falda", o: ["la", "el", "las"], a: "la", why: "Falda ends in -a → la falda.", say: "la falda" },
            ]}
          />
        </div>
      </div>
      <TeacherNote show={teacher}>
        Good game: pick a piece of clothing from the basket and she says "Es un/una…" or "Son…" (Unit 2). Then add the color on the next page. "La ropa" (clothes) is singular in Spanish: la ropa está seca.
      </TeacherNote>
    </>
  );
}

function Colors({ teacher }) {
  return (
    <>
      <PageHead es="Los colores" en="Colors go after the noun and agree with it" />
      <div className="sec">
        <h3>Tap a color</h3>
        <div className="grid g4">
          {COLORS.map((c) => (
            <button key={c.m} className="tile" onClick={() => speak(`${c.m}, ${c.f}`)}>
              <div className="sw" style={{ background: c.hex }} />
              <b>{c.m}</b>
              <div className="sub" style={{ margin: 0 }}>{c.en}</div>
              <div className="sub" style={{ margin: 0, fontSize: 13 }}>{c.f !== c.m ? `fem. ${c.f}` : "same for m./f."}</div>
            </button>
          ))}
        </div>
        <div className="grid g3" style={{ marginTop: 12 }}>
          <div className="note"><b>-o → -a</b> for feminine: rojo / roja, negro / negra.</div>
          <div className="note"><b>Plural adds -s / -es:</b> rojos, azules, grises, marrones.</div>
          <div className="note"><b>Light / dark:</b> azul claro, azul oscuro. These don't change: una blusa azul claro.</div>
        </div>
      </div>

      <div className="trap">
        <b>The big difference with English:</b> the adjective goes <b>after</b> the noun. English says "a red skirt"; Spanish says <b>una falda roja</b> ("a skirt red"). And it must agree: <b>unos zapatos negros</b>, <b>unas botas negras</b>.
      </div>
      <div style={{ height: 16 }} />

      <OutfitBuilder />

      <div className="grid g2" style={{ marginTop: 14 }}>
        <Quiz
          title="Color and agreement"
          items={[
            { q: "una falda ___ (red)", o: ["roja", "rojo", "rojas"], a: "roja", why: "Falda is feminine singular → roja.", say: "una falda roja" },
            { q: "unos zapatos ___ (black)", o: ["negros", "negras", "negro"], a: "negros", why: "Zapatos is masculine plural → negros.", say: "unos zapatos negros" },
            { q: "Which one is correct?", o: ["una camisa blanca", "una blanca camisa", "una camisa blanco"], a: "una camisa blanca", why: "Adjective after the noun, feminine agreement.", say: "una camisa blanca" },
            { q: "los guantes ___ (gray)", o: ["grises", "gris", "grisos"], a: "grises", why: "Gris + plural → grises.", say: "los guantes grises" },
            { q: "una chaqueta ___ (blue)", o: ["azul", "azula", "azules"], a: "azul", why: "Azul has no feminine form.", say: "una chaqueta azul" },
            { q: "una blusa ___ (light blue)", o: ["azul claro", "azul clara", "claro azul"], a: "azul claro", why: "Azul claro doesn't change, and goes after the noun.", say: "una blusa azul claro" },
          ]}
        />
        <WordOrder sentences={["Es una camisa azul", "Son unos zapatos negros", "Mi blusa nueva es blanca", "Tengo una chaqueta roja"]} />
      </div>
      <TeacherNote show={teacher}>
        The most persistent error for English speakers is "una roja falda". Make her touch the noun first and then the color. For colors with two forms (rojo/roja) use physical objects and ask ¿De qué color es? Don't introduce more than 12 colors. Other country words: café = marrón (Chile, México), rosa = rosado.
      </TeacherNote>
    </>
  );
}

function Possessives({ teacher }) {
  return (
    <>
      <PageHead es="¿De quién es?" en="My, your, our, their · mine, yours, ours, theirs" />
      <div className="grid g2">
        <div className="card" style={{ padding: 8 }}>
          <table>
            <thead><tr><th>Before a noun</th><th>singular</th><th>plural</th></tr></thead>
            <tbody>
              <tr><td>my</td><td>mi</td><td>mis</td></tr>
              <tr><td>your</td><td>tu</td><td>tus</td></tr>
              <tr><td>his / her / their</td><td>su</td><td>sus</td></tr>
              <tr><td>our</td><td>nuestro / nuestra</td><td>nuestros / nuestras</td></tr>
            </tbody>
          </table>
        </div>
        <div className="card" style={{ padding: 8 }}>
          <table>
            <thead><tr><th>Alone: "It's mine"</th><th>m.</th><th>f.</th></tr></thead>
            <tbody>
              <tr><td>mine</td><td>mío · míos</td><td>mía · mías</td></tr>
              <tr><td>yours</td><td>tuyo · tuyos</td><td>tuya · tuyas</td></tr>
              <tr><td>his / hers / theirs</td><td>suyo · suyos</td><td>suya · suyas</td></tr>
              <tr><td>ours</td><td>nuestro · nuestros</td><td>nuestra · nuestras</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="grid g2" style={{ marginTop: 12 }}>
        <div className="note"><b>It agrees with the thing, not the owner:</b> "la blusa es <b>mía</b>" (blusa is feminine), "los jeans son <b>míos</b>", even if the owner is a man.</div>
        <div className="note"><b>No 's in Spanish.</b> Use <b>de</b>: Pat's blouse = <b>la blusa de Pat</b>. Whose? = <b>¿De quién es?</b> (<b>¿De quiénes son?</b> for several owners).</div>
      </div>
      <div className="trap" style={{ marginTop: 12 }}><b>"Su" can mean his, her, their or formal your.</b> To be clear, say <b>de él, de ella, de ellos</b>: "la bufanda de ella".</div>

      <div className="sec">
        <h3>Try it</h3>
        <div className="grid g2">
          <Quiz
            title="Possessives"
            items={[
              { q: "Esta es mi chaqueta. La chaqueta es ___.", o: ["mía", "mío", "míos"], a: "mía", why: "Chaqueta is feminine singular → mía.", say: "La chaqueta es mía" },
              { q: "Son tus guantes. Los guantes son ___.", o: ["tuyos", "tuyo", "tuyas"], a: "tuyos", why: "Guantes is masculine plural → tuyos.", say: "Los guantes son tuyos" },
              { q: "Es el abrigo de Pat. Es ___ abrigo.", o: ["su", "sus", "mi"], a: "su", why: "Su = her. One coat → su.", say: "Es su abrigo" },
              { q: "¿___ son estos jeans?", o: ["De quién", "Quién", "Cuál"], a: "De quién", why: "Whose = de quién.", say: "¿De quién son estos jeans?" },
              { q: "Es la casa de Camila y mía. Es ___ casa.", o: ["nuestra", "nuestro", "su"], a: "nuestra", why: "Casa is feminine → nuestra.", say: "Es nuestra casa" },
              { q: "___ zapatos están aquí. (our)", o: ["Nuestros", "Nuestras", "Nuestro"], a: "Nuestros", why: "Zapatos is masculine plural → nuestros.", say: "Nuestros zapatos están aquí" },
            ]}
          />
          <Quiz
            title="Whose is it?"
            items={[
              { q: "Pat tiene una blusa blanca. ¿De quién es la blusa blanca?", o: ["Es de Pat.", "Es de Julie.", "Son de Pat."], a: "Es de Pat.", why: "One blouse, Pat's → es de Pat.", say: "Es de Pat" },
              { q: "Julie tiene unos jeans azules. ¿De quién son los jeans?", o: ["Son de Julie.", "Es de Julie.", "Son de Pat."], a: "Son de Julie.", why: "Plural jeans → son.", say: "Son de Julie" },
              { q: "Los guantes son de Pat y de Julie. ¿De quiénes son los guantes?", o: ["Son de ellas.", "Es de ellas.", "Son de él."], a: "Son de ellas.", why: "Two women (plural, feminine) → de ellas.", say: "Son de ellas" },
            ]}
          />
        </div>
        <div style={{ height: 12 }} />
        <TypedList
          title="No apostrophe: use de"
          instr="Say it in Spanish. Include the article."
          items={[
            ["Pat's blouse", "la blusa de Pat"],
            ["Julie's jeans", "los jeans de Julie"],
            ["Diego's shoes", "los zapatos de Diego"],
            ["Emily's scarf", "la bufanda de Emily"],
          ]}
        />
        <div style={{ height: 12 }} />
        <Match
          title="It's mine / yours / ours"
          pairs={[["Es mi blusa.", "La blusa es mía."], ["Son tus jeans.", "Los jeans son tuyos."], ["Es la falda de ella.", "La falda es suya."], ["Es nuestra casa.", "La casa es nuestra."], ["Son nuestros zapatos.", "Los zapatos son nuestros."]]}
        />
      </div>
      <TeacherNote show={teacher}>
        Activity from the book: put one of her things in a bag, take out a different one and find the owner: "¿Es tuyo este reloj?" "No, no es mío. Quizás es de Diego." (quizás = maybe). Spanish possessive pronouns agree with the object, which is harder than English. Use el mío / la mía only if she asks.
      </TeacherNote>
    </>
  );
}

function Weather({ teacher }) {
  const wx = [["☀️", "Hace sol"], ["🥵", "Hace calor"], ["🥶", "Hace frío"], ["💨", "Hace viento"], ["🌧️", "Está lloviendo"], ["❄️", "Está nevando"], ["☁️", "Está nublado"]];
  return (
    <>
      <PageHead es="El tiempo" en="Weather and seasons · and, but, so" />
      <div className="sec">
        <h3>¿Qué tiempo hace?</h3>
        <p className="sub">Also: ¿Cómo está el clima? Tap to hear.</p>
        <div className="grid g4">
          {wx.map(([e, es]) => (
            <button key={es} className="tile" onClick={() => speak(es)}>
              <div style={{ fontSize: 34 }}>{e}</div><b>{es}</b>
            </button>
          ))}
        </div>
        <div className="grid g3" style={{ marginTop: 12 }}>
          <div className="note"><b>hace + noun:</b> hace frío, hace calor, hace viento, hace sol.</div>
          <div className="note"><b>está + -ando / -iendo:</b> está lloviendo, está nevando. Also: llueve, nieva.</div>
          <div className="note"><b>mucho, not muy:</b> hace <b>mucho</b> frío.</div>
        </div>
        <div className="trap" style={{ marginTop: 12 }}>
          <b>Three ways to be cold:</b> the weather <b>hace</b> frío; a person <b>tiene</b> frío (<i>Tengo frío</i> = I'm cold); a thing <b>está</b> frío (la sopa está fría). Never "estoy frío": it means you're cold to the touch.
        </div>
      </div>

      <div className="sec">
        <h3>Las estaciones</h3>
        <div className="opts" style={{ marginTop: 0 }}>
          {[["🌸", "la primavera"], ["☀️", "el verano"], ["🍂", "el otoño"], ["❄️", "el invierno"]].map(([e, s]) => <button key={s} className="chip" onClick={() => speak(s)}>{e} {s}</button>)}
        </div>
        <div style={{ height: 12 }} />
        <SeasonExplorer />
      </div>

      <div className="sec">
        <h3>Y, pero, así que</h3>
        <div className="grid g3">
          <div className="card"><b>y</b> (and)<div style={{ fontSize: 17, marginTop: 6 }}>Hace viento <b>y</b> hace frío.</div></div>
          <div className="card"><b>pero</b> (but)<div style={{ fontSize: 17, marginTop: 6 }}>Llueve, <b>pero</b> llevo impermeable.</div></div>
          <div className="card"><b>así que</b> (so)<div style={{ fontSize: 17, marginTop: 6 }}>Hace viento, <b>así que</b> hace mucho frío.</div></div>
        </div>
      </div>

      <div className="grid g2" style={{ marginTop: 14 }}>
        <Match title="Picture ↔ weather" big pairs={[["☀️", "Hace sol"], ["🥵", "Hace calor"], ["🥶", "Hace frío"], ["💨", "Hace viento"], ["🌧️", "Está lloviendo"], ["❄️", "Está nevando"]]} />
        <Quiz
          title="Weather and connectors"
          items={[
            { q: "🥶 ¿Qué tiempo hace?", o: ["Hace frío.", "Está frío.", "Tiene frío."], a: "Hace frío.", why: "Weather → hace.", say: "Hace frío" },
            { q: "How do you say 'I'm cold' (me, personally)?", o: ["Tengo frío.", "Hago frío.", "Estoy frío."], a: "Tengo frío.", why: "A person has cold: tener.", say: "Tengo frío" },
            { q: "It's very hot.", o: ["Hace mucho calor.", "Hace muy calor.", "Está mucho calor."], a: "Hace mucho calor.", why: "Hace + mucho + noun.", say: "Hace mucho calor" },
            { q: "Llueve, ___ llevo impermeable.", o: ["pero", "así que", "y"], a: "pero", why: "Contrast → pero.", say: "Llueve, pero llevo impermeable" },
            { q: "Hace viento, ___ hace mucho frío.", o: ["así que", "pero", "y"], a: "así que", why: "Result → así que.", say: "Hace viento, así que hace mucho frío" },
            { q: "In December, in Chile it's…", o: ["verano", "invierno", "otoño"], a: "verano", why: "Southern hemisphere: December is summer.", say: "En Chile, en diciembre es verano" },
          ]}
        />
      </div>
      <TeacherNote show={teacher}>
        The seasons are a good cultural moment: the learner's own family may be on different seasons (Chile vs the US). "El clima" is common in Latin America, "el tiempo" in Spain; both exist everywhere. Practice by looking at a weather app: "En Santiago hace calor. En Nueva York está nevando." Avoid "estoy frío" and "hace muy".
      </TeacherNote>
    </>
  );
}

function WearingPage({ teacher }) {
  return (
    <>
      <PageHead es="¿Qué llevan?" en="Llevar · estar + -ando / -iendo" />
      <div className="grid g2">
        <div className="card" style={{ padding: 8 }}>
          <table>
            <thead><tr><th></th><th>LLEVAR (to wear)</th></tr></thead>
            <tbody>
              {[["yo", "llevo"], ["tú", "llevas"], ["él / ella / usted", "lleva"], ["nosotros", "llevamos"], ["ellos / ustedes", "llevan"]].map(([p, v]) => (
                <tr key={v}><td>{p}</td><td><b style={{ fontSize: 20, color: "var(--acc)" }}>{v}</b> <Speak text={v} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid">
          <div className="note"><b>¿Llevas guantes?</b> → Sí, llevo guantes. / No, no llevo guantes.</div>
          <div className="note"><b>¿Qué lleva Claire?</b> → Lleva un traje verde.</div>
          <div className="note">Also: <b>usar</b> (Latin America) and <b>traer puesto</b> (México): "Uso botas", "Trae puesta una gorra".</div>
        </div>
      </div>
      <div className="trap" style={{ marginTop: 12 }}>
        <b>Not "estoy llevando".</b> In English you say "I'm wearing". In Spanish, clothes use the simple present: <b>llevo</b>. The <b>estar + -ando</b> form is for actions in progress: <i>estoy comprando ropa</i>.
      </div>

      <div className="sec">
        <h3>Estar + gerundio (the "-ing" form)</h3>
        <div className="grid g3">
          <div className="card"><b>-ar → -ando</b><div style={{ fontSize: 17, marginTop: 6 }}>comprar → comprando<br />nevar → nevando<br />lavar → lavando</div></div>
          <div className="card"><b>-er / -ir → -iendo</b><div style={{ fontSize: 17, marginTop: 6 }}>hacer → haciendo<br />llover → lloviendo<br />vestir → vistiendo</div></div>
          <div className="card"><b>With estar</b><div style={{ fontSize: 17, marginTop: 6 }}>estoy · estás · está<br />estamos · están<br /><span className="sub">+ gerundio</span></div></div>
        </div>
      </div>

      <div className="sec">
        <h3>Practice</h3>
        <div className="grid g2">
          <Quiz
            title="Llevar"
            items={[
              { q: "Yo ___ botas.", o: ["llevo", "llevas", "lleva"], a: "llevo", why: "Yo → llevo.", say: "Yo llevo botas" },
              { q: "Ella ___ un abrigo.", o: ["lleva", "llevo", "llevan"], a: "lleva", why: "Ella → lleva.", say: "Ella lleva un abrigo" },
              { q: "Nosotros ___ jeans.", o: ["llevamos", "llevan", "llevo"], a: "llevamos", why: "Nosotros → llevamos.", say: "Nosotros llevamos jeans" },
              { q: "¿___ guantes? (tú)", o: ["Llevas", "Lleva", "Llevo"], a: "Llevas", why: "Tú → llevas.", say: "¿Llevas guantes?" },
              { q: "Ellos no ___ gorra.", o: ["llevan", "lleva", "llevamos"], a: "llevan", why: "Ellos → llevan.", say: "Ellos no llevan gorra" },
            ]}
          />
          <Quiz
            title="Estar + gerundio"
            items={[
              { q: "Está ___. (nevar)", o: ["nevando", "nevendo", "nevado"], a: "nevando", why: "-ar → -ando.", say: "Está nevando" },
              { q: "Estoy ___ ropa. (comprar)", o: ["comprando", "comprendo", "comprado"], a: "comprando", why: "-ar → -ando.", say: "Estoy comprando ropa" },
              { q: "Estamos ___ la ropa. (lavar)", o: ["lavando", "lavendo", "lavado"], a: "lavando", why: "-ar → -ando.", say: "Estamos lavando la ropa" },
              { q: "¿Qué estás ___? (hacer)", o: ["haciendo", "hacendo", "hecho"], a: "haciendo", why: "-er → -iendo.", say: "¿Qué estás haciendo?" },
            ]}
          />
        </div>
        <div style={{ height: 12 }} />
        <Quiz
          title="Who's that? (listen)"
          items={[
            { listen: "Bruce lleva una chaqueta marrón claro, pantalones negros y botas.", q: "What is Bruce wearing?", o: ["Light brown jacket, black pants, boots", "Black jacket, brown pants, sneakers", "Light brown coat, blue jeans, boots"], a: "Light brown jacket, black pants, boots", why: "Chaqueta marrón claro, pantalones negros, botas." },
            { listen: "Beth lleva una blusa blanca, una falda azul y zapatos negros.", q: "What is Beth wearing?", o: ["White blouse, blue skirt, black shoes", "Blue blouse, white skirt, black shoes", "White blouse, black skirt, blue shoes"], a: "White blouse, blue skirt, black shoes", why: "Blusa blanca, falda azul, zapatos negros." },
            { listen: "Anita lleva un vestido rojo y lentes de sol.", q: "What is Anita wearing?", o: ["Red dress and sunglasses", "Pink dress and a hat", "Red skirt and sunglasses"], a: "Red dress and sunglasses", why: "Vestido rojo y lentes de sol." },
            { listen: "Nick lleva una camiseta verde y pantalones cortos.", q: "What is Nick wearing?", o: ["Green T-shirt and shorts", "Green shirt and pants", "Gray T-shirt and shorts"], a: "Green T-shirt and shorts", why: "Camiseta verde y pantalones cortos." },
          ]}
        />
        <div className="grid g2" style={{ marginTop: 12 }}>
          <Match
            title="Question ↔ answer"
            pairs={[
              ["¿Lleva Claire un traje verde?", "Sí, lleva un traje verde."],
              ["¿Llevan Toshi y Noriko chaquetas?", "No, no llevan chaquetas."],
              ["¿Llevas botas?", "No, no llevo botas."],
              ["¿Qué lleva Phil?", "Lleva pantalones y una camisa azul claro."],
            ]}
          />
          <WordOrder sentences={["Claire lleva un traje verde", "¿Lleva Phil corbata?", "No llevo botas", "Está lloviendo y llevo impermeable"]} />
        </div>
      </div>
      <TeacherNote show={teacher}>
        Say the sentence "I'm wearing a red shirt" and let her hear that Spanish uses llevo + noun. Use the learner's own clothes: "¿Qué llevo hoy? Llevo una camisa azul." The yes/no questions follow the Unit 3 pattern: same words, rising voice, and the double no (no, no llevo).
      </TeacherNote>
    </>
  );
}

function SoundsFashion({ teacher }) {
  return (
    <>
      <PageHead es="Pronunciación y moda" en="The letter s and ch · dress for the weather" />
      <div className="sec">
        <h3>S is always /s/, and there is no "sh"</h3>
        <div className="grid g2">
          <div className="card">
            <b>The letter s</b>
            <div className="opts">{["camisa", "blusa", "rosa", "suéter", "zapatos", "calcetines"].map((w) => <button key={w} className="chip" onClick={() => speak(w)}>🔊 {w}</button>)}</div>
            <p className="sub" style={{ margin: "8px 0 0" }}>Always like "sun", never like "zoo": <b>ca-MI-sa</b>, not "ca-MI-za".</p>
          </div>
          <div className="card">
            <b>The letters ch</b>
            <div className="opts">{["chaqueta", "mucho", "noche", "coche", "chao"].map((w) => <button key={w} className="chip" onClick={() => speak(w)}>🔊 {w}</button>)}</div>
            <p className="sub" style={{ margin: "8px 0 0" }}>Like "church", not like "shoe": <b>cha-QUE-ta</b>.</p>
          </div>
        </div>
        <div className="note" style={{ marginTop: 12 }}><b>Remember (Unit 2):</b> ends in a vowel, n or s → second-to-last syllable: BLU-sa, ca-MI-sa, ca-mi-SE-ta, za-PA-tos, pan-ta-LO-nes.</div>
      </div>

      <Quiz
        title="Sound check"
        items={[
          { q: "How do you say 'blusa'?", o: ["BLU-sa (s like 'sun')", "BLU-za (s like 'zoo')"], a: "BLU-sa (s like 'sun')", why: "The Spanish s is always /s/.", say: "blusa" },
          { q: "'Chaqueta' starts with the sound of…", o: ["'ch' in church", "'sh' in shoe", "'k' in key"], a: "'ch' in church", why: "Ch = as in church.", say: "chaqueta" },
          { q: "'Rosa' is pronounced…", o: ["RO-sa (s as in 'sun')", "RO-za (like English 'rose')"], a: "RO-sa (s as in 'sun')", why: "No /z/ sound in Spanish.", say: "rosa" },
          { q: "Where is the stress in 'zapatos'?", o: ["za", "pa", "tos"], a: "pa", why: "Ends in -s → second-to-last: za-PA-tos.", say: "zapatos" },
        ]}
      />

      <div className="sec">
        <DressUp />
      </div>
      <TeacherNote show={teacher}>
        This replaces the "Celebrity fashions" activity with a picture-free version. Extension: she describes the outfit of someone in a photo (without saying who) and her partner guesses: "Lleva un vestido rojo y lentes de sol. ¿Quién es?" Make sure she says "llevo" and not "estoy llevando".
      </TeacherNote>
    </>
  );
}

function Review({ P, teacher }) {
  const cando = [
    "I can name clothes with el / la / los / las",
    "I can say colors after the noun (una falda roja)",
    "I can ask ¿De quién es? and say es mío / es de Pat",
    "I can say the weather (hace frío, está lloviendo)",
    "I can say what people wear (lleva, llevo)",
    "I can join ideas with y, pero and así que",
    "I can tell the seasons in Chile and in the U.S.",
  ];
  const [done, setDone] = useState({});
  const count = Object.values(done).filter(Boolean).length;
  const missions = [
    ["👚", "Closet inventory", "Open your closet and say five things with their color: «Tengo una chaqueta azul. Tengo unos zapatos negros…»"],
    ["🎙️", "Weather report", `Send ${P.partner} a 30-second voice note about today's weather and what you are wearing.`],
    ["🧺", "Whose is it?", `Mix clothes from the laundry basket with ${P.partner} and ask «¿De quién es?» until everything has an owner.`],
  ];
  return (
    <>
      <PageHead es="Repaso" en="Review · Can you do it?" />
      <div className="sec">
        <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
          <h3>My checklist</h3><b>{count} / {cando.length}</b>
        </div>
        <div className="bar" style={{ margin: "8px 0 14px" }}><i style={{ width: `${(count / cando.length) * 100}%` }} /></div>
        {cando.map((c, i) => (
          <div key={c} className={"check " + (done[i] ? "on" : "")} onClick={() => setDone({ ...done, [i]: !done[i] })} role="checkbox" aria-checked={!!done[i]} tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setDone({ ...done, [i]: !done[i] })}>
            <div className="cb">{done[i] ? "✓" : ""}</div><div>{c}</div>
          </div>
        ))}
        {count === cando.length && <div className="note"><b>¡Felicidades, {P.me}!</b> Unit 4 is complete. Next: Unit 5, clock time and everyday activities.</div>}
      </div>

      <div className="sec">
        <h3>Final quiz</h3>
        <Quiz
          title="Unit 4 review"
          items={[
            { q: "una camisa ___ (white)", o: ["blanca", "blanco", "blancas"], a: "blanca", why: "Camisa is feminine singular.", say: "una camisa blanca" },
            { q: "¿De quién son estos zapatos? (They're mine.)", o: ["Son míos.", "Es mío.", "Son mías."], a: "Son míos.", why: "Zapatos is masculine plural → míos.", say: "Son míos" },
            { q: "Hace viento, ___ hace mucho frío.", o: ["así que", "pero", "porque no"], a: "así que", why: "Result → así que.", say: "Hace viento, así que hace mucho frío" },
            { q: "Yo ___ botas.", o: ["llevo", "estoy llevando", "llevas"], a: "llevo", why: "Clothes use llevar in the simple present.", say: "Yo llevo botas" },
            { q: "How do you say 'I'm cold'?", o: ["Tengo frío.", "Estoy frío.", "Hago frío."], a: "Tengo frío.", why: "A person has cold.", say: "Tengo frío" },
            { q: "En diciembre, en Chile es ___.", o: ["verano", "invierno", "primavera"], a: "verano", why: "Southern hemisphere.", say: "En Chile, en diciembre es verano" },
            { q: "Los guantes son ___. (ours)", o: ["nuestros", "nuestras", "nuestro"], a: "nuestros", why: "Guantes is masculine plural.", say: "Los guantes son nuestros" },
            { q: "How do you say 'a black skirt'?", o: ["una falda negra", "una negra falda", "una falda negro"], a: "una falda negra", why: "Adjective after the noun, feminine.", say: "una falda negra" },
          ]}
        />
      </div>

      <div className="sec">
        <h3>Speaking missions</h3>
        <div className="grid g3">
          {missions.map(([ic, t, d]) => <div className="card" key={t}><div style={{ fontSize: 28 }}>{ic}</div><b>{t}</b><div className="sub" style={{ margin: "6px 0 0" }}>{d}</div></div>)}
        </div>
      </div>

      <div className="card" style={{ marginTop: 18 }}>
        <b>Model for the voice note</b>
        <p style={{ fontSize: 18, margin: "8px 0" }}>«Hola, {P.partner}. Hoy hace frío y está lloviendo. Llevo un abrigo negro, una bufanda gris y botas. Y tú, ¿qué llevas puesto?»</p>
        <button className="btn sm" onClick={() => speak(`Hola, ${P.partner}. Hoy hace frío y está lloviendo. Llevo un abrigo negro, una bufanda gris y botas. Y tú, ¿qué llevas puesto?`)}>🔊 Listen to the model</button>
      </div>
      <TeacherNote show={teacher}>
        Mini-evaluation (10 min): she names eight clothes with article, describes an outfit with colors, says three weather sentences (one with así que, one with pero), and asks "¿De quién es?" for three objects. Then 10 minutes with her partner. Feedback on only two things: color after the noun with agreement, and llevo (not estoy llevando).
      </TeacherNote>
    </>
  );
}

/* ------------------------- app shell ------------------------- */

export default function App() {
  const [page, setPage] = useState(0);
  const [seen, setSeen] = useState({ 0: true });
  const [teacher, setTeacher] = useState(false);
  const [P, setP] = useState({ me: "Emily", partner: "Diego" });
  const [known, setKnown] = useState({});
  const set = (patch) => setP((p) => ({ ...p, ...patch }));

  const pages = [
    { t: "Welcome", c: <Cover {...{ P, set, teacher }} /> },
    { t: "Conversation", c: <Conversation {...{ P, teacher }} /> },
    { t: "Clothes", c: <Vocabulary {...{ known, setKnown, teacher }} /> },
    { t: "Colors", c: <Colors teacher={teacher} /> },
    { t: "Whose?", c: <Possessives teacher={teacher} /> },
    { t: "Weather", c: <Weather teacher={teacher} /> },
    { t: "Wearing", c: <WearingPage teacher={teacher} /> },
    { t: "Sounds & fashion", c: <SoundsFashion teacher={teacher} /> },
    { t: "Review", c: <Review {...{ P, teacher }} /> },
  ];

  const go = (n) => {
    const x = Math.max(0, Math.min(pages.length - 1, n));
    setPage(x);
    setSeen((s) => ({ ...s, [x]: true }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app">
      <style>{CSS}</style>
      <div className="top">
        <div className="top-in">
          <div className="brand">Unidad 4 · <span>¿Qué llevas puesto?</span></div>
          <div className="bar" aria-label="Progress"><i style={{ width: `${((page + 1) / pages.length) * 100}%` }} /></div>
          <span style={{ fontSize: 13, color: "var(--soft)" }}>{page + 1} / {pages.length} · {pages[page].t}</span>
          <button className={"toggle " + (teacher ? "on" : "")} onClick={() => setTeacher(!teacher)}>{teacher ? "Teacher mode: on" : "Teacher mode"}</button>
        </div>
      </div>

      <div className="wrap" key={page}>{pages[page].c}</div>

      <div className="nav">
        <div className="nav-in">
          <button className="btn ghost" onClick={() => go(page - 1)} disabled={page === 0}>← Back</button>
          <div className="dots">
            {pages.map((p, i) => (
              <button key={p.t} className={"dot " + (i === page ? "cur" : seen[i] ? "seen" : "")} onClick={() => go(i)} aria-label={`Go to page ${i + 1}: ${p.t}`} title={p.t} />
            ))}
          </div>
          <button className="btn" onClick={() => go(page + 1)} disabled={page === pages.length - 1}>Next →</button>
        </div>
      </div>
    </div>
  );
}s