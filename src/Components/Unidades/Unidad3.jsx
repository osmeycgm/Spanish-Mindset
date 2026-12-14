import React, { useState, useMemo } from "react";

/* =====================================================================
   SPANISH FOR ENGLISH SPEAKERS — UNIT 3: "¿De dónde eres?"
   Modeled on Interchange Intro, Unit 3 ("Where are you from?"):
   cities and countries · nationalities and languages · the verb "be"
   (statements, negatives, yes/no questions, short answers, Wh-questions)
   · numbers 11–103 and ages · describing people · board game.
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

const U20 = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
const TENS = { 3: "treinta", 4: "cuarenta", 5: "cincuenta", 6: "sesenta", 7: "setenta", 8: "ochenta", 9: "noventa" };
function numToEs(n) {
  if (n < 30) return U20[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? " y " + U20[n % 10] : "");
  if (n === 100) return "cien";
  if (n <= 103) return "ciento " + U20[n - 100];
  return "";
}

/* ------------------------- data ------------------------- */

const COUNTRIES = [
  { k: "us", name: "Estados Unidos", m: "estadounidense", f: "estadounidense", lang: "el inglés" },
  { k: "mx", name: "México", m: "mexicano", f: "mexicana", lang: "el español" },
  { k: "co", name: "Colombia", m: "colombiano", f: "colombiana", lang: "el español" },
  { k: "ve", name: "Venezuela", m: "venezolano", f: "venezolana", lang: "el español" },
  { k: "pe", name: "Perú", m: "peruano", f: "peruana", lang: "el español" },
  { k: "cl", name: "Chile", m: "chileno", f: "chilena", lang: "el español" },
  { k: "ar", name: "Argentina", m: "argentino", f: "argentina", lang: "el español" },
  { k: "es", name: "España", m: "español", f: "española", lang: "el español" },
  { k: "br", name: "Brasil", m: "brasileño", f: "brasileña", lang: "el portugués" },
  { k: "ca", name: "Canadá", m: "canadiense", f: "canadiense", lang: "el inglés y el francés" },
  { k: "fr", name: "Francia", m: "francés", f: "francesa", lang: "el francés" },
  { k: "de", name: "Alemania", m: "alemán", f: "alemana", lang: "el alemán" },
  { k: "jp", name: "Japón", m: "japonés", f: "japonesa", lang: "el japonés" },
  { k: "cn", name: "China", m: "chino", f: "china", lang: "el chino" },
];
const byK = (k) => COUNTRIES.find((c) => c.k === k) || COUNTRIES[0];
const nat = (c, g) => (g === "f" ? c.f : c.m);

const STRESS = [
  ["Chile", ["Chi", "le"], 0], ["México", ["Mé", "xi", "co"], 0], ["Perú", ["Pe", "rú"], 1],
  ["Colombia", ["Co", "lom", "bia"], 1], ["Argentina", ["Ar", "gen", "ti", "na"], 2],
  ["Venezuela", ["Ve", "ne", "zue", "la"], 2], ["Canadá", ["Ca", "na", "dá"], 2],
  ["español", ["es", "pa", "ñol"], 2], ["francés", ["fran", "cés"], 1], ["mexicano", ["me", "xi", "ca", "no"], 2],
  ["estadounidense", ["es", "ta", "dou", "ni", "den", "se"], 4], ["chileno", ["chi", "le", "no"], 1],
];

const SQUARES = [
  { q: "Start! Roll the dice.", m: "" },
  { q: "¿Cómo te llamas?", m: "Me llamo ___." },
  { q: "¿De dónde eres?", m: "Soy de ___. Soy ___." },
  { q: "¿Eres de Canadá? (Answer truthfully.)", m: "No, no soy de Canadá. Soy de ___." },
  { q: "¿Cuántos años tienes?", m: "Tengo ___ años." },
  { q: "Count aloud from 20 to 30.", m: "Veinte, veintiuno, veintidós, veintitrés, veinticuatro, veinticinco, veintiséis, veintisiete, veintiocho, veintinueve, treinta." },
  { q: "¿Tu primera lengua es el español?", m: "No, mi primera lengua es el inglés." },
  { q: "¿De dónde es tu esposo?", m: "Mi esposo es de ___. Es ___." },
  { q: "¿Cómo eres? Use two adjectives.", m: "Soy paciente y divertida." },
  { q: "¿De dónde es Shakira?", m: "Shakira es de Colombia. Es colombiana." },
  { q: "¿Cuántos años tiene tu mejor amigo?", m: "Mi mejor amigo tiene ___ años." },
  { q: "¿Cómo es tu mejor amigo?", m: "Es alto y muy simpático." },
  { q: "¿Son ustedes de la misma ciudad?", m: "Sí, somos de ___. / No, no somos de la misma ciudad." },
  { q: "Spell your last name in Spanish.", m: "Se escribe ___." },
  { q: "¿Cómo estás hoy?", m: "Estoy bien, gracias." },
  { q: "¿Eres callada o habladora?", m: "Soy ___." },
  { q: "¿Cuántos años tiene tu mamá?", m: "Mi mamá tiene ___ años." },
  { q: "¿Cómo se dice “nationality” en español?", m: "Se dice “nacionalidad”." },
  { q: "¿De dónde es Messi?", m: "Messi es de Argentina. Es argentino." },
  { q: "Finish! ¡Felicidades!", m: "" },
];

/* ------------------------- styles ------------------------- */

const CSS = `
:root{
  --paper:#F6F6F8; --card:#FFFFFF; --ink:#2A1608; --soft:#6B5D54; --line:#E5DDD7;
  --acc:#C2410C; --acc-d:#9A3412; --acc-l:#FFEDD5; --sun:#FFC233; --sun-l:#FFF3CC;
  --ok:#12805C; --ok-l:#DDF5EA; --bad:#C62D3A; --bad-l:#FDE6E7;
}
*{box-sizing:border-box}body{margin:0}
.app{min-height:100vh;background:var(--paper);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.5}
.wrap{max-width:940px;margin:0 auto;padding:0 18px 130px}
.top{position:sticky;top:0;z-index:20;background:rgba(246,246,248,.95);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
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
.face.back{transform:rotateY(180deg);background:var(--acc);color:#fff;border-color:var(--acc);font-size:14.5px}
.big{font-family:Georgia,serif;font-weight:700;font-size:19px}
.match{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px}
.match .chip{width:100%;justify-content:center;border-radius:12px;padding:9px 10px;min-height:44px}
.syl{display:inline-block;padding:2px 7px;border-radius:8px;font-family:Georgia,serif;font-size:20px;font-weight:700}
.syl.st{background:var(--sun)}
.tile{border:1.5px solid var(--line);border-radius:12px;background:#fff;padding:10px;cursor:pointer;text-align:center;font-family:inherit;color:var(--ink);font-size:15px}
.tile:hover{border-color:var(--acc)}
.numt{border:1.5px solid var(--line);border-radius:12px;background:#fff;padding:8px 4px;cursor:pointer;text-align:center;font-family:inherit;color:var(--ink)}
.numt:hover{border-color:var(--acc)}
.numt b{display:block;font-family:Georgia,serif;font-size:22px}
.numt span{font-size:12.5px;color:var(--soft)}
input[type=text],select{width:100%;max-width:340px;padding:9px 11px;border:1.5px solid var(--line);border-radius:10px;font-size:16px;font-family:inherit;background:#fff;color:var(--ink)}
input[type=text]:focus,select:focus{outline:2px solid var(--acc);border-color:var(--acc)}
input.ok{border-color:var(--ok);background:var(--ok-l)}input.bad{border-color:var(--bad);background:var(--bad-l)}
input[type=range]{width:100%;accent-color:var(--acc)}
.check{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;background:#fff;cursor:pointer;margin-bottom:8px}
.check.on{background:var(--ok-l);border-color:var(--ok)}
.cb{width:22px;height:22px;border:2px solid var(--ink);border-radius:6px;display:grid;place-items:center;flex:none;font-size:14px}
.check.on .cb{background:var(--ok);border-color:var(--ok);color:#fff}
.board{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.cell{border:2px solid var(--line);border-radius:12px;padding:6px 3px;text-align:center;min-height:60px;font-size:20px;background:#fff}
.cell b{display:block;font-family:Georgia,serif;font-size:15px;color:var(--soft)}
.cell.vis{background:var(--acc-l);border-color:var(--acc)}
.cell.cur{background:var(--sun);border-color:var(--ink)}
.dice{font-size:64px;line-height:1}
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

const FL = {
  mx: { d: "v", c: ["#006847", "#ffffff", "#ce1126"], w: [1, 1, 1] },
  es: { d: "h", c: ["#aa151b", "#f1bf00", "#aa151b"], w: [1, 2, 1] },
  co: { d: "h", c: ["#fcd116", "#003893", "#ce1126"], w: [2, 1, 1] },
  ar: { d: "h", c: ["#74acdf", "#ffffff", "#74acdf"], w: [1, 1, 1] },
  pe: { d: "v", c: ["#d91023", "#ffffff", "#d91023"], w: [1, 1, 1] },
  ve: { d: "h", c: ["#FFCC00", "#00247D", "#CF142B"], w: [1, 1, 1] },
  ca: { d: "v", c: ["#D80621", "#ffffff", "#D80621"], w: [1, 2, 1] },
  fr: { d: "v", c: ["#0055A4", "#ffffff", "#EF4135"], w: [1, 1, 1] },
  de: { d: "h", c: ["#000000", "#DD0000", "#FFCE00"], w: [1, 1, 1] },
};
function Flag({ code, size = 56 }) {
  const W = 60, H = 40;
  let body;
  if (code === "us") {
    body = (
      <g>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} y={(H / 7) * i} width={W} height={H / 7 + 0.5} fill={i % 2 ? "#fff" : "#b22234"} />)}
        <rect width="26" height={(H / 7) * 4} fill="#3c3b6e" />
      </g>
    );
  } else if (code === "cl") {
    body = (
      <g>
        <rect width={W} height={H / 2} fill="#fff" /><rect y={H / 2} width={W} height={H / 2} fill="#d52b1e" />
        <rect width="20" height="20" fill="#0039a6" /><text x="10" y="15" fontSize="13" textAnchor="middle" fill="#fff">★</text>
      </g>
    );
  } else if (code === "jp") {
    body = <g><rect width={W} height={H} fill="#fff" /><circle cx="30" cy="20" r="11" fill="#bc002d" /></g>;
  } else if (code === "cn") {
    body = <g><rect width={W} height={H} fill="#de2910" /><text x="12" y="19" fontSize="16" textAnchor="middle" fill="#ffde00">★</text></g>;
  } else if (code === "br") {
    body = (
      <g>
        <rect width={W} height={H} fill="#009c3b" /><polygon points="30,5 55,20 30,35 5,20" fill="#ffdf00" /><circle cx="30" cy="20" r="8" fill="#002776" />
      </g>
    );
  } else {
    const f = FL[code];
    const total = f.w.reduce((a, b) => a + b, 0);
    body = (
      <g>
        {f.c.map((col, i) => {
          const offset = (f.w.slice(0, i).reduce((sum, width) => sum + width, 0) / total) * (f.d === "h" ? H : W);
          const part = (f.w[i] / total) * (f.d === "h" ? H : W);
          return f.d === "h" ? <rect key={i} y={offset} width={W} height={part + 0.5} fill={col} /> : <rect key={i} x={offset} width={part + 0.5} height={H} fill={col} />;
        })}
      </g>
    );
  }
  return (
    <svg width={size} height={(size * H) / W} viewBox={`0 0 ${W} ${H}`} style={{ borderRadius: 6, border: "1px solid #E5DDD7", flex: "none" }} aria-hidden="true">{body}</svg>
  );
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

function Match({ title, pairs }) {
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
            <button key={p[0]} className={"chip " + (done[i] !== undefined ? "ok" : sel === i ? "sel" : "")} disabled={done[i] !== undefined} onClick={() => { setSel(i); speak(p[0]); }}>{p[0]}</button>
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
  const colors = ["#FFEDD5", "#FFF3CC", "#E5ECFB"];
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

function CountryCard({ c, known, onKnown }) {
  const [on, setOn] = useState(false);
  return (
    <div className={"flip " + (on ? "on" : "")} onClick={() => setOn(!on)} role="button" tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOn(!on)}>
      <div className="flip-in">
        <div className="face" style={known ? { borderColor: "var(--ok)", background: "var(--ok-l)" } : {}}>
          <Flag code={c.k} size={64} />
          <div className="big">{c.name}</div>
          <Speak text={c.name} />
        </div>
        <div className="face back">
          <div>él: <b>{c.m}</b></div>
          <div>ella: <b>{c.f}</b></div>
          <div style={{ fontSize: 13 }}>lengua: {c.lang}</div>
          <button className="btn sm" style={{ background: known ? "var(--ok)" : "#fff", color: known ? "#fff" : "var(--acc-d)" }} onClick={(e) => { e.stopPropagation(); onKnown(); }}>
            {known ? "✓ I know it" : "Mark as known"}
          </button>
        </div>
      </div>
    </div>
  );
}

function NumberLab() {
  const [n, setN] = useState(34);
  const w = numToEs(n);
  return (
    <div className="card">
      <b>Number lab</b>
      <p className="sub" style={{ margin: "4px 0 10px" }}>Slide to any number from 0 to 103.</p>
      <input type="range" min="0" max="103" value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="Choose a number" />
      <div className="row" style={{ flexWrap: "wrap", marginTop: 8 }}>
        <span style={{ fontFamily: "Georgia,serif", fontSize: 54, fontWeight: 700, color: "var(--acc)", minWidth: 100 }}>{n}</span>
        <span style={{ fontFamily: "Georgia,serif", fontSize: 30, fontWeight: 700 }}>{w}</span>
        <Speak text={w} />
      </div>
      <div className="opts">
        <button className="btn ghost sm" onClick={() => setN(Math.max(0, n - 1))}>− 1</button>
        <button className="btn ghost sm" onClick={() => setN(Math.min(103, n + 1))}>+ 1</button>
        <button className="btn ghost sm" onClick={() => setN(Math.floor(Math.random() * 104))}>🎲 Random</button>
      </div>
    </div>
  );
}

function BoardGame({ squares }) {
  const N = squares.length;
  const FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
  const [pos, setPos] = useState(0);
  const [roll, setRoll] = useState(null);
  const [phase, setPhase] = useState("roll");
  const [show, setShow] = useState(false);
  const [vis, setVis] = useState({ 0: true });
  const sq = squares[pos];
  const doRoll = () => {
    const r = 1 + Math.floor(Math.random() * 6);
    const np = Math.min(N - 1, pos + r);
    setRoll(r);
    setPos(np);
    setVis((v) => ({ ...v, [np]: true }));
    setShow(false);
    setPhase(np === N - 1 ? "done" : "answer");
  };
  const reset = () => { setPos(0); setRoll(null); setPhase("roll"); setShow(false); setVis({ 0: true }); };
  return (
    <div className="card">
      <h3 style={{ fontSize: 20 }}>Board game</h3>
      <p className="sub" style={{ margin: "4px 0 12px" }}>Roll the dice, answer the question out loud, then roll again. Can you reach the finish?</p>
      <div className="board">
        {squares.map((s, i) => (
          <div key={i} className={"cell " + (i === pos ? "cur" : vis[i] ? "vis" : "")}>
            <b>{i === 0 ? "start" : i === N - 1 ? "finish" : i}</b>
            {i === pos ? "🧑" : i === N - 1 ? "🏁" : ""}
          </div>
        ))}
      </div>
      <div className="row" style={{ marginTop: 14, flexWrap: "wrap", gap: 16, alignItems: "flex-start" }}>
        <div style={{ textAlign: "center" }}>
          <div className="dice" aria-label={roll ? `You rolled ${roll}` : "Dice"}>{roll ? FACES[roll - 1] : "🎲"}</div>
          {phase === "roll" && <button className="btn" onClick={doRoll}>Roll</button>}
        </div>
        <div style={{ flex: 1, minWidth: 220 }}>
          {phase === "done" ? (
            <div className="note"><b>¡Felicidades!</b> You reached the finish.<div style={{ marginTop: 8 }}><button className="btn sm" onClick={reset}>Play again</button></div></div>
          ) : pos === 0 ? (
            <div className="sub">Press Roll to start.</div>
          ) : (
            <>
              <div style={{ fontSize: 22, fontFamily: "Georgia,serif", fontWeight: 700 }}>{sq.q} {/[¿?]/.test(sq.q) && <Speak text={sq.q} />}</div>
              <div className="row" style={{ marginTop: 10, flexWrap: "wrap" }}>
                <button className="btn ghost sm" onClick={() => setShow(!show)}>{show ? "Hide model" : "Show model answer"}</button>
                {phase === "answer" && <button className="btn sm" onClick={() => { setPhase("roll"); }}>I answered it</button>}
              </div>
              {show && sq.m && <div className="note" style={{ marginTop: 8 }}><b>Model:</b> {sq.m} <Speak text={sq.m.replace(/___/g, "")} /></div>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------- pages ------------------------- */

function Cover({ P, set, teacher }) {
  const goals = [
    ["🌎", "Say where you're from", "Soy de… · Soy estadounidense."],
    ["🗣️", "Name countries, nationalities, languages", "chileno · chilena · el español"],
    ["✅", "Answer yes/no questions", "¿Eres de…? · Sí, soy. · No, no soy."],
    ["🔢", "Count to 103 and say ages", "Tiene treinta y cuatro años."],
    ["🙂", "Describe people", "Es alta y muy simpática."],
    ["❓", "Ask about people", "¿Quién es? · ¿Cómo es?"],
  ];
  return (
    <>
      <PageHead es="¿De dónde eres?" en="Unit 3 · Countries, ages and people" />
      <div className="card" style={{ textAlign: "center", fontSize: 40, letterSpacing: 8 }} aria-hidden="true">🌎 🗺️ 🧳 🪪</div>

      <div className="sec">
        <h3>Make it yours</h3>
        <p className="sub">Your answers appear in the conversations. Change them any time.</p>
        <div className="grid g2">
          <label>Your name<br /><input type="text" value={P.me} onChange={(e) => set({ me: e.target.value })} /></label>
          <label>Your partner's name<br /><input type="text" value={P.partner} onChange={(e) => set({ partner: e.target.value })} /></label>
          <label>Your city<br /><input type="text" value={P.meCity} onChange={(e) => set({ meCity: e.target.value })} /></label>
          <label>Your partner's city<br /><input type="text" value={P.partnerCity} onChange={(e) => set({ partnerCity: e.target.value })} /></label>
          <label>Your country<br />
            <select value={P.meK} onChange={(e) => set({ meK: e.target.value })}>{COUNTRIES.map((c) => <option key={c.k} value={c.k}>{c.name}</option>)}</select>
          </label>
          <label>Your partner's country<br />
            <select value={P.partnerK} onChange={(e) => set({ partnerK: e.target.value })}>{COUNTRIES.map((c) => <option key={c.k} value={c.k}>{c.name}</option>)}</select>
          </label>
        </div>
        <div className="opts">
          <span className="sub" style={{ margin: 0 }}>I am</span>
          <button className={"chip " + (P.meG === "f" ? "sel" : "")} onClick={() => set({ meG: "f" })}>a woman</button>
          <button className={"chip " + (P.meG === "m" ? "sel" : "")} onClick={() => set({ meG: "m" })}>a man</button>
          <span className="sub" style={{ margin: "0 0 0 10px" }}>My partner is</span>
          <button className={"chip " + (P.partnerG === "f" ? "sel" : "")} onClick={() => set({ partnerG: "f" })}>a woman</button>
          <button className={"chip " + (P.partnerG === "m" ? "sel" : "")} onClick={() => set({ partnerG: "m" })}>a man</button>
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
        <h3>Warm-up: remember Unit 2?</h3>
        <Quiz
          title="Unit 2 recap"
          items={[
            { q: "___ llave (the key)", o: ["La", "El", "Los"], a: "La", why: "Llave is feminine: la llave.", say: "la llave" },
            { q: "The plural of 'reloj' is…", o: ["relojes", "relojs", "reloje"], a: "relojes", why: "Consonant → +es.", say: "relojes" },
            { q: "How do you ask 'How do you say…?'", o: ["¿Cómo se dice…?", "¿Qué es esto?", "¿Dónde está?"], a: "¿Cómo se dice…?", why: "Se dice = you say.", say: "¿Cómo se dice?" },
          ]}
        />
      </div>

      <TeacherNote show={teacher}>
        Mirrors Interchange Intro Unit 3 ("Where are you from?"): cities and countries, nationalities and languages, the verb "be" (statements, negatives, yes/no questions, short answers, Wh-questions), numbers up to 103, ages and describing people, ending with a board game. Plan 4 sessions of 60 min: S1 pages 2–3, S2 pages 4–5, S3 pages 6–7, S4 pages 8–9. This unit deepens Unit 1 (introductions) and the ser workbook: full conjugation including plurals, negatives and short answers, and everything about age.
      </TeacherNote>
    </>
  );
}

function Conversation({ P, teacher }) {
  const meC = byK(P.meK);
  const pC = byK(P.partnerK);
  const cast = { [P.me]: P.meG === "f" ? "👩" : "👨", [P.partner]: P.partnerG === "f" ? "👩" : "👨", Camila: "👩‍🦰" };
  const d1 = [
    { s: "Camila", es: `¿Eres de ${P.meCity}, ${P.me}?`, en: `Are you from ${P.meCity}, ${P.me}?` },
    { s: P.me, es: `Sí, soy de ${P.meCity}. Soy ${nat(meC, P.meG)}.`, en: `Yes, I'm from ${P.meCity}. I'm ${nat(meC, P.meG)}.` },
    { s: "Camila", es: `¿Y ${P.partner}? ¿Es de ${P.meCity} también?`, en: `And ${P.partner}? Is he/she from ${P.meCity} too?` },
    { s: P.me, es: `No, no es de ${P.meCity}. Es de ${P.partnerCity}, en ${pC.name}.`, en: `No, he/she isn't from ${P.meCity}. He/she is from ${P.partnerCity}, in ${pC.name}.` },
    { s: "Camila", es: `Entonces, ¿su primera lengua es ${pC.lang}?`, en: "So, is his/her first language the language of that country?" },
    { s: P.me, es: `Sí, es ${pC.lang}. Y mi primera lengua es ${meC.lang}.`, en: `Yes, it is. And my first language is ${meC.lang}.` },
    { s: "Camila", es: "¡Qué interesante!", en: "How interesting!" },
  ];
  const d2 = [
    { s: "Camila", es: "¿Quién es ese chico?", en: "Who's that guy?" },
    { s: P.me, es: "Es mi hermano, Michael.", en: "He's my brother, Michael." },
    { s: "Camila", es: "¡Qué guapo! ¿Cuántos años tiene?", en: "Wow, handsome! How old is he?" },
    { s: P.me, es: "Tiene veintidós años.", en: "He's twenty-two." },
    { s: "Camila", es: "¿Cómo es? ¿Es simpático?", en: "What's he like? Is he nice?" },
    { s: P.me, es: "Sí, es muy simpático, y es muy inteligente también.", en: "Yes, he's very nice, and he's very smart too." },
    { s: "Camila", es: "¿Y quién es ella?", en: "And who is she?" },
    { s: P.me, es: "Es mi hermana, Tammy. Tiene doce años. Es la menor de la familia.", en: "She's my sister, Tammy. She's twelve. She's the youngest in the family." },
  ];
  return (
    <>
      <PageHead es="Conversación" en="Listen, read, then act it out" />
      <p className="sub">Step 1: press ▶ Play all and just listen. Step 2: show the English. Step 3: hide your role and say your lines from memory.</p>
      <Dialogue title={`1 · ¿Eres de ${P.meCity}?`} lines={d1} cast={cast} />
      <div style={{ height: 14 }} />
      <Dialogue title="2 · ¿Quién es? ¿Cómo es?" lines={d2} cast={cast} />
      <div className="grid g2" style={{ marginTop: 16 }}>
        <div className="note"><b>Su</b> means <b>his / her / their</b> (and formal your). "Su primera lengua" works for a man or a woman.</div>
        <div className="note"><b>Age:</b> Spanish says "has", not "is": <b>Tiene veintidós años</b> = he is 22.</div>
      </div>
      <TeacherNote show={teacher}>
        Notice how the whole dialogue uses ser without teaching it as a grammar point first (like the Interchange conversation). Chunking: ¿Eres de…? / Sí, soy… / No, no es de… Ask her husband to play Camila's role for the second reading. If the country you picked has a different language (for example Brazil), the language line updates automatically.
      </TeacherNote>
    </>
  );
}

function Vocabulary({ known, setKnown, teacher }) {
  const count = Object.values(known).filter(Boolean).length;
  return (
    <>
      <PageHead es="Vocabulario" en="Cities, countries, nationalities and languages" />
      <div className="sec">
        <h3>Snapshot: Spanish-speaking capitals</h3>
        <Match
          title="Match the city with its country"
          pairs={[["Ciudad de México", "México"], ["Bogotá", "Colombia"], ["Buenos Aires", "Argentina"], ["Lima", "Perú"], ["Santiago", "Chile"], ["Madrid", "España"], ["Caracas", "Venezuela"], ["Quito", "Ecuador"]]}
        />
      </div>

      <div className="sec">
        <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
          <p className="sub" style={{ margin: 0 }}>Tap a card to see the nationality (masculine and feminine) and the language.</p>
          <b>{count} / {COUNTRIES.length} known</b>
        </div>
        <div className="bar" style={{ margin: "10px 0 16px" }}><i style={{ width: `${(count / COUNTRIES.length) * 100}%` }} /></div>
        <div className="grid g4">
          {COUNTRIES.map((c) => (
            <CountryCard key={c.k} c={c} known={!!known[c.k]} onKnown={() => setKnown({ ...known, [c.k]: !known[c.k] })} />
          ))}
        </div>
      </div>

      <div className="grid g3">
        <div className="note"><b>-o → -a</b><br />chileno → chilena</div>
        <div className="note"><b>consonant → +a</b><br />español → española · alemán → alemana</div>
        <div className="note"><b>Accent drops!</b><br />francés → francesa · japonés → japonesa</div>
      </div>
      <div className="trap" style={{ marginTop: 12 }}><b>No capitals:</b> nationalities and languages are written in lowercase in Spanish: <i>Soy chilena. Hablo español.</i> And languages take <b>el</b>: <b>el español</b>, <b>el inglés</b>.</div>
      <TeacherNote show={teacher}>
        Map activity: place pins for the family's cities. Reinforce that she gives the nationality of the person she describes, not the speaker: "Diego es chileno, Camila es colombiana." Optional extension: lengua materna / primera lengua.
      </TeacherNote>
    </>
  );
}

function Pronunciation({ teacher }) {
  const [shown, setShown] = useState({});
  return (
    <>
      <PageHead es="Pronunciación" en="Syllable stress · rising and falling voice" />
      <div className="sec">
        <h3>Where is the stress?</h3>
        <p className="sub">Tap a word to hear it and see the stressed syllable.</p>
        <div className="grid g4">
          {STRESS.map(([w, syl, st]) => (
            <button key={w} className="tile" onClick={() => { speak(w); setShown({ ...shown, [w]: true }); }}>
              <div style={{ minHeight: 38 }}>
                {syl.map((s, i) => <span key={i} className={"syl " + (shown[w] && i === st ? "st" : "")}>{s}</span>)}
              </div>
              <div className="sub" style={{ margin: 0 }}>{w}</div>
            </button>
          ))}
        </div>
        <div className="note" style={{ marginTop: 12 }}><b>Remember (Unit 2):</b> ends in a vowel, n or s → second-to-last syllable. Ends in another consonant → last syllable. A written accent shows the exception (Perú, Canadá, francés).</div>
        <div className="note" style={{ marginTop: 8 }}><b>México</b> is spelled with <b>x</b> but pronounced "ME-hi-co". The <b>x</b> in México sounds like <b>j</b>.</div>
      </div>

      <div className="sec">
        <h3>Your voice goes up or down</h3>
        <div className="grid g3">
          <div className="card"><b>Yes / no question</b><div style={{ fontSize: 22, margin: "6px 0" }}>¿Eres de Chile? ↗</div><div className="sub" style={{ margin: 0 }}>voice goes up at the end</div></div>
          <div className="card"><b>Question word</b><div style={{ fontSize: 22, margin: "6px 0" }}>¿De dónde eres? ↘</div><div className="sub" style={{ margin: 0 }}>voice goes down</div></div>
          <div className="card"><b>Statement</b><div style={{ fontSize: 22, margin: "6px 0" }}>Soy de Chile. ↘</div><div className="sub" style={{ margin: 0 }}>voice goes down</div></div>
        </div>
        <div className="trap" style={{ marginTop: 12 }}>
          <b>Big difference with English:</b> a Spanish yes/no question has the <i>same words</i> as the statement. Only the rising voice (and the ¿ ?) tells you it's a question. "Eres de Chile" → "¿Eres de Chile?"
        </div>
      </div>

      <Quiz
        title="Sound check"
        items={[
          { q: "Where is the stress in 'Colombia'?", o: ["Co", "lom", "bia"], a: "lom", why: "Ends in a vowel → second-to-last: co-LOM-bia.", say: "Colombia" },
          { q: "Where is the stress in 'Argentina'?", o: ["Ar", "gen", "ti", "na"], a: "ti", why: "Argen-TI-na.", say: "Argentina" },
          { q: "Where is the stress in 'español'?", o: ["es", "pa", "ñol"], a: "ñol", why: "Ends in -l → last syllable: es-pa-ÑOL.", say: "español" },
          { q: "Where is the stress in 'Perú'?", o: ["Pe", "rú"], a: "rú", why: "The accent mark shows it: pe-RÚ.", say: "Perú" },
          { q: "'¿Eres de Chile?': how does your voice end?", o: ["goes UP ↗", "goes DOWN ↘"], a: "goes UP ↗", why: "Yes/no questions rise.", say: "¿Eres de Chile?" },
          { q: "'¿De dónde eres?': how does your voice end?", o: ["goes UP ↗", "goes DOWN ↘"], a: "goes DOWN ↘", why: "Questions with a question word fall.", say: "¿De dónde eres?" },
        ]}
      />
      <TeacherNote show={teacher}>
        Model the intonation yourself. Voice synthesis is not reliable for rising and falling patterns, so use your hand: raise it for yes/no questions, lower it for Wh-questions and statements. Don't forget the opening ¿: it tells the reader the voice must go up.
      </TeacherNote>
    </>
  );
}

function SerGrammar({ P, teacher }) {
  const rows = [["yo", "soy", "I am"], ["tú", "eres", "you are (informal)"], ["él / ella / usted", "es", "he / she / you (formal) are"], ["nosotros / nosotras", "somos", "we are"], ["ellos / ellas / ustedes", "son", "they / you (pl.) are"]];
  return (
    <>
      <PageHead es="Ser: todas las formas" en="Statements · negatives · questions · short answers" />
      <div className="grid g2">
        <div className="card" style={{ padding: 8 }}>
          <table>
            <thead><tr><th></th><th>SER</th><th></th></tr></thead>
            <tbody>
              {rows.map(([p, v, en]) => (
                <tr key={v}><td>{p}</td><td><b style={{ fontSize: 20, color: "var(--acc)" }}>{v}</b> <Speak text={v} /></td><td className="sub">{en}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="sub" style={{ margin: "8px 8px 4px" }}>In Spain, "vosotros sois" is used for "you (plural, informal)". In Latin America, everyone says <b>ustedes son</b>.</p>
        </div>
        <div className="grid">
          <div className="card">
            <b>Negative: put <i>no</i> before the verb</b>
            <p style={{ fontSize: 18, margin: "6px 0 0" }}>No soy de Canadá.<br />Ella <b>no</b> es de Perú.<br />No somos de España.</p>
          </div>
          <div className="card">
            <b>Yes/no question: same words, voice up</b>
            <p style={{ fontSize: 18, margin: "6px 0 0" }}>¿Eres de {P.meCity}?<br />¿Es colombiana?<br />¿Son ustedes de Chile?</p>
          </div>
          <div className="card">
            <b>Short answers</b>
            <p style={{ fontSize: 18, margin: "6px 0 0" }}>Sí, soy. · <b>No, no</b> soy.<br />Sí, es. · <b>No, no</b> es.<br />Sí, somos. · <b>No, no</b> somos.</p>
          </div>
        </div>
      </div>
      <div className="trap" style={{ marginTop: 12 }}><b>"No, no"!</b> In Spanish the first "no" answers the question and the second one negates the verb. Saying only "No, soy" would mean "No, I am."</div>

      <div className="sec">
        <h3>Practice</h3>
        <div className="grid g2">
          <Quiz
            title="Choose the verb"
            items={[
              { q: "Nosotros ___ de Estados Unidos.", o: ["somos", "son", "soy"], a: "somos", why: "Nosotros → somos.", say: "Nosotros somos de Estados Unidos" },
              { q: "Ellos ___ de México.", o: ["son", "somos", "es"], a: "son", why: "Ellos → son.", say: "Ellos son de México" },
              { q: "¿___ de California?", o: ["Eres", "Es", "Soy"], a: "Eres", why: "Tú → eres.", say: "¿Eres de California?" },
              { q: "¿___ ustedes de Perú?", o: ["Son", "Somos", "Es"], a: "Son", why: "Ustedes → son.", say: "¿Son ustedes de Perú?" },
            ]}
          />
          <Quiz
            title="Short answers"
            items={[
              { q: "¿Eres de Canadá? (No.)", o: ["No, no soy de Canadá.", "No, soy de Canadá.", "No, no eres de Canadá."], a: "No, no soy de Canadá.", why: "No + no + soy.", say: "No, no soy de Canadá" },
              { q: "¿Es colombiana Camila? (Yes.)", o: ["Sí, es.", "Sí, soy.", "Sí, eres."], a: "Sí, es.", why: "Camila = ella → es.", say: "Sí, es" },
              { q: "¿Son ustedes de Chile? (No, we're not.)", o: ["No, no somos de Chile.", "No, no son de Chile.", "No, no soy de Chile."], a: "No, no somos de Chile.", why: "We → somos.", say: "No, no somos de Chile" },
              { q: "¿Es tu primera lengua el inglés? (Yes.)", o: ["Sí, es.", "Sí, son.", "Sí, soy."], a: "Sí, es.", why: "La lengua → es.", say: "Sí, es" },
            ]}
          />
        </div>
        <div style={{ height: 12 }} />
        <TypedList
          title="Make it negative"
          instr="Rewrite each sentence with no. Mind the accents."
          items={[
            ["Soy de Chile.", "No soy de Chile."],
            ["Ella es de Perú.", "Ella no es de Perú."],
            ["Somos de México.", "No somos de México."],
            ["Ellos son de España.", "Ellos no son de España."],
          ]}
        />
        <div className="grid g2" style={{ marginTop: 12 }}>
          <Match
            title="Question ↔ answer"
            pairs={[
              ["¿Eres de Canadá?", "No, no soy de Canadá."],
              ["¿Es mexicana Sofía?", "Sí, es mexicana."],
              ["¿Son ustedes de Chile?", "No, no somos de Chile."],
              ["¿Es el español tu lengua?", "Sí, es mi lengua."],
            ]}
          />
          <WordOrder sentences={["No soy de Chile", "¿Eres de Santiago?", "Ellos no son de México", "Somos de Estados Unidos"]} />
        </div>
      </div>
      <TeacherNote show={teacher}>
        Connects with the ser workbook (Tarea 1). Common errors: "No, soy" (missing double no), "¿Tú eres de…?" with unnecessary pronoun, and "Soy de chilena" (de + nationality; use "Soy chilena" or "Soy de Chile"). Drill with a chain: she asks, "¿Eres de…?", her partner answers Sí/No with a full answer.
      </TeacherNote>
    </>
  );
}

function NumbersAges({ teacher }) {
  const tiles = [[21, "veintiuno"], [22, "veintidós"], [23, "veintitrés"], [24, "veinticuatro"], [25, "veinticinco"], [26, "veintiséis"], [27, "veintisiete"], [28, "veintiocho"], [29, "veintinueve"], [30, "treinta"], [40, "cuarenta"], [50, "cincuenta"], [60, "sesenta"], [70, "setenta"], [80, "ochenta"], [90, "noventa"], [100, "cien"], [101, "ciento uno"], [102, "ciento dos"], [103, "ciento tres"]];
  return (
    <>
      <PageHead es="Números y edades" en="Numbers 11–103 · ¿Cuántos años tiene?" />
      <div className="sec">
        <h3>The numbers</h3>
        <p className="sub">11–20 you know from Unit 1. Tap any tile to hear it.</p>
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(104px,1fr))" }}>
          {tiles.map(([n, w]) => (
            <button key={n} className="numt" onClick={() => speak(w)}><b>{n}</b><span>{w}</span></button>
          ))}
        </div>
        <div className="grid g3" style={{ marginTop: 12 }}>
          <div className="note"><b>21–29</b> are one word: veinti + number (veintidós).</div>
          <div className="note"><b>31+</b> use <b>y</b>: treinta <b>y</b> uno, cuarenta <b>y</b> cinco.</div>
          <div className="note"><b>100</b> = cien, but <b>101</b> = ciento uno, <b>102</b> = ciento dos.</div>
        </div>
        <div className="trap" style={{ marginTop: 12 }}><b>Accents:</b> veintidós, veintitrés, veintiséis. And before a masculine noun, <b>uno → un</b>: treinta y <b>un</b> años.</div>
      </div>

      <NumberLab />

      <div className="sec">
        <h3>Ages: tener</h3>
        <div className="grid g2">
          <div className="card" style={{ padding: 8 }}>
            <table>
              <tbody>
                {[["yo", "tengo"], ["tú", "tienes"], ["él / ella / usted", "tiene"], ["nosotros", "tenemos"], ["ellos / ustedes", "tienen"]].map(([p, v]) => (
                  <tr key={v}><td>{p}</td><td><b style={{ fontSize: 20, color: "var(--acc)" }}>{v}</b> <Speak text={v} /></td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid">
            <div className="note"><b>¿Cuántos años tienes?</b> → Tengo veintiocho años.</div>
            <div className="note"><b>¿Cuántos años tiene Helen?</b> → Tiene setenta y seis años.</div>
            <div className="trap">Spanish <b>has</b> years: "Tengo 30 años". Never "Soy 30 años".</div>
          </div>
        </div>
      </div>

      <div className="grid g2">
        <Quiz
          title="Hear and choose"
          items={[
            { listen: "catorce", q: "Which number do you hear?", o: ["14", "40", "41"], a: "14", why: "Catorce = 14. Cuarenta = 40.", say: "catorce" },
            { listen: "cuarenta", q: "Which number do you hear?", o: ["14", "40", "44"], a: "40", why: "Cuarenta = 40.", say: "cuarenta" },
            { listen: "sesenta y siete", q: "Which number do you hear?", o: ["76", "67", "66"], a: "67", why: "Sesenta = 60, siete = 7.", say: "sesenta y siete" },
            { listen: "quince", q: "Which number do you hear?", o: ["15", "50", "55"], a: "15", why: "Quince = 15. Cincuenta = 50.", say: "quince" },
            { listen: "ochenta y tres", q: "Which number do you hear?", o: ["38", "83", "80"], a: "83", why: "Ochenta = 80, tres = 3.", say: "ochenta y tres" },
            { listen: "ciento dos", q: "Which number do you hear?", o: ["102", "120", "12"], a: "102", why: "Ciento dos = 102.", say: "ciento dos" },
          ]}
        />
        <Quiz
          title="Tener or ser?"
          items={[
            { q: "Ella ___ doce años.", o: ["tiene", "es", "tienes"], a: "tiene", why: "Age → tener.", say: "Ella tiene doce años" },
            { q: "Nosotros ___ treinta años.", o: ["tenemos", "somos", "tienen"], a: "tenemos", why: "Nosotros → tenemos.", say: "Nosotros tenemos treinta años" },
            { q: "How do you say 'I'm 25'?", o: ["Tengo veinticinco años.", "Soy veinticinco años.", "Tengo veinticinco."], a: "Tengo veinticinco años.", why: "Tener + number + años.", say: "Tengo veinticinco años" },
            { q: "How do you ask 'How old is he?'", o: ["¿Cuántos años tiene?", "¿Cuántos años es?", "¿Cómo es?"], a: "¿Cuántos años tiene?", why: "Tener for age.", say: "¿Cuántos años tiene?" },
          ]}
        />
      </div>
      <div className="grid g2" style={{ marginTop: 12 }}>
        <TypedList
          title="Write the number"
          instr="Type each number in words. Mind the accents."
          items={[
            ["23", "veintitrés"],
            ["35", "treinta y cinco"],
            ["48", "cuarenta y ocho"],
            ["67", "sesenta y siete"],
            ["100", "cien"],
            ["102", "ciento dos"],
          ]}
        />
        <Match
          title="Match the age"
          pairs={[["Helen · 76", "Tiene setenta y seis años."], ["Howard · 52", "Tiene cincuenta y dos años."], ["Jackie · 49", "Tiene cuarenta y nueve años."], ["Megan · 23", "Tiene veintitrés años."], ["Tim y Tom · 14", "Tienen catorce años."]]}
        />
      </div>
      <TeacherNote show={teacher}>
        Problem pairs: trece/treinta, catorce/cuarenta, quince/cincuenta (same as thirteen/thirty in English). Practice with ages of the family, and play "the memory game": show five people with ages for a minute, then cover and ask ¿Cuántos años tiene…?.
      </TeacherNote>
    </>
  );
}

function Describe({ teacher }) {
  const personality = [["hablador/a", "talkative"], ["callado/a", "quiet"], ["divertido/a", "funny"], ["serio/a", "serious"], ["tímido/a", "shy"], ["amable", "friendly, kind"], ["simpático/a", "nice"]];
  const looks = [["alto/a", "tall"], ["bajo/a", "short"], ["delgado/a", "thin"], ["guapo/a", "handsome / good-looking"], ["bonito/a", "pretty"]];
  const family = [["el hermano", "brother"], ["la hermana", "sister"], ["la mamá", "mom"], ["el papá", "dad"], ["el esposo", "husband"], ["la esposa", "wife"], ["el amigo", "friend (m)"], ["la amiga", "friend (f)"]];
  return (
    <>
      <PageHead es="Describir personas" en="¿Quién es? ¿Cómo es? · my, your, his / her" />
      <div className="sec">
        <h3>Word power</h3>
        <div className="grid g2">
          <div className="card">
            <b>Personality</b>
            <div className="opts">{personality.map(([es, en]) => <button key={es} className="chip" onClick={() => speak(es.split("/")[0])}>🔊 {es} <span style={{ color: "var(--soft)", fontSize: 13 }}>{en}</span></button>)}</div>
          </div>
          <div className="card">
            <b>Appearance</b>
            <div className="opts">{looks.map(([es, en]) => <button key={es} className="chip" onClick={() => speak(es.split("/")[0])}>🔊 {es} <span style={{ color: "var(--soft)", fontSize: 13 }}>{en}</span></button>)}</div>
          </div>
        </div>
        <div className="card" style={{ marginTop: 12 }}>
          <b>La familia</b>
          <div className="opts">{family.map(([es, en]) => <button key={es} className="chip" onClick={() => speak(es)}>🔊 {es} <span style={{ color: "var(--soft)", fontSize: 13 }}>{en}</span></button>)}</div>
        </div>
        <div className="grid g3" style={{ marginTop: 12 }}>
          <div className="note"><b>-o → -a</b> for a woman: callado → callada</div>
          <div className="note"><b>-e / -ista stay:</b> amable, optimista</div>
          <div className="note"><b>Intensity:</b> <b>muy</b> (very), <b>un poco</b> (a little)</div>
        </div>
      </div>

      <div className="sec">
        <h3>The questions</h3>
        <div className="card" style={{ padding: 8 }}>
          <table>
            <tbody>
              {[["¿Quién es?", "Es mi hermano."], ["¿Cómo se llama?", "Se llama Michael."], ["¿De dónde es?", "Es de Los Ángeles."], ["¿Cuántos años tiene?", "Tiene veintidós años."], ["¿Cómo es?", "Es alto y muy simpático."], ["¿Cómo estás hoy?", "Estoy bien, gracias."]].map(([q, a]) => (
                <tr key={q}><td><b>{q}</b> <Speak text={q} /></td><td>{a} <Speak text={a} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="note" style={{ marginTop: 10 }}><b>¿Cómo es?</b> (what is he like) uses <b>ser</b>. <b>¿Cómo está?</b> (how is he today) uses <b>estar</b>.</div>
      </div>

      <div className="sec">
        <h3>Mi, tu, su</h3>
        <div className="grid g3">
          <div className="card"><b>mi</b> hermano / <b>mis</b> hermanos<div className="sub" style={{ margin: 0 }}>my</div></div>
          <div className="card"><b>tu</b> hermano / <b>tus</b> hermanos<div className="sub" style={{ margin: 0 }}>your (informal)</div></div>
          <div className="card"><b>su</b> hermano / <b>sus</b> hermanos<div className="sub" style={{ margin: 0 }}>his, her, their, formal your</div></div>
        </div>
        <div className="trap" style={{ marginTop: 10 }}>No accent on <b>tu</b> here. With an accent, <b>tú</b> means "you".</div>
      </div>

      <div className="grid g2">
        <Quiz
          title="Who's that? (listen)"
          items={[
            { listen: "Es mi hermana. Es alta y delgada. Es muy habladora y divertida.", q: "Which description matches?", o: ["Tall, thin, talkative, funny", "Short, thin, quiet, serious", "Tall, thin, shy, serious"], a: "Tall, thin, talkative, funny", why: "Alta, delgada, habladora, divertida." },
            { listen: "Es mi amigo Tomás. Es bajo y un poco serio. Es muy callado.", q: "Which description matches?", o: ["Short, a little serious, quiet", "Tall, funny, talkative", "Short, funny, talkative"], a: "Short, a little serious, quiet", why: "Bajo, un poco serio, callado." },
            { listen: "Es mi mamá. Es alta y guapa. Es muy amable.", q: "Which description matches?", o: ["Tall, good-looking, kind", "Short, good-looking, shy", "Tall, serious, quiet"], a: "Tall, good-looking, kind", why: "Alta, guapa, amable." },
          ]}
        />
        <Quiz
          title="Agree the adjective"
          items={[
            { q: "Tammy es ___. (she is quiet)", o: ["callada", "callado", "callades"], a: "callada", why: "A woman → -a.", say: "Tammy es callada" },
            { q: "Michael es ___. (he is funny)", o: ["divertido", "divertida", "divertidas"], a: "divertido", why: "A man → -o.", say: "Michael es divertido" },
            { q: "Mi mamá es muy ___. (she is kind)", o: ["amable", "amabla", "amables"], a: "amable", why: "-e adjectives don't change.", say: "Mi mamá es muy amable" },
            { q: "Camila es ___. (she is tall)", o: ["alta", "alto", "altas"], a: "alta", why: "A woman → -a.", say: "Camila es alta" },
            { q: "¿Cómo se llama ___ hermano? (asking a friend)", o: ["tu", "mi", "su"], a: "tu", why: "Tú → tu.", say: "¿Cómo se llama tu hermano?" },
          ]}
        />
      </div>
      <div className="grid g2" style={{ marginTop: 12 }}>
        <Match title="Spanish ↔ English" pairs={[["hablador", "talkative"], ["callado", "quiet"], ["divertido", "funny"], ["serio", "serious"], ["tímido", "shy"], ["guapo", "handsome"], ["bajo", "short"], ["delgado", "thin"]]} />
        <WordOrder sentences={["Mi hermano es alto y muy simpático", "Mi hermana tiene doce años", "¿Cómo es tu mejor amigo?", "Ella es callada pero divertida"]} />
      </div>
      <TeacherNote show={teacher}>
        Recycle the personality and looks vocabulary from the ser workbook (tímido, simpático, alto, bajo, delgado, guapo) and add the new ones (hablador, callado, divertido, serio, amable). Avoid body-weight words with real people: use cartoons or family photos. "Mi/tu/su" are taught as chunks with ser; do the full possessive paradigm in Unit 4 (¿De quién es?).
      </TeacherNote>
    </>
  );
}

function Where({ teacher }) {
  return (
    <>
      <PageHead es="¿De dónde son?" en="Guess where they're from · board game" />
      <Quiz
        title="Where are they from?"
        items={[
          { q: "¿De dónde es Shakira? (cantante)", o: ["Colombia", "México", "España"], a: "Colombia", why: "Shakira es de Colombia. Es colombiana.", say: "Shakira es de Colombia. Es colombiana" },
          { q: "¿De dónde es Lionel Messi? (futbolista)", o: ["Argentina", "Chile", "Perú"], a: "Argentina", why: "Messi es de Argentina. Es argentino.", say: "Messi es de Argentina. Es argentino" },
          { q: "¿De dónde es Frida Kahlo? (pintora)", o: ["México", "Colombia", "Venezuela"], a: "México", why: "Frida Kahlo es de México. Es mexicana.", say: "Frida Kahlo es de México. Es mexicana" },
          { q: "¿De dónde es Penélope Cruz? (actriz)", o: ["España", "México", "Argentina"], a: "España", why: "Penélope Cruz es de España. Es española.", say: "Penélope Cruz es de España. Es española" },
          { q: "¿De dónde es Pablo Neruda? (poeta)", o: ["Chile", "Perú", "Argentina"], a: "Chile", why: "Pablo Neruda es de Chile. Es chileno.", say: "Pablo Neruda es de Chile. Es chileno" },
          { q: "¿De dónde es Mario Vargas Llosa? (escritor)", o: ["Perú", "Chile", "México"], a: "Perú", why: "Vargas Llosa es de Perú. Es peruano.", say: "Vargas Llosa es de Perú. Es peruano" },
        ]}
      />
      <div style={{ height: 16 }} />
      <BoardGame squares={SQUARES} />
      <div className="note" style={{ marginTop: 14 }}><b>Play it with a partner:</b> take turns. Roll, answer out loud, and your partner says "Sí" if the answer is correct. If it isn't, he or she corrects it, and you try again.</div>
      <TeacherNote show={teacher}>
        This replaces the Interchange 3 board game. Pay attention to full answers (not one word), the double no, and the agreement of the nationality. When she answers "Soy de Estados Unidos", add "Eres estadounidense" so she hears the nationality form. Also practice the professions vocabulary from the workbook (cantante, actriz, poeta, escritor, pintora, futbolista).
      </TeacherNote>
    </>
  );
}

function Review({ P, teacher }) {
  const cando = [
    "I can say where I'm from and ask ¿De dónde eres?",
    "I can say nationalities and languages (chileno / chilena)",
    "I can make negative sentences with no",
    "I can answer yes/no questions with Sí, es / No, no es",
    "I can count to 103 and say ages with tener",
    "I can describe people (alta, simpática, callado)",
    "I can ask ¿Quién es? and ¿Cómo es?",
  ];
  const [done, setDone] = useState({});
  const count = Object.values(done).filter(Boolean).length;
  const missions = [
    ["🪪", "Passport game", `Make a fake ID for yourself and ${P.partner}: name, country, age. Interview each other with ¿De dónde eres? ¿Cuántos años tienes?`],
    ["🎙️", "Voice note", `Send ${P.partner} a 30-second voice note describing a family member: name, age, where he/she is from and what he/she is like.`],
    ["📸", "Photo detective", "Look at three photos of friends or family. Say who they are, how old they are and what they are like."],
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
        {count === cando.length && <div className="note"><b>¡Felicidades, {P.me}!</b> Unit 3 is complete. Next: Unit 4, clothes, colors and the weather.</div>}
      </div>

      <div className="sec">
        <h3>Final quiz</h3>
        <Quiz
          title="Unit 3 review"
          items={[
            { q: "Nosotros ___ de Estados Unidos.", o: ["somos", "son", "soy"], a: "somos", why: "Nosotros → somos.", say: "Nosotros somos de Estados Unidos" },
            { q: "¿Eres de Chile? (No.)", o: ["No, no soy de Chile.", "No, soy de Chile.", "No, no eres de Chile."], a: "No, no soy de Chile.", why: "No, no + soy.", say: "No, no soy de Chile" },
            { q: "How do you ask 'How old is she?'", o: ["¿Cuántos años tiene?", "¿Cuántos años es?", "¿Qué edad es?"], a: "¿Cuántos años tiene?", why: "Tener for age.", say: "¿Cuántos años tiene?" },
            { q: "47 =", o: ["cuarenta y siete", "cuarenta siete", "cuatro y siete"], a: "cuarenta y siete", why: "Tens + y + units.", say: "cuarenta y siete" },
            { q: "Camila es de Colombia. Ella es ___.", o: ["colombiana", "colombiano", "colombiane"], a: "colombiana", why: "A woman → -a.", say: "Ella es colombiana" },
            { q: "Ellos ___ son de México. (They are NOT)", o: ["no", "nunca", "nada"], a: "no", why: "Ellos no son de México.", say: "Ellos no son de México" },
            { q: "Tammy es ___. (she is quiet)", o: ["callada", "callado", "calladas"], a: "callada", why: "A woman → -a.", say: "Tammy es callada" },
            { q: "¿Cómo es tu hermano?", o: ["Es alto y simpático.", "Tiene alto y simpático.", "Está alto y simpático."], a: "Es alto y simpático.", why: "Describing = ser.", say: "Es alto y simpático" },
          ]}
        />
      </div>

      <div className="sec">
        <h3>Speaking missions</h3>
        <div className="grid g3">
          {missions.map(([ic, t, d]) => (
            <div className="card" key={t}><div style={{ fontSize: 28 }}>{ic}</div><b>{t}</b><div className="sub" style={{ margin: "6px 0 0" }}>{d}</div></div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: 18 }}>
        <b>Model for the voice note</b>
        <p style={{ fontSize: 18, margin: "8px 0" }}>«Hola. Mi hermano se llama Michael. Tiene veintidós años. Es de Los Ángeles. Es alto y muy simpático. No es callado: es muy hablador.»</p>
        <button className="btn sm" onClick={() => speak("Hola. Mi hermano se llama Michael. Tiene veintidós años. Es de Los Ángeles. Es alto y muy simpático. No es callado: es muy hablador.")}>🔊 Listen to the model</button>
      </div>
      <TeacherNote show={teacher}>
        Mini-evaluation (10 min): she says where she's from, her age, her nationality and language; describes one family member (age, origin, two adjectives); answers four yes/no questions including two negatives; counts from 20 to 40. Then 10 minutes with her partner. Feedback on only two things: the double "no" and the agreement of adjectives and nationalities.
      </TeacherNote>
    </>
  );
}

/* ------------------------- app shell ------------------------- */

export default function App() {
  const [page, setPage] = useState(0);
  const [seen, setSeen] = useState({ 0: true });
  const [teacher, setTeacher] = useState(false);
  const [P, setP] = useState({ me: "Emily", partner: "Diego", meCity: "Los Ángeles", partnerCity: "Santiago", meK: "us", partnerK: "cl", meG: "f", partnerG: "m" });
  const [known, setKnown] = useState({});
  const set = (patch) => setP((p) => ({ ...p, ...patch }));

  const pages = [
    { t: "Welcome", c: <Cover {...{ P, set, teacher }} /> },
    { t: "Conversation", c: <Conversation {...{ P, teacher }} /> },
    { t: "Vocabulary", c: <Vocabulary {...{ known, setKnown, teacher }} /> },
    { t: "Pronunciation", c: <Pronunciation teacher={teacher} /> },
    { t: "Ser", c: <SerGrammar {...{ P, teacher }} /> },
    { t: "Numbers", c: <NumbersAges teacher={teacher} /> },
    { t: "Describing", c: <Describe teacher={teacher} /> },
    { t: "Where from?", c: <Where teacher={teacher} /> },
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
          <div className="brand">Unidad 3 · <span>¿De dónde eres?</span></div>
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
}