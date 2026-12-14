import React, { useState, useMemo, createContext, useContext } from "react";

/* =====================================================================
   TAREA 2 · WORKBOOK · ¿QUÉ ES ESTO?
   Pure practice for Unit 2: objects · el/la/un/una · plurals ·
   esto/eso/este/ese · questions in class · ¿dónde está? · sounds.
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
  } catch {
    /* no audio available */
  }
}

const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
const shuffle = (arr, seed) =>
  [...arr].sort((a, b) => hash(a + seed) - hash(b + seed) || String(a).localeCompare(String(b)));
const loose = (s) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const strict = (s) => s.trim().toLowerCase();
const judge = (val, answers) =>
  answers.some((a) => strict(a) === strict(val)) ? "ok" : answers.some((a) => loose(a) === loose(val)) ? "accent" : "bad";

const SECS = [
  { id: "obj", es: "Objetos", en: "Names of everyday things", e: "🔑", c: "#0B7A75", l: "#DDF3F1", ids: ["obj1", "obj2", "obj3", "obj4", "obj5"] },
  { id: "art", es: "El, la, un, una", en: "Gender and articles", e: "🏷️", c: "#1D6FD1", l: "#E3EEFB", ids: ["art1", "art2", "art3", "art4"] },
  { id: "plu", es: "Los plurales", en: "One thing, many things", e: "🔑🔑", c: "#E6A100", l: "#FFF1D0", ids: ["plu1", "plu2", "plu3", "plu4", "plu5"] },
  { id: "dem", es: "Esto, eso, este, ese", en: "This and that", e: "👉", c: "#FF7A59", l: "#FFE6DE", ids: ["dem1", "dem2", "dem3", "dem4", "dem5"] },
  { id: "pre", es: "Preguntas", en: "¿Qué es? ¿Cómo se dice?", e: "❓", c: "#7A68F0", l: "#E9E5FF", ids: ["pre1", "pre2", "pre3", "pre4"] },
  { id: "loc", es: "¿Dónde está?", en: "Where things are", e: "📍", c: "#5CAA1F", l: "#EAF7D8", ids: ["loc1", "loc2", "loc3", "loc4", "loc5"] },
  { id: "pro", es: "Pronunciación", en: "Stress, c and g", e: "🔊", c: "#C2185B", l: "#FCE4EE", ids: ["pro1", "pro2", "pro3", "pro4", "pro5"] },
  { id: "fin", es: "Desafío final", en: "Mixed review", e: "🏆", c: "#0E2A2F", l: "#D5E2E4", ids: ["fin1", "fin2", "fin3", "fin4"] },
];
const ALL_IDS = SECS.flatMap((s) => s.ids);

const WB = createContext({ results: {}, report: () => {}, teacher: false });

/* ------------------------- styles ------------------------- */

const CSS = `
:root{--ink:#0E2A2F;--paper:#F4F8F8;--card:#fff;--line:#D5E2E4;--soft:#56707A;--acc:#0B7A75;--acc-l:#DDF3F1;
--ok:#12805C;--ok-l:#DDF5EA;--bad:#C62D3A;--bad-l:#FDE6E7;--m:#1D6FD1;--f:#C2185B;--c:#0B7A75;--l:#DDF3F1}
*{box-sizing:border-box}body{margin:0}
.app{min-height:100vh;background:var(--paper);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.5}
.wrap{max-width:960px;margin:0 auto;padding:0 18px 130px}
.top{position:sticky;top:0;z-index:20;background:rgba(244,248,248,.95);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.top-in{max-width:960px;margin:0 auto;padding:10px 18px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.brand{font-family:Georgia,serif;font-weight:700;font-size:18px}
.bar{flex:1;min-width:110px;height:8px;background:var(--line);border-radius:99px;overflow:hidden}
.bar i{display:block;height:100%;background:var(--ink);transition:width .35s}
.toggle{border:1.5px solid var(--ink);background:transparent;color:var(--ink);padding:6px 12px;border-radius:99px;font-size:13px;cursor:pointer;font-weight:600}
.toggle.on{background:var(--ink);color:#fff}
h1,h2,h3{font-family:Georgia,"Times New Roman",serif;margin:0}
.hero{margin:26px 0 18px;padding:22px 22px 20px;border-radius:16px;background:var(--l);border-left:12px solid var(--c)}
.hero .es{font-family:Georgia,serif;font-weight:700;font-size:clamp(32px,6.5vw,54px);line-height:1.05;letter-spacing:-.02em}
.hero .en{margin-top:6px;color:var(--soft);font-size:17px}
.sub{color:var(--soft);font-size:15px;margin:2px 0 0}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px}
.grid{display:grid;gap:12px}
.g2{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.g3{grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}
.g4{grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}
.ref{margin:0 0 22px;padding:16px;border-radius:14px;background:#fff;border:2px solid var(--c)}
.ref h3{font-size:19px;margin-bottom:8px}
.act{margin:22px 0;background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;border-top:6px solid var(--c)}
.act-h{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;margin-bottom:12px}
.act-h h3{font-size:20px}
.badge{background:var(--ok-l);color:var(--ok);font-weight:700;border-radius:99px;padding:3px 12px;font-size:14px;white-space:nowrap}
.btn{border:0;background:var(--ink);color:#fff;padding:9px 16px;border-radius:10px;font-weight:700;font-size:14.5px;cursor:pointer}
.btn:hover{background:#244650}.btn:disabled{opacity:.35;cursor:default}
.btn.ghost{background:var(--acc-l);color:var(--ink)}
.btn.sm{padding:5px 11px;font-size:13px;border-radius:8px}
.spk{border:0;background:var(--acc-l);color:var(--ink);width:32px;height:32px;border-radius:50%;cursor:pointer;font-size:14px;flex:none}
.spk:hover{background:var(--ink);color:#fff}
.note{border-left:5px solid #FFB627;background:#FFF1D0;padding:11px 14px;border-radius:0 10px 10px 0;font-size:14.5px}
.trap{border-left:5px solid var(--bad);background:var(--bad-l);padding:11px 14px;border-radius:0 10px 10px 0;font-size:14.5px}
.teach{border:2px dashed var(--ink);background:#fff;padding:12px 14px;border-radius:12px;font-size:14px;margin:20px 0}
.row{display:flex;align-items:center;gap:10px}
.opts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.chip{display:inline-flex;align-items:center;gap:6px;border:1.5px solid var(--line);background:#fff;color:var(--ink);border-radius:99px;padding:6px 13px;cursor:pointer;font-size:15px;font-family:inherit}
.chip:hover{border-color:var(--ink)}
.chip.sel{background:var(--ink);color:#fff;border-color:var(--ink)}
.chip.ok{background:var(--ok-l);border-color:var(--ok);color:var(--ok)}
.chip.bad{background:var(--bad-l);border-color:var(--bad);color:var(--bad)}
.chip:disabled{cursor:default}
.fb{font-size:14.5px;margin-top:10px}.fb.ok{color:var(--ok)}.fb.bad{color:var(--bad)}
.match{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px}
.match .chip{width:100%;justify-content:center;border-radius:12px;padding:9px 10px;min-height:44px}
.match .big{font-size:26px}
.gap-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:9px 0;border-bottom:1px dashed var(--line);font-size:17px}
.gap-row:last-child{border-bottom:0}
.clue{width:100%;font-size:13px;color:var(--soft);margin-top:-4px}
select,input[type=text],textarea{font-family:inherit;font-size:16px;border:1.5px solid var(--ink);border-radius:9px;padding:6px 9px;background:#fff;color:var(--ink)}
select.ok,input.ok{border-color:var(--ok);background:var(--ok-l)}
select.bad,input.bad{border-color:var(--bad);background:var(--bad-l)}
input[type=text]{width:200px}
textarea{width:100%;min-height:56px;resize:vertical}
:focus-visible{outline:3px solid #FFB627;outline-offset:2px}
.buckets{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}
.bucket{border:2px dashed var(--ink);border-radius:14px;padding:12px;min-height:120px;cursor:pointer;background:#fff}
.bucket.flash{background:var(--bad-l);border-color:var(--bad)}
.bucket h4{margin:0 0 8px;font-family:Georgia,serif;font-size:19px}
.placed{font-size:14.5px;background:var(--ok-l);border-radius:8px;padding:4px 8px;margin-top:6px}
.tile{border:1.5px solid var(--line);border-radius:12px;background:#fff;padding:9px 11px;cursor:pointer;text-align:center;font-family:inherit;font-size:15px;color:var(--ink)}
.tile:hover{border-color:var(--ink)}
.art{display:inline-block;border-radius:6px;padding:0 7px;color:#fff;font-size:15px}
.art.m{background:var(--m)}.art.f{background:var(--f)}
.check{display:flex;gap:8px;align-items:center;font-size:14px;margin-top:8px;cursor:pointer}
table{border-collapse:collapse;width:100%}
td,th{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left;font-size:15px}
th{font-family:Georgia,serif;color:var(--soft);font-size:14px}
.hub{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-top:6px}
.hub-t{display:block;text-align:left;font-family:inherit;color:var(--ink);background:var(--l);border:2px solid var(--c);border-radius:16px;padding:16px;cursor:pointer;min-height:150px}
.hub-t:hover{transform:translateY(-2px);box-shadow:0 8px 18px rgba(14,42,47,.12)}
.hub-e{display:block;font-size:34px;line-height:1.1}
.hub-es{display:block;font-family:Georgia,serif;font-weight:700;font-size:22px;margin-top:6px}
.hub-en{display:block;font-size:14px;color:var(--soft)}
.hub-p{display:block;margin-top:10px;font-weight:700;font-size:14px}
.nav{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid var(--line);z-index:30}
.nav-in{max-width:960px;margin:0 auto;padding:10px 18px;display:flex;align-items:center;gap:10px}
.dots{flex:1;display:flex;justify-content:center;gap:7px;flex-wrap:wrap}
.dot{width:14px;height:14px;border-radius:50%;border:2px solid var(--ink);background:#fff;cursor:pointer;padding:0}
.dot.cur{transform:scale(1.4)}
@media (max-width:620px){.dots{display:none}.nav-in{justify-content:space-between}.buckets{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){*{transition:none!important}.hub-t:hover{transform:none}}
`;

/* ------------------------- small pieces ------------------------- */

function Speak({ text }) {
  return (
    <button className="spk" onClick={(e) => { e.stopPropagation(); speak(text); }} aria-label={`Listen: ${text}`} title="Listen">🔊</button>
  );
}
const Art = ({ a }) => <span className={"art " + (a === "la" || a === "las" ? "f" : "m")}>{a}</span>;

function Hero({ s }) {
  return (
    <div className="hero" style={{ "--c": s.c, "--l": s.l }}>
      <div className="es">{s.es}</div>
      <div className="en">{s.en}</div>
    </div>
  );
}
function Teacher({ children }) {
  const { teacher } = useContext(WB);
  if (!teacher) return null;
  return <div className="teach"><b style={{ fontFamily: "Georgia,serif" }}>Teacher's note.</b> {children}</div>;
}
function Ref({ s, title, children }) {
  return (
    <div className="ref" style={{ "--c": s.c }}>
      <h3>{title}</h3>
      {children}
    </div>
  );
}
function Act({ id, title, instr, children }) {
  const { results } = useContext(WB);
  const r = results[id];
  return (
    <section className="act">
      <div className="act-h">
        <div>
          <h3>{title}</h3>
          {instr && <p className="sub">{instr}</p>}
        </div>
        {r && <span className="badge">{r.scored ? `${r.s} / ${r.t}` : "✓ done"}</span>}
      </div>
      {children}
    </section>
  );
}

/* ------------------------- activity engines ------------------------- */

function Match({ id, title, instr, pairs, big }) {
  const { report } = useContext(WB);
  const rights = useMemo(() => shuffle(pairs.map((p) => p[1]), id), [pairs, id]);
  const [sel, setSel] = useState(null);
  const [done, setDone] = useState({});
  const [miss, setMiss] = useState(0);
  const [flash, setFlash] = useState(null);
  const n = pairs.length;
  const used = Object.values(done);
  const finished = Object.keys(done).length === n;

  const pickRight = (r) => {
    if (sel === null || used.includes(r)) return;
    if (pairs[sel][1] === r) {
      const nd = { ...done, [sel]: r };
      setDone(nd);
      setSel(null);
      if (Object.keys(nd).length === n) report(id, Math.max(0, n - miss), n);
    } else {
      setMiss(miss + 1);
      setFlash(r);
      setTimeout(() => setFlash(null), 500);
    }
  };

  return (
    <Act id={id} title={title} instr={instr || "Tap one on the left, then its partner on the right."}>
      <div className="match">
        <div className="grid" style={{ gap: 10 }}>
          {pairs.map((p, i) => (
            <button key={p[0]} className={"chip " + (done[i] !== undefined ? "ok" : sel === i ? "sel" : "") + (big ? " big" : "")} disabled={done[i] !== undefined} onClick={() => { setSel(i); if (!big) speak(p[0]); }}>
              {p[0]}
            </button>
          ))}
        </div>
        <div className="grid" style={{ gap: 10 }}>
          {rights.map((r) => (
            <button key={r} className={"chip " + (used.includes(r) ? "ok" : flash === r ? "bad" : "")} disabled={used.includes(r)} onClick={() => pickRight(r)}>{r}</button>
          ))}
        </div>
      </div>
      {finished && (
        <div className="row" style={{ marginTop: 12, flexWrap: "wrap" }}>
          <span className={"fb " + (miss === 0 ? "ok" : "")} style={{ margin: 0 }}>{miss === 0 ? "Perfect. ¡Muy bien!" : `Done, with ${miss} mistake${miss > 1 ? "s" : ""}.`}</span>
          <button className="btn ghost sm" onClick={() => { setSel(null); setDone({}); setMiss(0); }}>Try again</button>
        </div>
      )}
    </Act>
  );
}

function Gaps({ id, title, instr, items }) {
  const { report } = useContext(WB);
  const opts = useMemo(() => items.map((it, i) => shuffle(it.o, id + i)), [items, id]);
  const [ans, setAns] = useState({});
  const [checked, setChecked] = useState(false);
  const all = items.every((_, i) => ans[i]);
  const score = items.filter((it, i) => ans[i] === it.a).length;

  return (
    <Act id={id} title={title} instr={instr || "Choose the correct word for each blank."}>
      {items.map((it, i) => (
        <div className="gap-row" key={i}>
          {it.pre && <span>{it.pre}</span>}
          <select className={checked ? (ans[i] === it.a ? "ok" : "bad") : ""} disabled={checked} value={ans[i] || ""} onChange={(e) => setAns({ ...ans, [i]: e.target.value })} aria-label={`Blank ${i + 1}`}>
            <option value="">…</option>
            {opts[i].map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
          {it.post && <span>{it.post}</span>}
          {checked && ans[i] === it.a && <span style={{ color: "var(--ok)" }}>✓</span>}
          {checked && ans[i] !== it.a && <span className="fb bad" style={{ margin: 0 }}>→ {it.a}</span>}
          {it.clue && <div className="clue">{it.clue}</div>}
        </div>
      ))}
      <div className="row" style={{ marginTop: 12, flexWrap: "wrap" }}>
        {!checked ? (
          <button className="btn" disabled={!all} onClick={() => { setChecked(true); report(id, score, items.length); }}>Check answers</button>
        ) : (
          <>
            <b>{score} / {items.length}</b>
            <button className="btn ghost sm" onClick={() => { setAns({}); setChecked(false); }}>Try again</button>
          </>
        )}
      </div>
    </Act>
  );
}

function Typed({ id, title, instr, items }) {
  const { report } = useContext(WB);
  const [ans, setAns] = useState({});
  const [checked, setChecked] = useState(false);
  const res = items.map((it, i) => judge(ans[i] || "", it.a));
  const score = res.filter((r) => r !== "bad").length;
  const all = items.every((_, i) => (ans[i] || "").trim());

  return (
    <Act id={id} title={title} instr={instr || "Type the answer. Watch the accents."}>
      {items.map((it, i) => (
        <div className="gap-row" key={i}>
          <span style={{ minWidth: 70 }}>{it.pre}</span>
          <input type="text" className={checked ? (res[i] === "bad" ? "bad" : "ok") : ""} disabled={checked} value={ans[i] || ""} onChange={(e) => setAns({ ...ans, [i]: e.target.value })} aria-label={`Answer ${i + 1}`} />
          {it.post && <span>{it.post}</span>}
          {checked && res[i] === "ok" && <span style={{ color: "var(--ok)" }}>✓</span>}
          {checked && res[i] === "accent" && <span className="fb" style={{ margin: 0, color: "#9a6b00" }}>Almost: mind the accent → {it.a[0]}</span>}
          {checked && res[i] === "bad" && <span className="fb bad" style={{ margin: 0 }}>→ {it.a[0]}</span>}
        </div>
      ))}
      <div className="row" style={{ marginTop: 12, flexWrap: "wrap" }}>
        {!checked ? (
          <button className="btn" disabled={!all} onClick={() => { setChecked(true); report(id, score, items.length); }}>Check answers</button>
        ) : (
          <>
            <b>{score} / {items.length}</b>
            <button className="btn ghost sm" onClick={() => { setAns({}); setChecked(false); }}>Try again</button>
          </>
        )}
      </div>
    </Act>
  );
}

function Choice({ id, title, instr, items, passage }) {
  const { report } = useContext(WB);
  const opts = useMemo(() => items.map((it, i) => shuffle(it.o, id + i)), [items, id]);
  const [i, setI] = useState(0);
  const [sel, setSel] = useState(null);
  const [score, setScore] = useState(0);
  const [fin, setFin] = useState(false);
  const it = items[i];

  const pick = (o) => {
    if (sel !== null) return;
    setSel(o);
    if (o === it.a) setScore((s) => s + 1);
    if (it.say) speak(it.say);
  };
  const next = () => {
    if (i + 1 < items.length) { setI(i + 1); setSel(null); }
    else { setFin(true); report(id, score, items.length); }
  };
  const reset = () => { setI(0); setSel(null); setScore(0); setFin(false); };

  return (
    <Act id={id} title={title} instr={instr}>
      {passage}
      {fin ? (
        <div>
          <b style={{ fontSize: 18 }}>{score} / {items.length}</b>
          <p className="sub">{score === items.length ? "Perfect. ¡Excelente!" : "Good work. Listen to each answer and try again."}</p>
          <button className="btn ghost sm" onClick={reset}>Try again</button>
        </div>
      ) : (
        <>
          <div className="sub" style={{ marginBottom: 6 }}>Question {i + 1} of {items.length}</div>
          <p style={{ fontSize: 18, margin: "4px 0 0" }}>{it.q}</p>
          <div className="opts">
            {opts[i].map((o) => (
              <button key={o} className={"chip " + (sel === null ? "" : o === it.a ? "ok" : o === sel ? "bad" : "")} disabled={sel !== null} onClick={() => pick(o)}>{o}</button>
            ))}
          </div>
          {sel !== null && (
            <>
              <div className={"fb " + (sel === it.a ? "ok" : "bad")}><b>{sel === it.a ? "Correct. " : "Not quite. "}</b>{it.why}</div>
              <div style={{ marginTop: 10 }}><button className="btn sm" onClick={next}>{i + 1 < items.length ? "Next" : "See score"}</button></div>
            </>
          )}
        </>
      )}
    </Act>
  );
}

function WordOrder({ id, title, instr, sentences }) {
  const { report } = useContext(WB);
  const [k, setK] = useState(0);
  const target = sentences[k];
  const words = useMemo(() => shuffle(target.split(" "), id + k), [target, id, k]);
  const [built, setBuilt] = useState([]);
  const [checked, setChecked] = useState(false);
  const [first, setFirst] = useState({});
  const [fin, setFin] = useState(false);
  const answer = built.map((b) => words[b]).join(" ");
  const right = answer === target;

  const check = () => {
    setChecked(true);
    if (first[k] === undefined) setFirst({ ...first, [k]: right });
    if (right) speak(target);
  };
  const next = () => {
    if (k + 1 < sentences.length) { setK(k + 1); setBuilt([]); setChecked(false); }
    else { setFin(true); report(id, Object.values(first).filter(Boolean).length, sentences.length); }
  };
  const reset = () => { setK(0); setBuilt([]); setChecked(false); setFirst({}); setFin(false); };

  return (
    <Act id={id} title={title} instr={instr || "Tap the words in the right order. Tap a word in your sentence to remove it."}>
      {fin ? (
        <div>
          <b style={{ fontSize: 18 }}>{Object.values(first).filter(Boolean).length} / {sentences.length} on the first try</b>
          <div style={{ marginTop: 8 }}><button className="btn ghost sm" onClick={reset}>Try again</button></div>
        </div>
      ) : (
        <>
          <div className="sub">Sentence {k + 1} of {sentences.length}</div>
          <div className="opts" style={{ minHeight: 52, border: "1.5px dashed var(--line)", borderRadius: 12, padding: 8 }}>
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
            {!checked && <button className="btn sm" disabled={built.length !== words.length} onClick={check}>Check</button>}
            {!checked && <button className="btn ghost sm" onClick={() => setBuilt([])}>Clear</button>}
            {checked && <button className="btn sm" onClick={next}>{k + 1 < sentences.length ? "Next sentence" : "See score"}</button>}
            {checked && <span className={"fb " + (right ? "ok" : "bad")} style={{ margin: 0 }}>{right ? "Correct. ¡Perfecto!" : `Not yet. Answer: ${target}`}</span>}
          </div>
        </>
      )}
    </Act>
  );
}

function OpenQA({ id, title, instr, items }) {
  const { report } = useContext(WB);
  const [txt, setTxt] = useState({});
  const [show, setShow] = useState({});
  const [ok, setOk] = useState({});
  const tick = (i) => {
    const n = { ...ok, [i]: !ok[i] };
    setOk(n);
    const c = Object.values(n).filter(Boolean).length;
    if (c === items.length) report(id, c, items.length, false);
  };
  return (
    <Act id={id} title={title} instr={instr || "Answer in Spanish, then compare with the model. Tick each one when you're happy with it."}>
      {items.map((it, i) => (
        <div key={i} style={{ padding: "10px 0", borderBottom: i < items.length - 1 ? "1px dashed var(--line)" : 0 }}>
          <b style={{ fontSize: 17 }}>{it.q}</b>
          <textarea value={txt[i] || ""} onChange={(e) => setTxt({ ...txt, [i]: e.target.value })} placeholder="Write your answer here…" aria-label={it.q} style={{ marginTop: 6 }} />
          <div className="row" style={{ flexWrap: "wrap", marginTop: 6 }}>
            <button className="btn ghost sm" onClick={() => setShow({ ...show, [i]: !show[i] })}>{show[i] ? "Hide model" : "Show model answer"}</button>
            <label className="check" style={{ margin: 0 }}>
              <input type="checkbox" checked={!!ok[i]} onChange={() => tick(i)} /> I answered it
            </label>
          </div>
          {show[i] && (
            <div className="note" style={{ marginTop: 8 }}>
              <b>Model:</b> {it.m} <Speak text={it.m} />
            </div>
          )}
        </div>
      ))}
    </Act>
  );
}

function Sort({ id, title, instr, cards, buckets }) {
  const { report } = useContext(WB);
  const order = useMemo(() => shuffle(cards.map((c) => c.t), id), [cards, id]);
  const [placed, setPlaced] = useState({});
  const [sel, setSel] = useState(null);
  const [miss, setMiss] = useState(0);
  const [flash, setFlash] = useState(null);
  const remaining = order.filter((t) => !placed[t]);

  const put = (b) => {
    if (!sel) return;
    const card = cards.find((c) => c.t === sel);
    if (card.b === b) {
      const np = { ...placed, [sel]: b };
      setPlaced(np);
      setSel(null);
      speak(card.v ? card.t.replace("___", card.v) : card.t);
      if (Object.keys(np).length === cards.length) report(id, Math.max(0, cards.length - miss), cards.length);
    } else {
      setMiss(miss + 1);
      setFlash(b);
      setTimeout(() => setFlash(null), 500);
    }
  };
  const reset = () => { setPlaced({}); setSel(null); setMiss(0); };
  const show = (c) => (c.v ? c.t.replace("___", c.v) : c.t);

  return (
    <Act id={id} title={title} instr={instr}>
      <div className="opts" style={{ minHeight: 44 }}>
        {remaining.map((t) => (
          <button key={t} className={"chip " + (sel === t ? "sel" : "")} onClick={() => setSel(t)}>{t}</button>
        ))}
        {remaining.length === 0 && (
          <span className="fb ok" style={{ margin: 0 }}>
            {miss === 0 ? "Perfect sort." : `Sorted, with ${miss} mistake${miss > 1 ? "s" : ""}.`}{" "}
            <button className="btn ghost sm" onClick={reset}>Try again</button>
          </span>
        )}
      </div>
      <div className="buckets">
        {buckets.map((b) => (
          <div key={b} className={"bucket " + (flash === b ? "flash" : "")} onClick={() => put(b)} role="button" tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && put(b)}>
            <h4>{b}</h4>
            {cards.filter((c) => placed[c.t] === b).map((c) => (
              <div className="placed" key={c.t}>{show(c)}</div>
            ))}
          </div>
        ))}
      </div>
    </Act>
  );
}

/* ------------------------- reference data ------------------------- */

const THINGS = [
  ["🔑", "la", "llave"], ["📱", "el", "celular"], ["👛", "la", "billetera"], ["⌚", "el", "reloj"],
  ["✏️", "el", "lápiz"], ["🖊️", "el", "bolígrafo"], ["📓", "el", "cuaderno"], ["📖", "el", "libro"],
  ["🎒", "la", "mochila"], ["☂️", "el", "paraguas"], ["🪑", "la", "silla"], ["🚪", "la", "puerta"],
  ["🪟", "la", "ventana"], ["💻", "la", "computadora"], ["📷", "la", "cámara"], ["👓", "los", "lentes"],
];
const SING = ["este", "esta", "ese", "esa"];
const PLUR = ["estos", "estas", "esos", "esas"];
const EL_LA = ["el", "la"];
const UN_UNA = ["un", "una"];
const NEAR = "Near · aquí";
const FAR = "Far · allí";

/* ------------------------- pages ------------------------- */

function Home({ go }) {
  const { results } = useContext(WB);
  const doneCount = ALL_IDS.filter((i) => results[i]).length;
  const scored = ALL_IDS.map((i) => results[i]).filter((r) => r && r.scored);
  const acc = scored.length ? Math.round((scored.reduce((a, r) => a + r.s, 0) / scored.reduce((a, r) => a + r.t, 0)) * 100) : null;
  return (
    <>
      <div className="hero" style={{ "--c": "#0B7A75", "--l": "#DDF3F1" }}>
        <div className="es">¿Qué es esto?</div>
        <div className="en">Tarea 2 · Workbook for Unit 2 · {ALL_IDS.length} activities</div>
      </div>

      <div className="hub">
        {SECS.map((s, i) => {
          const d = s.ids.filter((x) => results[x]).length;
          return (
            <button key={s.id} className="hub-t" style={{ "--c": s.c, "--l": s.l }} onClick={() => go(i + 1)} aria-label={`${s.es}: ${d} of ${s.ids.length} done`}>
              <span className="hub-e" aria-hidden="true">{s.e}</span>
              <span className="hub-es">{s.es}</span>
              <span className="hub-en">{s.en}</span>
              <span className="hub-p">{d} / {s.ids.length} done</span>
            </button>
          );
        })}
      </div>

      <div className="card" style={{ marginTop: 18 }}>
        <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
          <b>Your progress: {doneCount} / {ALL_IDS.length} activities</b>
          <b>{acc === null ? "Accuracy: –" : `Accuracy: ${acc}%`}</b>
        </div>
        <div className="bar" style={{ marginTop: 8 }}><i style={{ width: `${(doneCount / ALL_IDS.length) * 100}%` }} /></div>
      </div>

      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="note"><b>The four rules of Unit 2.</b> Learn the noun <b>with its article</b>. Make the noun <b>and</b> the article plural. <b>Este / ese</b> agree with the noun. <b>Está / están</b> say where it is.</div>
        <div className="trap"><b>Progress is kept while this page is open.</b> If you refresh, it starts again.</div>
      </div>
    </>
  );
}

function PObj() {
  const s = SECS[0];
  return (
    <>
      <Hero s={s} />
      <Ref s={s} title="Word bank (tap to hear)">
        <div className="grid g4">
          {THINGS.map(([e, a, n]) => (
            <button key={n} className="tile" onClick={() => speak(`${a} ${n}`)}>
              <div style={{ fontSize: 28 }}>{e}</div>
              <div><Art a={a} /> <b>{n}</b></div>
            </button>
          ))}
        </div>
      </Ref>

      <Match id="obj1" big title="Picture ↔ word" pairs={[["🔑", "la llave"], ["⌚", "el reloj"], ["🎒", "la mochila"], ["📖", "el libro"], ["🪑", "la silla"], ["📱", "el celular"], ["✏️", "el lápiz"], ["🚪", "la puerta"]]} />
      <Typed
        id="obj2"
        title="Write the word"
        instr="Look at the picture and type the word with its article."
        items={[
          { pre: "🔑", a: ["la llave"] },
          { pre: "⌚", a: ["el reloj"] },
          { pre: "🎒", a: ["la mochila"] },
          { pre: "📖", a: ["el libro"] },
          { pre: "☂️", a: ["el paraguas"] },
          { pre: "💻", a: ["la computadora", "el computador"] },
        ]}
      />
      <Match id="obj3" title="Spanish ↔ English" pairs={[["llave", "key"], ["billetera", "wallet"], ["reloj", "watch"], ["lápiz", "pencil"], ["bolígrafo", "pen"], ["cuaderno", "notebook"], ["paraguas", "umbrella"], ["ventana", "window"]]} />
      <Choice
        id="obj4"
        title="What is it?"
        items={[
          { q: "🪑 ¿Qué es?", o: ["Es una silla.", "Es un silla.", "Es una puerta."], a: "Es una silla.", why: "La silla → una silla.", say: "Es una silla" },
          { q: "📓 ¿Qué es?", o: ["Es un cuaderno.", "Es una cuaderno.", "Es un libro."], a: "Es un cuaderno.", why: "El cuaderno → un cuaderno.", say: "Es un cuaderno" },
          { q: "🪟 ¿Qué es?", o: ["Es una ventana.", "Es un ventana.", "Es una puerta."], a: "Es una ventana.", why: "La ventana → una ventana.", say: "Es una ventana" },
          { q: "👓 ¿Qué son?", o: ["Son lentes.", "Es lentes.", "Son un lente."], a: "Son lentes.", why: "Lentes is plural → son.", say: "Son lentes" },
          { q: "☂️ ¿Qué es?", o: ["Es un paraguas.", "Es una paraguas.", "Son paraguas."], a: "Es un paraguas.", why: "El paraguas is masculine: un paraguas.", say: "Es un paraguas" },
        ]}
      />
      <OpenQA
        id="obj5"
        title="Around you"
        items={[
          { q: "Look around you. Name three objects with their article.", m: "La mesa, el celular, la silla." },
          { q: "¿Cómo se dice “wallet” en español?", m: "Se dice “billetera”: la billetera." },
          { q: "¿Qué es esto? (hold up any object)", m: "Es un / una ___." },
        ]}
      />
      <Teacher>Bring a bag of 10 real objects. She pulls one out and says the word with the article before putting it down. Penalize a bare noun ("llave") gently: ask "¿La llave o el llave?".</Teacher>
    </>
  );
}

function PArt() {
  const s = SECS[1];
  const cards = [
    ["llave", "la"], ["reloj", "el"], ["mochila", "la"], ["libro", "el"], ["lápiz", "el"],
    ["ventana", "la"], ["celular", "el"], ["silla", "la"], ["cuaderno", "el"], ["puerta", "la"],
  ].map(([n, a]) => ({ t: `___ ${n}`, b: a, v: a }));
  return (
    <>
      <Hero s={s} />
      <Ref s={s} title="Quick reference">
        <table>
          <thead><tr><th></th><th>masculine</th><th>feminine</th></tr></thead>
          <tbody>
            <tr><td>the</td><td><Art a="el" /> libro</td><td><Art a="la" /> mochila</td></tr>
            <tr><td>a / an</td><td><b>un</b> libro</td><td><b>una</b> mochila</td></tr>
          </tbody>
        </table>
        <div className="note" style={{ marginTop: 10 }}>Usually: <b>-o</b> → masculine, <b>-a</b> → feminine. Other endings (reloj, lápiz, llave, paraguas) must be memorized with their article.</div>
      </Ref>

      <Sort id="art1" title="El or la?" instr="Tap a noun, then tap the box with the right article." cards={cards} buckets={EL_LA} />
      <Gaps
        id="art2"
        title="Un or una?"
        items={[
          { pre: "Es", post: "reloj.", a: "un", o: UN_UNA },
          { pre: "Es", post: "ventana.", a: "una", o: UN_UNA },
          { pre: "Es", post: "cuaderno.", a: "un", o: UN_UNA },
          { pre: "Es", post: "computadora.", a: "una", o: UN_UNA },
          { pre: "Es", post: "paraguas.", a: "un", o: UN_UNA },
          { pre: "Es", post: "cámara.", a: "una", o: UN_UNA },
          { pre: "Es", post: "bolígrafo.", a: "un", o: UN_UNA },
          { pre: "Es", post: "billetera.", a: "una", o: UN_UNA },
        ]}
      />
      <Choice
        id="art3"
        title="Rules and traps"
        items={[
          { q: "Which ending usually means MASCULINE?", o: ["-o", "-a", "-e"], a: "-o", why: "-o → masculine (el libro). -a → feminine (la mochila)." },
          { q: "'Llave' ends in -e. What do you do?", o: ["Memorize it as 'la llave'", "Always use 'el'", "Guess"], a: "Memorize it as 'la llave'", why: "Other endings have no rule. Learn the noun with its article." },
          { q: "Which one is correct?", o: ["la mochila", "el mochila", "la mochilo"], a: "la mochila", why: "Mochila ends in -a → la mochila.", say: "la mochila" },
          { q: "How do you say 'a pencil'?", o: ["un lápiz", "una lápiz", "uno lápiz"], a: "un lápiz", why: "El lápiz is masculine → un lápiz. Before a noun it's 'un', not 'uno'.", say: "un lápiz" },
        ]}
      />
      <WordOrder id="art4" title="Build the sentence" sentences={["Es un cuaderno", "Es una ventana", "¿Qué es esto?", "Es un paraguas"]} />
      <Teacher>Colors help: blue = el, pink = la. Withdraw the colors after a few sessions. Don't look for logic in the gender of objects.</Teacher>
    </>
  );
}

function PPlu() {
  const s = SECS[2];
  return (
    <>
      <Hero s={s} />
      <Ref s={s} title="Quick reference">
        <div className="grid g2">
          <table>
            <tbody>
              <tr><td>ends in a <b>vowel</b></td><td>+ <b>s</b></td><td>llave → llaves</td></tr>
              <tr><td>ends in a <b>consonant</b></td><td>+ <b>es</b></td><td>reloj → relojes</td></tr>
              <tr><td>ends in <b>-z</b></td><td><b>z → ces</b></td><td>lápiz → lápices</td></tr>
              <tr><td>ends in <b>-s</b></td><td>no change</td><td>paraguas → paraguas</td></tr>
            </tbody>
          </table>
          <table>
            <thead><tr><th></th><th>singular</th><th>plural</th></tr></thead>
            <tbody>
              <tr><td>the</td><td>el · la</td><td>los · las</td></tr>
              <tr><td>a / some</td><td>un · una</td><td>unos · unas</td></tr>
            </tbody>
          </table>
        </div>
      </Ref>

      <Typed
        id="plu1"
        title="Write the plural"
        instr="Include the article. Watch the accents and the spelling changes."
        items={[
          { pre: "la llave →", a: ["las llaves"] },
          { pre: "el reloj →", a: ["los relojes"] },
          { pre: "el lápiz →", a: ["los lápices"] },
          { pre: "el paraguas →", a: ["los paraguas"] },
          { pre: "la mochila →", a: ["las mochilas"] },
          { pre: "el libro →", a: ["los libros"] },
          { pre: "un cuaderno →", a: ["unos cuadernos"] },
        ]}
      />
      <Gaps
        id="plu2"
        title="Los, las, unos or unas?"
        items={[
          { post: "relojes.", a: "los", o: ["los", "las"] },
          { post: "mochilas.", a: "las", o: ["los", "las"] },
          { post: "lápices.", a: "los", o: ["los", "las"] },
          { post: "ventanas.", a: "las", o: ["los", "las"] },
          { pre: "Son", post: "libros.", a: "unos", o: ["unos", "unas"] },
          { pre: "Son", post: "sillas.", a: "unas", o: ["unos", "unas"] },
          { pre: "Son", post: "paraguas.", a: "unos", o: ["unos", "unas"] },
          { pre: "Son", post: "llaves.", a: "unas", o: ["unos", "unas"] },
        ]}
      />
      <Match id="plu3" title="Singular ↔ plural" pairs={[["llave", "llaves"], ["reloj", "relojes"], ["lápiz", "lápices"], ["paraguas", "paraguas (same)"], ["cuaderno", "cuadernos"], ["ventana", "ventanas"]]} />
      <Choice
        id="plu4"
        title="¿Qué son?"
        items={[
          { q: "📱📱 ¿Qué son?", o: ["Son celulares.", "Son celulars.", "Es celulares."], a: "Son celulares.", why: "Ends in -r (consonant) → +es.", say: "Son celulares" },
          { q: "🪑🪑🪑 ¿Qué son?", o: ["Son sillas.", "Son silles.", "Es sillas."], a: "Son sillas.", why: "Ends in a vowel → +s.", say: "Son sillas" },
          { q: "☂️☂️ ¿Qué son?", o: ["Son paraguas.", "Son paraguases.", "Es paraguas."], a: "Son paraguas.", why: "Already ends in -s: no change.", say: "Son paraguas" },
          { q: "⌚⌚ ¿Qué son?", o: ["Son relojes.", "Son relojs.", "Es relojes."], a: "Son relojes.", why: "Consonant → +es.", say: "Son relojes" },
          { q: "✏️✏️ ¿Qué son?", o: ["Son lápices.", "Son lápizes.", "Son lápiz."], a: "Son lápices.", why: "z becomes c before -es.", say: "Son lápices" },
        ]}
      />
      <WordOrder id="plu5" title="Build the sentence" sentences={["Son tres llaves", "Son dos libros", "Son lápices", "¿Qué son esos?"]} />
      <Teacher>The two classic errors are "las llave" (noun not pluralized) and "los relojs". Practice by counting real objects with numbers 1–10: "una llave, dos llaves, tres llaves…".</Teacher>
    </>
  );
}

function PDem() {
  const s = SECS[3];
  return (
    <>
      <Hero s={s} />
      <Ref s={s} title="Quick reference">
        <table>
          <thead><tr><th></th><th>this (near)</th><th>that (far)</th></tr></thead>
          <tbody>
            <tr><td>masc.</td><td><b>este</b> reloj</td><td><b>ese</b> reloj</td></tr>
            <tr><td>fem.</td><td><b>esta</b> llave</td><td><b>esa</b> llave</td></tr>
            <tr><td>masc. pl.</td><td><b>estos</b> libros</td><td><b>esos</b> libros</td></tr>
            <tr><td>fem. pl.</td><td><b>estas</b> llaves</td><td><b>esas</b> llaves</td></tr>
          </tbody>
        </table>
        <div className="note" style={{ marginTop: 10 }}><b>Esto / eso</b> have no noun and never change: ¿Qué es <b>esto</b>? ¿Qué es <b>eso</b>?</div>
      </Ref>

      <Gaps
        id="dem1"
        title="Este, esta, estos, estas…"
        instr="Read the clue (near or far, one or two) and choose the word."
        items={[
          { post: "llave.", clue: "Near you, one.", a: "esta", o: SING },
          { post: "reloj.", clue: "Far from you, one.", a: "ese", o: SING },
          { post: "mochila.", clue: "Far from you, one.", a: "esa", o: SING },
          { post: "lápiz.", clue: "Near you, one.", a: "este", o: SING },
          { post: "libros.", clue: "Near you, two.", a: "estos", o: PLUR },
          { post: "llaves.", clue: "Far from you, two.", a: "esas", o: PLUR },
          { post: "cuadernos.", clue: "Far from you, two.", a: "esos", o: PLUR },
          { post: "sillas.", clue: "Near you, two.", a: "estas", o: PLUR },
        ]}
      />
      <Sort
        id="dem2"
        title="Near or far?"
        instr="Tap the phrase, then tap the box where the object is."
        cards={[
          { t: "Esta llave", b: NEAR }, { t: "Ese reloj", b: FAR }, { t: "Estos libros", b: NEAR }, { t: "Esas mochilas", b: FAR },
          { t: "Este lápiz", b: NEAR }, { t: "Esos cuadernos", b: FAR }, { t: "Estas sillas", b: NEAR }, { t: "Esa ventana", b: FAR },
        ]}
        buckets={[NEAR, FAR]}
      />
      <Choice
        id="dem3"
        title="Choose the best answer"
        items={[
          { q: "You don't know the word. You ask:", o: ["¿Qué es esto?", "¿Qué es este?", "¿Qué es esta?"], a: "¿Qué es esto?", why: "No noun → esto.", say: "¿Qué es esto?" },
          { q: "Which one goes with a noun?", o: ["esta llave", "esto llave", "eso llave"], a: "esta llave", why: "Esto/eso never take a noun.", say: "esta llave" },
          { q: "Pointing far away at a key (la llave):", o: ["esa llave", "ese llave", "esta llave"], a: "esa llave", why: "Far + feminine → esa.", say: "esa llave" },
          { q: "Near you, several books (masculine):", o: ["estos libros", "estas libros", "esos libros"], a: "estos libros", why: "Near + masculine plural → estos.", say: "estos libros" },
          { q: "'Eso' means…", o: ["that (far, a thing without a name)", "this (near, a thing without a name)", "those keys"], a: "that (far, a thing without a name)", why: "Eso = that.", say: "eso" },
        ]}
      />
      <Match id="dem4" title="Phrase ↔ meaning" pairs={[["esta llave", "this key (near)"], ["ese reloj", "that watch (far)"], ["estos libros", "these books (near)"], ["esas mochilas", "those backpacks (far)"], ["esto", "this (a thing without a name)"], ["eso", "that (a thing without a name)"]]} />
      <WordOrder id="dem5" title="Build the sentence" sentences={["Esta es una mochila", "Esos son libros", "¿Qué es eso?", "Este es un reloj"]} />
      <Teacher>Use TPR: touch the object for "esto", point across the room for "eso". Keep the agreeing forms at recognition level in Intro. The focus is "esto/eso + Es un…".</Teacher>
    </>
  );
}

function PPre() {
  const s = SECS[4];
  const phrases = [
    ["¿Qué es esto?", "What's this?"], ["¿Qué son estos?", "What are these?"], ["¿Cómo se dice “key” en español?", "How do you say 'key' in Spanish?"],
    ["Se dice “llave”.", "You say 'llave'."], ["¿Cómo se escribe?", "How do you spell it?"], ["¿Qué significa “paraguas”?", "What does 'paraguas' mean?"],
    ["No entiendo.", "I don't understand."], ["Más despacio, por favor.", "Slower, please."],
  ];
  return (
    <>
      <Hero s={s} />
      <Ref s={s} title="Classroom phrases (tap to hear)">
        <div className="grid g2">
          {phrases.map(([es, en]) => (
            <button key={es} className="tile" style={{ textAlign: "left" }} onClick={() => speak(es)}>
              <b>{es}</b> 🔊
              <div className="sub" style={{ margin: 0 }}>{en}</div>
            </button>
          ))}
        </div>
      </Ref>

      <Match
        id="pre1"
        title="Question ↔ answer"
        pairs={[
          ["¿Qué es esto?", "Es una llave."],
          ["¿Qué son estos?", "Son lápices."],
          ["¿Cómo se dice “wallet”?", "Se dice “billetera”."],
          ["¿Cómo se escribe?", "L-L-A-V-E."],
          ["¿Qué significa “paraguas”?", "Significa “umbrella”."],
          ["¿Dónde está el celular?", "Está en la mochila."],
        ]}
      />
      <Choice
        id="pre2"
        title="Choose the best answer"
        items={[
          { q: "¿Qué es esto? (you hold a watch)", o: ["Es un reloj.", "Son relojes.", "Está en la mesa."], a: "Es un reloj.", why: "One thing → es + un/una.", say: "Es un reloj" },
          { q: "¿Qué son estos? (three keys)", o: ["Son llaves.", "Es una llave.", "Es llaves."], a: "Son llaves.", why: "Several things → son + plural noun.", say: "Son llaves" },
          { q: "¿Cómo se dice “key” en español?", o: ["Se dice “llave”.", "Es una llave en español.", "Se escribe llave."], a: "Se dice “llave”.", why: "¿Cómo se dice…? → Se dice…", say: "Se dice llave" },
          { q: "You didn't understand. You say…", o: ["No entiendo.", "No sé.", "De nada."], a: "No entiendo.", why: "No entiendo = I don't understand. (No sé = I don't know.)", say: "No entiendo" },
          { q: "¿Dónde está mi celular?", o: ["Está en la mochila.", "Es un celular.", "Son celulares."], a: "Está en la mochila.", why: "Where → está en…", say: "Está en la mochila" },
        ]}
      />
      <WordOrder id="pre3" title="Build the question" sentences={["¿Cómo se escribe?", "Se dice paraguas", "¿Qué significa paraguas?", "No entiendo"]} />
      <OpenQA
        id="pre4"
        title="Ask for help"
        instr="Write what you would say. Then compare with the model."
        items={[
          { q: "Ask your partner what an object is.", m: "¿Qué es esto?" },
          { q: "Ask how to say “umbrella” in Spanish.", m: "¿Cómo se dice “umbrella” en español?" },
          { q: "Ask how to spell it.", m: "¿Cómo se escribe?" },
          { q: "Say you don't understand and ask for it slower.", m: "No entiendo. Más despacio, por favor." },
        ]}
      />
      <Teacher>Make this a classroom rule: she may only ask for help in Spanish. Put the phrases on a card on the table. Notice that "se dice" and "se escribe" use the same pattern (se + verb).</Teacher>
    </>
  );
}

function PLoc() {
  const s = SECS[5];
  return (
    <>
      <Hero s={s} />
      <Ref s={s} title="Quick reference">
        <div className="grid g3">
          <div className="note"><b>¿Dónde está el celular?</b><br />El celular <b>está</b> en la mochila.</div>
          <div className="note"><b>¿Dónde están los lentes?</b><br />Los lentes <b>están</b> en la silla.</div>
          <div className="note">Location always uses <b>estar</b> (not ser): never "¿Dónde es…?".</div>
        </div>
        <div className="opts">
          {["en la mesa", "en la silla", "en la mochila", "aquí", "allí"].map((p) => <button key={p} className="chip" onClick={() => speak(p)}>🔊 {p}</button>)}
        </div>
      </Ref>

      <Match
        id="loc1"
        title="What do you say when…?"
        pairs={[
          ["You don't know a word", "¿Cómo se dice…?"],
          ["You want it spelled", "¿Cómo se escribe?"],
          ["You want the meaning", "¿Qué significa…?"],
          ["You didn't understand", "No entiendo."],
          ["They talk too fast", "Más despacio, por favor."],
          ["You missed it", "¿Puedes repetir, por favor?"],
        ]}
      />
      <Gaps
        id="loc2"
        title="Está or están?"
        items={[
          { pre: "El celular", post: "en la mochila.", a: "está", o: ["está", "están", "es"] },
          { pre: "Los lentes", post: "en la silla.", a: "están", o: ["está", "están", "son"] },
          { pre: "La llave", post: "en la mesa.", a: "está", o: ["está", "están", "es"] },
          { pre: "Los libros", post: "en la mochila.", a: "están", o: ["está", "están", "son"] },
          { pre: "¿Dónde", post: "mi reloj?", a: "está", o: ["está", "están", "es"] },
          { pre: "¿Dónde", post: "las llaves?", a: "están", o: ["está", "están", "son"] },
        ]}
      />
      <Choice
        id="loc3"
        title="Say where it is"
        items={[
          { q: "The key is on the table. ¿Dónde está la llave?", o: ["La llave está en la mesa.", "La llave es en la mesa.", "La llave están en la mesa."], a: "La llave está en la mesa.", why: "Location → está.", say: "La llave está en la mesa" },
          { q: "The glasses are in the backpack. ¿Dónde están los lentes?", o: ["Los lentes están en la mochila.", "Los lentes está en la mochila.", "Los lentes son en la mochila."], a: "Los lentes están en la mochila.", why: "Plural → están.", say: "Los lentes están en la mochila" },
          { q: "The pen is on the chair. ¿Dónde está el bolígrafo?", o: ["El bolígrafo está en la silla.", "El bolígrafo es en la silla.", "El bolígrafo están en la silla."], a: "El bolígrafo está en la silla.", why: "One thing → está.", say: "El bolígrafo está en la silla" },
          { q: "The books are on the table. ¿Dónde están los libros?", o: ["Los libros están en la mesa.", "Los libros está en la mesa.", "Los libros es en la mesa."], a: "Los libros están en la mesa.", why: "Several things → están.", say: "Los libros están en la mesa" },
        ]}
      />
      <WordOrder id="loc4" title="Build the sentence" sentences={["La llave está en la mesa", "Los lentes están en la silla", "¿Dónde está mi celular?", "Está en la mochila"]} />
      <OpenQA
        id="loc5"
        title="Where is it?"
        items={[
          { q: "¿Dónde está tu celular ahora?", m: "Está en la mesa. / Está en la mochila." },
          { q: "¿Dónde están las llaves de la casa?", m: "Están en la mesa." },
          { q: "Say where two objects near you are.", m: "El libro está en la mesa. Los lentes están en la silla." },
        ]}
      />
      <Teacher>This section revisits the ser/estar workbook: location = estar. Hide an object in the room and let her ask "¿Está en la silla?" until she finds it.</Teacher>
    </>
  );
}

function PPro() {
  const s = SECS[6];
  const stress = [
    ["llave", ["lla", "ve"], "lla"], ["mochila", ["mo", "chi", "la"], "chi"], ["reloj", ["re", "loj"], "loj"],
    ["lápiz", ["lá", "piz"], "lá"], ["cámara", ["cá", "ma", "ra"], "cá"], ["celular", ["ce", "lu", "lar"], "lar"],
    ["computadora", ["com", "pu", "ta", "do", "ra"], "do"],
  ];
  return (
    <>
      <Hero s={s} />
      <Ref s={s} title="Quick reference">
        <div className="grid g3">
          <div className="note"><b>Ends in vowel, -n, -s</b><br />stress the second-to-last: LLA-ve, mo-CHI-la</div>
          <div className="note"><b>Ends in another consonant</b><br />stress the last: re-LOJ, ce-lu-LAR</div>
          <div className="note"><b>Written accent</b><br />that syllable is loud: LÁ-piz, CÁ-ma-ra</div>
        </div>
        <div className="grid g3" style={{ marginTop: 12 }}>
          <div className="note"><b>c + a / o / u = k</b><br />c + e / i = s</div>
          <div className="note"><b>g + a / o / u = hard g</b><br />g + e / i = like j</div>
          <div className="note"><b>que, qui, gue, gui</b><br />the u is silent</div>
        </div>
      </Ref>

      <Choice
        id="pro1"
        title="Which syllable is stressed?"
        items={stress.map(([w, syl, a]) => ({
          q: `Where is the stress in "${w}"?`,
          o: syl,
          a,
          why: `${syl.join("-")}: the stressed syllable is "${a}".`,
          say: w,
        }))}
      />
      <Sort
        id="pro2"
        title="Sort the c"
        instr="Tap a word, then tap the sound the c makes."
        cards={[
          { t: "casa", b: "k sound" }, { t: "cena", b: "s sound" }, { t: "cuaderno", b: "k sound" }, { t: "cine", b: "s sound" },
          { t: "computadora", b: "k sound" }, { t: "celular", b: "s sound" }, { t: "cámara", b: "k sound" }, { t: "cielo", b: "s sound" },
        ]}
        buckets={["k sound", "s sound"]}
      />
      <Sort
        id="pro3"
        title="Sort the g"
        instr="Tap a word, then tap the sound the g makes."
        cards={[
          { t: "gato", b: "hard g" }, { t: "gente", b: "like j" }, { t: "guitarra", b: "hard g" }, { t: "gimnasio", b: "like j" },
          { t: "gusto", b: "hard g" }, { t: "gigante", b: "like j" }, { t: "gorro", b: "hard g" }, { t: "general", b: "like j" },
        ]}
        buckets={["hard g", "like j"]}
      />
      <Choice
        id="pro4"
        title="The silent u"
        items={[
          { q: "In 'guitarra', the u is…", o: ["silent", "pronounced 'oo'"], a: "silent", why: "gui = 'gi' (hard g). The u is silent.", say: "guitarra" },
          { q: "In 'queso', the u is…", o: ["silent", "pronounced 'oo'"], a: "silent", why: "que = 'ke'.", say: "queso" },
          { q: "In 'cuaderno', the u is…", o: ["pronounced", "silent"], a: "pronounced", why: "cua = 'kwa'. Here the u is a real sound.", say: "cuaderno" },
        ]}
      />
      <OpenQA
        id="pro5"
        title="Read aloud"
        instr="Read each sentence aloud three times, then listen to the model. Tick it when it feels easy."
        items={[
          { q: "«El reloj está en la mochila.»", m: "El reloj está en la mochila." },
          { q: "«Esas llaves son de la casa.»", m: "Esas llaves son de la casa." },
          { q: "«¿Cómo se escribe guitarra?»", m: "¿Cómo se escribe guitarra?" },
        ]}
      />
      <Teacher>Clap the stressed syllable. For the c and g rules, a mnemonic: "e and i soften it". Don't expect perfect pronunciation at Intro: aim for understandable.</Teacher>
    </>
  );
}

function PFin() {
  const s = SECS[7];
  const text = "Hola, soy Diego. Esta es la mesa de la casa. Las llaves y el reloj están en la mesa. Mi celular está en la mochila. Los lentes de Emily están en la silla. Esos son los cuadernos. ¿Qué es esto? Es un paraguas.";
  const passage = (
    <div className="note" style={{ marginBottom: 12, fontSize: 16 }}>
      <div className="row" style={{ alignItems: "flex-start" }}>
        <div>{text}</div>
        <Speak text={text} />
      </div>
    </div>
  );
  return (
    <>
      <Hero s={s} />
      <Choice
        id="fin1"
        title="Reading"
        instr="Read (or listen to) the text, then answer."
        passage={passage}
        items={[
          { q: "¿Dónde están las llaves?", o: ["En la mesa", "En la mochila", "En la silla"], a: "En la mesa", why: "'Las llaves y el reloj están en la mesa.'" },
          { q: "¿Dónde está el celular?", o: ["En la mochila", "En la mesa", "En la silla"], a: "En la mochila", why: "'Mi celular está en la mochila.'" },
          { q: "¿Qué está en la silla?", o: ["Los lentes", "Las llaves", "El reloj"], a: "Los lentes", why: "'Los lentes de Emily están en la silla.'" },
          { q: "¿Qué son esos?", o: ["Cuadernos", "Llaves", "Lentes"], a: "Cuadernos", why: "'Esos son los cuadernos.'" },
          { q: "¿Qué es esto?", o: ["Un paraguas", "Un reloj", "Una mochila"], a: "Un paraguas", why: "'Es un paraguas.'" },
        ]}
      />
      <Choice
        id="fin2"
        title="Mixed review"
        items={[
          { q: "___ llave (the key)", o: ["La", "El", "Los"], a: "La", why: "Llave is feminine.", say: "la llave" },
          { q: "Son ___. (two pencils)", o: ["lápices", "lápizes", "lápiz"], a: "lápices", why: "z → c + es.", say: "lápices" },
          { q: "(far, two) ___ libros", o: ["esos", "estos", "esas"], a: "esos", why: "Far + masculine plural → esos.", say: "esos libros" },
          { q: "¿Qué es esto? (an umbrella)", o: ["Es un paraguas.", "Es una paraguas.", "Son paraguas."], a: "Es un paraguas.", why: "El paraguas → un paraguas.", say: "Es un paraguas" },
          { q: "¿Dónde ___ los lentes?", o: ["están", "está", "son"], a: "están", why: "Location + plural → están.", say: "¿Dónde están los lentes?" },
          { q: "How do you ask 'How do you spell it?'", o: ["¿Cómo se escribe?", "¿Cómo se dice?", "¿Qué es esto?"], a: "¿Cómo se escribe?", why: "Escribir = to write.", say: "¿Cómo se escribe?" },
        ]}
      />
      <WordOrder id="fin3" title="Build the sentence" sentences={["Esas llaves están en la mesa", "¿Dónde está el reloj?", "Son unos cuadernos", "Este es un paraguas"]} />
      <OpenQA
        id="fin4"
        title="Your turn"
        items={[
          { q: "¿Qué es esto? Hold up three objects and answer.", m: "Es un celular. Es una llave. Es un libro." },
          { q: "Say the plural of: la llave, el reloj, el lápiz.", m: "Las llaves, los relojes, los lápices." },
          { q: "¿Dónde está tu celular?", m: "Está en la mesa." },
          { q: "Record a 30-second voice note: name four objects and say where they are.", m: "Esto es una llave. Está en la mesa. Esos son mis lentes. Están en la silla…" },
        ]}
      />
      <Teacher>Final task: she names 6 objects with article, makes 3 plurals, and says where two objects are. Feedback on two things only: the article/gender and the plural endings.</Teacher>
    </>
  );
}

/* ------------------------- app shell ------------------------- */

export default function App() {
  const [page, setPage] = useState(0);
  const [teacher, setTeacher] = useState(false);
  const [results, setResults] = useState({});
  const report = (id, s, t, scored = true) => setResults((r) => ({ ...r, [id]: { s, t, scored } }));

  const go = (n) => {
    setPage(Math.max(0, Math.min(8, n)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pages = [
    { t: "Home", c: "#0E2A2F", node: <Home go={go} /> },
    { t: SECS[0].es, c: SECS[0].c, node: <PObj /> },
    { t: SECS[1].es, c: SECS[1].c, node: <PArt /> },
    { t: SECS[2].es, c: SECS[2].c, node: <PPlu /> },
    { t: SECS[3].es, c: SECS[3].c, node: <PDem /> },
    { t: SECS[4].es, c: SECS[4].c, node: <PPre /> },
    { t: SECS[5].es, c: SECS[5].c, node: <PLoc /> },
    { t: SECS[6].es, c: SECS[6].c, node: <PPro /> },
    { t: SECS[7].es, c: SECS[7].c, node: <PFin /> },
  ];

  const doneCount = ALL_IDS.filter((i) => results[i]).length;

  return (
    <WB.Provider value={{ results, report, teacher }}>
      <div className="app">
        <style>{CSS}</style>
        <div className="top">
          <div className="top-in">
            <div className="brand">Tarea 2 · ¿Qué es esto?</div>
            <div className="bar" aria-label="Overall progress"><i style={{ width: `${(doneCount / ALL_IDS.length) * 100}%` }} /></div>
            <span style={{ fontSize: 13, color: "var(--soft)" }}>{doneCount} / {ALL_IDS.length}</span>
            <button className={"toggle " + (teacher ? "on" : "")} onClick={() => setTeacher(!teacher)}>{teacher ? "Teacher mode: on" : "Teacher mode"}</button>
          </div>
        </div>

        <div className="wrap" key={page}>{pages[page].node}</div>

        <div className="nav">
          <div className="nav-in">
            <button className="btn ghost" onClick={() => go(page - 1)} disabled={page === 0}>← Back</button>
            <div className="dots">
              {pages.map((p, i) => (
                <button key={p.t} className={"dot " + (i === page ? "cur" : "")} style={{ background: p.c }} onClick={() => go(i)} aria-label={`Go to ${p.t}`} title={p.t} />
              ))}
            </div>
            <button className="btn" onClick={() => go(page + 1)} disabled={page === 8}>Next →</button>
          </div>
        </div>
      </div>
    </WB.Provider>
  );
}