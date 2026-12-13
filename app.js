const SRC = "<!DOCTYPE html>\n" + document.documentElement.outerHTML;
const $ = id => document.getElementById(id);
let data = {photos:[], video:"", site:{name:"",about:"",wa:"",ig:""}};
try { data = JSON.parse($("data").textContent); } catch(e) {}
data.site = data.site || {name:"",about:"",wa:"",ig:""};
let fcat = "All", view = [];
function el(t, c, x) { const n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; }

let cur = -1;
function render() {
  const P = data.photos, S = data.site, g = $("gal"); g.replaceChildren();
  const cats = [...new Set(P.map(p => p.cat).filter(Boolean))];
  if (fcat !== "All" && !cats.includes(fcat)) fcat = "All";
  view = P.filter(p => fcat === "All" || p.cat === fcat);
  $("s1").textContent = P.length; $("s2").textContent = new Set(P.map(p => p.loc)).size; $("s3").textContent = cats.length;
  $("count").textContent = P.length ? "Pahad ki " + P.length + " yaadein" : "";
  const ch = $("chips"); ch.replaceChildren();
  if (cats.length > 1) ["All", ...cats].forEach(c => { const x = el("button", "chip" + (c === fcat ? " on" : ""), c); x.type = "button"; x.onclick = () => { fcat = c; render(); }; ch.append(x); });
  if (!P.length) g.append(el("p", "empty", "Abhi photos upload ho rahi hain. Jaldi wapas aana! 🏔️"));
  view.forEach((p, i) => {
    const c = el("div", "card"), im = el("img"), cap = el("div", "cap");
    im.src = p.img; im.alt = p.name + " - " + p.loc; im.loading = "lazy"; c.style.animationDelay = Math.min(i, 8) * 60 + "ms";
    cap.append(el("h3", "serif", p.name), el("span", "", "📍 " + p.loc)); c.append(im, cap);
    if (p.cat) c.append(el("div", "tag", p.cat));
    c.onclick = () => openLb(i); g.append(c);
  });
  const h = $("hero");
  if (P[0]) h.style.backgroundImage = 'url("' + P[0].img + '")';
  $("aname").textContent = S.name || "";
  $("atext").textContent = S.about || "Himalaya ka ek chhota sa musafir. Pahad, jheel aur gaon ki kahaniyan apne camera mein sametta hoon.";
  const cb = $("cbtns"); cb.replaceChildren();
  const wa = (S.wa || "").replace(/\D/g, ""), ig = (S.ig || "").replace(/[^\w.]/g, "");
  if (wa) { const a = el("a", "cb wa", "💬 WhatsApp"); a.href = "https://wa.me/" + wa; a.target = "_blank"; a.rel = "noopener"; cb.append(a); }
  if (ig) { const a = el("a", "cb ig", "📸 Instagram"); a.href = "https://instagram.com/" + ig; a.target = "_blank"; a.rel = "noopener"; cb.append(a); }
  if (!wa && !ig) cb.append(el("p", "sub", "Jaldi hi contact details yahan aayengi."));
  const f = $("wafab"); f.hidden = !wa; if (wa) f.href = "https://wa.me/" + wa;
  $("sn").value = S.name || ""; $("sa").value = S.about || ""; $("sw").value = S.wa || ""; $("si").value = S.ig || "";
  const l = $("list"); l.replaceChildren();
  P.forEach((p, i) => {
    const r = el("div", "row"), im = el("img"), d = el("div"), b = el("button", "", "Delete");
    im.src = p.img; d.append(el("b", "", p.name), el("small", "", p.loc)); b.type = "button";
    b.onclick = async () => { if (b.dataset.s) { data.photos.splice(i, 1); await save(); } else { b.dataset.s = 1; b.textContent = "Pakka?"; } };
    r.append(im, d, b); l.append(r);
  });
  $("vid").value = data.video || "";
  const ok = data.video && /^[\w-]{6,20}$/.test(data.video);
  $("video").hidden = !ok; $("vlink").hidden = !ok; $("vc").replaceChildren();
  if (ok) { const x = el("iframe"); x.src = "https://www.youtube.com/embed/" + data.video; x.allowFullscreen = true; x.title = "Mountain Video"; $("vc").append(x); }
}
function openLb(i) {
  const n = view.length; if (!n) return; cur = (i + n) % n; const p = view[cur];
  $("lbi").src = p.img; $("lbt").textContent = p.name; $("lbc").textContent = p.cat || ""; $("lbs").textContent = p.story || "";
  const m = $("lbm"); m.replaceChildren(document.createTextNode("📍 " + p.loc));
  const a = el("a", "", "Map ↗"); a.href = "https://www.google.com/maps/search/" + encodeURIComponent(p.loc); a.target = "_blank"; a.rel = "noopener"; m.append(a);
  const nl = $("nearl"); nl.replaceChildren();
  (p.near || []).forEach(u => { const x = el("img"); x.src = u; x.onclick = () => { $("lbi").src = u; }; nl.append(x); });
  $("near").hidden = !(p.near && p.near.length);
  $("lb").hidden = false; document.body.style.overflow = "hidden";
}
function closeLb() { $("lb").hidden = true; document.body.style.overflow = ""; }
$("lbx").onclick = closeLb;
$("lp2").onclick = () => openLb(cur - 1);
$("ln2").onclick = () => openLb(cur + 1);
document.addEventListener("keydown", e => {
  if ($("lb").hidden) return;
  if (e.key === "Escape") closeLb(); if (e.key === "ArrowLeft") openLb(cur - 1); if (e.key === "ArrowRight") openLb(cur + 1);
});

/* Admin login: UI gate only; real protection = only the owner can publish */
const HASH = "7d99a3c03a97aea5ceed5e8df0839543fd32809a867aadbea548586406e6f67d";
function sha(s) {
  const b = [...new TextEncoder().encode(s)], l = b.length * 8;
  b.push(128); while (b.length % 64 !== 56) b.push(0);
  for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (l >>> (i * 8)) & 255);
  const K = [], H = []; let n = 2;
  for (let c = 0; c < 64; n++) {
    let p = 1; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = 0; break; }
    if (p) { if (c < 8) H[c] = (Math.sqrt(n) % 1) * 4294967296 | 0; K[c++] = (Math.cbrt(n) % 1) * 4294967296 | 0; }
  }
  const r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < b.length; o += 64) {
    const w = [];
    for (let i = 0; i < 16; i++) w[i] = (b[o + 4 * i] << 24) | (b[o + 4 * i + 1] << 16) | (b[o + 4 * i + 2] << 8) | b[o + 4 * i + 3];
    for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = (w[i - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + w[i - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10))) | 0; }
    let [A, B, C, D, E, F, G, Hh] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (Hh + (r(E, 6) ^ r(E, 11) ^ r(E, 25)) + ((E & F) ^ (~E & G)) + K[i] + w[i]) | 0;
      const t2 = ((r(A, 2) ^ r(A, 13) ^ r(A, 22)) + ((A & B) ^ (A & C) ^ (B & C))) | 0;
      Hh = G; G = F; F = E; E = (D + t1) | 0; D = C; C = B; B = A; A = (t1 + t2) | 0;
    }
    [A, B, C, D, E, F, G, Hh].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
  }
  return H.map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");
}
function remembered() { try { return localStorage.getItem("adm") === HASH; } catch (e) { return false; } }
$("abtn").onclick = () => { if (remembered()) $("admin").hidden = false; else { $("le").textContent = ""; $("login").hidden = false; } };
$("lc").onclick = () => { $("login").hidden = true; };
$("ax").onclick = () => { $("admin").hidden = true; };
$("lf").onsubmit = async e => {
  e.preventDefault();
  try {
    const h = await sha($("ln").value.trim().toLowerCase() + "|" + $("lpw").value.trim());
    if (h === HASH) {
      try { localStorage.setItem("adm", HASH); } catch (x) {}
      $("login").hidden = true; $("admin").hidden = false; $("lpw").value = "";
    } else $("le").textContent = "Name ya password galat hai.";
  } catch (err) { $("le").textContent = "Login mein dikkat aayi, page refresh karke dobara try karo."; }
};
$("lo").onclick = () => { try { localStorage.removeItem("adm"); } catch (e) {} $("admin").hidden = true; };

function shrink(file, max, wm) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = im.width * s; c.height = im.height * s;
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      const x = c.getContext("2d");
      if (wm) { const fs = Math.max(14, c.width / 38); x.font = "600 " + fs + "px Inter,Arial,sans-serif"; x.textAlign = "right"; x.fillStyle = "rgba(255,255,255,.75)"; x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = 4; x.fillText(wm, c.width - fs, c.height - fs); }
      URL.revokeObjectURL(u); res(c.toDataURL("image/jpeg", 0.8));
    };
    im.onerror = () => rej(new Error("Photo read nahi hui"));
    im.src = u;
  });
}
function say(t, ok) { const s = $("st"); s.textContent = t; s.style.color = ok === false ? "#fca5a5" : "#86efac"; s.scrollIntoView({block: "nearest"}); }
function b64(str) {
  const u = new TextEncoder().encode(str); let s = "";
  for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  return btoa(s);
}
function getTok() { try { return localStorage.getItem("ghtok") || ""; } catch (e) { return ""; } }
async function save() {
  let a = null;
  try { a = (typeof claude !== "undefined") ? await claude.use("artifact") : null; } catch (e) {}
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  const html = SRC.replace(/(<script type="application\/json" id="data">)[\s\S]*?(<\/script>)/, (m, x, y) => x + json + y);
  if (a) {
    try { await a.publish(html); } catch (e) { say("Save nahi hua: " + (e.message || e.code || "error"), false); }
    return;
  }
  const tok = getTok();
  if (tok) {
    const owner = location.hostname.split(".")[0], repo = location.pathname.split("/")[1] || "";
    const url = "https://api.github.com/repos/" + owner + "/" + repo + "/contents/index.html";
    const hd = {Authorization: "Bearer " + tok, Accept: "application/vnd.github+json", "Content-Type": "application/json"};
    try {
      say("GitHub par save ho raha hai...");
      const r1 = await fetch(url, {headers: hd, cache: "no-store"});
      if (!r1.ok) throw new Error("GitHub se file nahi mili (" + r1.status + "). Token aur repository check karo.");
      const sha = (await r1.json()).sha;
      const r2 = await fetch(url, {method: "PUT", headers: hd, body: JSON.stringify({message: "Update from admin panel", content: b64(html), sha: sha})});
      if (!r2.ok) throw new Error("Save fail (" + r2.status + "). Token mein Contents: Read and write permission do.");
      render();
      say("✅ Save ho gaya! 1-2 minute mein sabko dikhega.");
    } catch (e) { say(e.message, false); }
    return;
  }
  render();
  const u = URL.createObjectURL(new Blob([html], {type: "text/html"})), l = document.createElement("a");
  l.href = u; l.download = "index.html"; document.body.append(l); l.click(); l.remove();
  setTimeout(() => URL.revokeObjectURL(u), 3000);
  say("Token nahi laga hai, isliye save nahi hua, sirf index.html download hui. Neeche GitHub token laga do.", false);
}
$("af").onsubmit = async e => {
  e.preventDefault(); $("ae").style.color = ""; $("ae").textContent = ""; $("asv").disabled = true; $("asv").textContent = "Uploading...";
  try {
    const wm = "© " + (data.site.name || "Suraj Sanwal");
    const img = await shrink($("pf").files[0], 1100, wm);
    const near = await Promise.all([...$("pnr").files].map(f => shrink(f, 700, wm)));
    data.photos.unshift({name: $("pn").value.trim(), loc: $("pl").value.trim(), cat: $("pc").value, story: $("pst").value.trim(), img, near});
    await save();
  } catch (err) { $("ae").textContent = err.message; }
  $("asv").disabled = false; $("asv").textContent = "Add & Publish";
};
$("ssv").onclick = async () => { data.site = {name: $("sn").value.trim(), about: $("sa").value.trim(), wa: $("sw").value.trim(), ig: $("si").value.trim()}; await save(); };
$("vsv").onclick = async () => { data.video = $("vid").value.trim(); await save(); };
/* Kuch viewers (sandbox) form submit rok dete hain, isliye button click se bhi chalao */
[["lf", "#lf button[type=submit]"], ["af", "#asv"]].forEach(([f, sel]) => {
  document.querySelector(sel).addEventListener("click", e => {
    e.preventDefault();
    if ($(f).reportValidity()) $(f).onsubmit(e);
  });
});
function tokUi() { $("gts").textContent = getTok() ? "✅ Token laga hua hai" : "Token abhi nahi laga hai"; }
$("gtsv").onclick = () => {
  const v = $("gt").value.trim();
  try { if (v) { localStorage.setItem("ghtok", v); $("gt").value = ""; say("Token save ho gaya. Ab photo ya details seedha GitHub par save hongi."); } else { localStorage.removeItem("ghtok"); say("Token hata diya."); } }
  catch (e) { say("Token is browser mein save nahi ho paya.", false); }
  tokUi();
};
tokUi();
render();
window.__ready = true;
