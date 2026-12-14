/* WToolsBox Image Grid Splitter (Instagram grid and carousel pieces).
   Runs fully in the browser. Pictures are never uploaded. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const MAX_MB = 40, MAX_PIECES = 60;
  const SHAPES = { square: 1, p45: 4 / 5, p34: 3 / 4 };

  const upload = $("upload"), fileInput = $("file-input"), selectBtn = $("select-btn"), panel = $("panel");
  const canvas = $("preview"), imgInfo = $("img-info"), layoutChips = $("layout-chips"), customBox = $("custom-box");
  const rowsIn = $("rows"), colsIn = $("cols"), shapeSel = $("shape"), posX = $("pos-x"), posY = $("pos-y"), posXf = $("pos-x-field"), posYf = $("pos-y-field");
  const numSel = $("numbering"), sizeSel = $("out-size"), fmtSel = $("fmt"), quality = $("quality"), qVal = $("q-val");
  const splitBtn = $("split-btn"), clearBtn = $("clear-btn");
  const statusBox = $("status"), statusText = $("status-text"), bar = $("bar"), barFill = $("bar-fill");
  const resultsBox = $("results"), tilesEl = $("tiles"), zipBtn = $("zip-btn"), againBtn = $("again-btn"), pieceInfo = $("piece-info");

  let img = null, file = null, rows = 3, cols = 3, results = [], busy = false;

  const fmtBytes = (n) => n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(n < 10240 ? 1 : 0) + " KB" : (n / 1048576).toFixed(2) + " MB";
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const baseOf = (n) => String(n || "image").replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").trim().slice(0, 60) || "image";
  function say(text, kind) {
    statusBox.classList.remove("error", "success");
    if (kind) statusBox.classList.add(kind);
    statusText.textContent = text || "";
  }
  function progress(p) {
    if (p == null) { bar.hidden = true; barFill.style.width = "0"; return; }
    bar.hidden = false; barFill.style.width = Math.round(Math.max(0, Math.min(1, p)) * 100) + "%";
  }
  function setBusy(b) {
    busy = b;
    [splitBtn, clearBtn, selectBtn, zipBtn, againBtn].forEach((el) => { if (el) el.disabled = b; });
    tilesEl.querySelectorAll("button").forEach((el) => { el.disabled = b; });
  }
  function clearResults() {
    results.forEach((r) => URL.revokeObjectURL(r.url));
    results = []; tilesEl.innerHTML = ""; resultsBox.classList.remove("active");
  }

  /* ---------- geometry ---------- */
  function region() {
    const w = img.naturalWidth, h = img.naturalHeight;
    const shape = shapeSel.value;
    if (shape === "fit") return { sx: 0, sy: 0, sw: w, sh: h, slackX: 0, slackY: 0 };
    const ga = (cols * SHAPES[shape]) / rows; // width / height of the whole grid
    let sw, sh;
    if (w / h > ga) { sh = h; sw = h * ga; } else { sw = w; sh = w / ga; }
    const slackX = w - sw, slackY = h - sh;
    return { sx: Math.round(slackX * Number(posX.value) / 100), sy: Math.round(slackY * Number(posY.value) / 100), sw, sh, slackX, slackY };
  }
  function pieceSize(r) {
    const tw = Math.max(1, Math.floor(r.sw / cols)), th = Math.max(1, Math.floor(r.sh / rows));
    let ow = tw, oh = th;
    const target = Number(sizeSel.value);
    if (target) { ow = target; oh = Math.max(1, Math.round(target * th / tw)); }
    return { tw, th, ow, oh };
  }
  const numberOf = (r, c) => numSel.value === "post" ? (rows - 1 - r) * cols + (cols - 1 - c) + 1 : r * cols + c + 1;

  /* ---------- preview ---------- */
  function draw() {
    if (!img) return;
    const w = img.naturalWidth, h = img.naturalHeight, maxW = 760;
    const k = Math.min(1, maxW / w);
    canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
    const x = canvas.getContext("2d");
    x.drawImage(img, 0, 0, canvas.width, canvas.height);
    const r = region(), p = pieceSize(r);
    const rx = r.sx * k, ry = r.sy * k, rw = p.tw * cols * k, rh = p.th * rows * k;
    x.fillStyle = "rgba(10,40,100,0.55)";
    x.fillRect(0, 0, canvas.width, ry); x.fillRect(0, ry + rh, canvas.width, canvas.height - ry - rh);
    x.fillRect(0, ry, rx, rh); x.fillRect(rx + rw, ry, canvas.width - rx - rw, rh);
    x.strokeStyle = "#ffffff"; x.lineWidth = Math.max(2, canvas.width / 300); x.shadowColor = "rgba(0,0,0,.55)"; x.shadowBlur = 3;
    x.strokeRect(rx, ry, rw, rh);
    for (let c = 1; c < cols; c++) { x.beginPath(); x.moveTo(rx + c * p.tw * k, ry); x.lineTo(rx + c * p.tw * k, ry + rh); x.stroke(); }
    for (let rr = 1; rr < rows; rr++) { x.beginPath(); x.moveTo(rx, ry + rr * p.th * k); x.lineTo(rx + rw, ry + rr * p.th * k); x.stroke(); }
    x.shadowBlur = 0;
    const fs = Math.max(12, Math.min(34, Math.min(p.tw, p.th) * k * 0.28));
    x.font = `800 ${fs}px system-ui, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle";
    for (let rr = 0; rr < rows; rr++) for (let c = 0; c < cols; c++) {
      const cx = rx + (c + 0.5) * p.tw * k, cy = ry + (rr + 0.5) * p.th * k;
      x.fillStyle = "rgba(27,115,238,.92)"; x.beginPath(); x.arc(cx, cy, fs * 0.85, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#fff"; x.fillText(String(numberOf(rr, c)), cx, cy + 1);
    }
    posXf.hidden = !(shapeSel.value !== "fit" && r.slackX > 1);
    posYf.hidden = !(shapeSel.value !== "fit" && r.slackY > 1);
    const upscale = Number(sizeSel.value) && p.ow > p.tw * 1.01;
    pieceInfo.textContent = `${rows * cols} piece${rows * cols === 1 ? "" : "s"}, each ${p.ow} × ${p.oh} px` + (upscale ? " (the pieces are enlarged, so they may look softer)" : "") + ".";
    splitBtn.textContent = `Split into ${rows * cols} Piece${rows * cols === 1 ? "" : "s"}`;
  }
  const drawSoon = (() => { let q = 0; return () => { if (q) return; q = requestAnimationFrame(() => { q = 0; draw(); }); }; })();

  /* ---------- loading ---------- */
  async function load(f) {
    if (busy || !f) return;
    if (!/^image\//.test(f.type) && !/\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name)) { say("Please choose a picture such as a JPG, PNG or WebP file.", "error"); return; }
    if (f.size > MAX_MB * 1048576) { say(`That picture is larger than ${MAX_MB} MB. Please choose a smaller one.`, "error"); return; }
    say("Reading the picture...");
    const u = URL.createObjectURL(f), im = new Image();
    try { await new Promise((res, rej) => { im.onload = res; im.onerror = rej; im.src = u; }); }
    catch (e) { URL.revokeObjectURL(u); say("This picture could not be opened. It may be damaged or in a format your browser cannot read.", "error"); return; }
    URL.revokeObjectURL(u);
    if (!im.naturalWidth || !im.naturalHeight) { say("This picture could not be read.", "error"); return; }
    clearResults(); img = im; file = f;
    posX.value = 50; posY.value = 50;
    imgInfo.textContent = `${f.name} · ${im.naturalWidth} × ${im.naturalHeight} px · ${fmtBytes(f.size)}`;
    panel.hidden = false; upload.classList.add("compact"); selectBtn.textContent = "Choose a Different Picture";
    say(""); draw();
  }

  /* ---------- controls ---------- */
  function setLayout(v) {
    layoutChips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.v === v)));
    customBox.hidden = v !== "custom";
    if (v !== "custom") { const [c, r] = v.split("x").map(Number); cols = c; rows = r; rowsIn.value = rows; colsIn.value = cols; }
    clearResults(); drawSoon();
  }
  layoutChips.addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (c && !busy) setLayout(c.dataset.v); });
  function readCustom() {
    const r = Math.floor(Number(rowsIn.value)), c = Math.floor(Number(colsIn.value));
    if (r >= 1 && c >= 1 && r <= 10 && c <= 10 && r * c <= MAX_PIECES) { rows = r; cols = c; clearResults(); say(""); drawSoon(); }
    else if (r >= 1 && c >= 1) say(`Please choose at most ${MAX_PIECES} pieces, with no more than 10 columns and 10 rows. For example, 6 × 10.`, "error");
  }
  rowsIn.addEventListener("input", readCustom); colsIn.addEventListener("input", readCustom);
  [shapeSel, posX, posY, numSel, sizeSel].forEach((el) => el.addEventListener("input", () => { clearResults(); drawSoon(); }));
  fmtSel.addEventListener("change", () => { clearResults(); $("q-field").hidden = fmtSel.value === "png"; });
  quality.addEventListener("input", () => { qVal.textContent = quality.value + "%"; });

  /* ---------- split ---------- */
  async function split() {
    if (busy || !img) return;
    const r = region(), p = pieceSize(r);
    if (rows * cols > MAX_PIECES) { say(`Please choose at most ${MAX_PIECES} pieces.`, "error"); return; }
    clearResults(); say(""); setBusy(true);
    const mime = fmtSel.value === "png" ? "image/png" : fmtSel.value === "webp" ? "image/webp" : "image/jpeg";
    const ext = fmtSel.value === "jpeg" ? "jpg" : fmtSel.value, base = baseOf(file.name);
    try {
      const list = [];
      for (let rr = 0; rr < rows; rr++) for (let c = 0; c < cols; c++) list.push({ r: rr, c, n: numberOf(rr, c) });
      for (let i = 0; i < list.length; i++) {
        const t = list[i];
        say(`Cutting piece ${i + 1} of ${list.length}...`); progress(i / list.length); await tick();
        const cv = document.createElement("canvas"); cv.width = p.ow; cv.height = p.oh;
        const x = cv.getContext("2d"); x.imageSmoothingQuality = "high";
        if (mime === "image/jpeg") { x.fillStyle = "#ffffff"; x.fillRect(0, 0, cv.width, cv.height); }
        x.drawImage(img, r.sx + t.c * p.tw, r.sy + t.r * p.th, p.tw, p.th, 0, 0, p.ow, p.oh);
        const blob = await new Promise((res) => cv.toBlob(res, mime, mime === "image/png" ? undefined : Number(quality.value) / 100));
        cv.width = cv.height = 1;
        if (!blob || blob.type !== mime) throw new Error("Your browser cannot save " + ext.toUpperCase() + " files. Please try Chrome, Edge or Firefox.");
        t.blob = blob; t.url = URL.createObjectURL(blob); t.name = `${base}_${String(t.n).padStart(2, "0")}.${ext}`; t.w = p.ow; t.h = p.oh;
      }
      results = list;
      renderResults();
      say(`Done. ${results.length} pieces are ready.`, "success");
      resultsBox.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) { say(e.message || "The picture could not be split.", "error"); }
    progress(null); setBusy(false);
  }
  function renderResults() {
    tilesEl.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    tilesEl.innerHTML = "";
    results.forEach((t, i) => {
      const d = document.createElement("div");
      d.className = "tile";
      d.innerHTML = `<img src="${t.url}" alt="Piece ${t.n}" decoding="async"><div>${numSel.value === "post" ? "Post " : "Piece "}${t.n}</div><button type="button" class="button secondary small" data-i="${i}" aria-label="Download piece ${t.n}">Save</button>`;
      tilesEl.appendChild(d);
    });
    zipBtn.hidden = results.length < 2;
    resultsBox.classList.add("active");
  }
  function save(blob, name) {
    const u = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = u; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 2000);
  }
  tilesEl.addEventListener("click", (e) => { const b = e.target.closest("button[data-i]"); if (!b || busy) return; const t = results[Number(b.dataset.i)]; save(t.blob, t.name); });
  const scripts = {};
  const loadScript = (src) => scripts[src] || (scripts[src] = new Promise((res, rej) => {
    const s = document.createElement("script"); s.src = src; s.onload = res;
    s.onerror = () => { delete scripts[src]; rej(new Error("The ZIP tool could not be loaded. Please check your connection and try again.")); };
    document.head.appendChild(s);
  }));
  zipBtn.addEventListener("click", async () => {
    if (busy || !results.length) return;
    setBusy(true); say("Creating the ZIP file..."); progress(0.5);
    try {
      await loadScript("/assets/js/jszip.min.js");
      const z = new window.JSZip(); results.slice().sort((a, b) => a.n - b.n).forEach((t) => z.file(t.name, t.blob));
      save(await z.generateAsync({ type: "blob" }), baseOf(file.name) + "-grid.zip"); say("ZIP file ready.", "success");
    } catch (e) { say(e.message || "The ZIP file could not be created.", "error"); }
    progress(null); setBusy(false);
  });

  splitBtn.addEventListener("click", split);
  clearBtn.addEventListener("click", () => { if (busy) return; img = null; file = null; clearResults(); panel.hidden = true; upload.classList.remove("compact"); selectBtn.textContent = "Select a Picture"; say(""); });
  againBtn.addEventListener("click", () => { if (!busy) window.scrollTo({ top: 0, behavior: "smooth" }); });
  fileInput.addEventListener("change", () => { const f = fileInput.files && fileInput.files[0]; load(f).then(() => { fileInput.value = ""; }); });
  selectBtn.addEventListener("click", () => fileInput.click());
  ["dragenter", "dragover"].forEach((ev) => upload.addEventListener(ev, (e) => { e.preventDefault(); upload.classList.add("dragover"); }));
  ["dragleave", "drop"].forEach((ev) => upload.addEventListener(ev, (e) => { e.preventDefault(); upload.classList.remove("dragover"); }));
  upload.addEventListener("drop", (e) => { if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); });
  document.addEventListener("paste", (e) => { const f = e.clipboardData && e.clipboardData.files && e.clipboardData.files[0]; if (f && /^image\//.test(f.type)) { e.preventDefault(); load(f); } });
  setLayout("3x3");
})();
