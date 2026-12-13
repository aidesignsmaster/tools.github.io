/* WToolsBox Image Converter (JPG, PNG, WebP and more).
   Runs fully in the browser. Pictures are never uploaded. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const MAX_FILES = 50, MAX_MB = 40;
  const TYPES = { jpg: { mime: "image/jpeg", ext: "jpg" }, png: { mime: "image/png", ext: "png" }, webp: { mime: "image/webp", ext: "webp" } };

  const upload = $("upload"), fileInput = $("file-input"), selectBtn = $("select-btn");
  const fileList = $("file-list"), panel = $("panel"), fmtChips = $("fmt-chips");
  const qField = $("q-field"), quality = $("quality"), qVal = $("q-val"), bgSel = $("bg-select"), bgColor = $("bg-color"), bgNote = $("bg-note");
  const convertBtn = $("convert-btn"), clearBtn = $("clear-btn");
  const statusBox = $("status"), statusText = $("status-text"), bar = $("bar"), barFill = $("bar-fill");
  const resultsBox = $("results"), grid = $("result-grid"), zipBtn = $("zip-btn"), againBtn = $("again-btn");

  let items = [], results = [], fmt = "jpg", busy = false, uid = 0;

  const fmtBytes = (n) => n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(n < 10240 ? 1 : 0) + " KB" : (n / 1048576).toFixed(2) + " MB";
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const baseOf = (n) => String(n || "image").replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").trim().slice(0, 80) || "image";
  const isSvg = (f) => f.type === "image/svg+xml" || /\.svg$/i.test(f.name);
  const isImage = (f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|svg|avif|ico)$/i.test(f.name);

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
    [convertBtn, clearBtn, selectBtn, zipBtn, againBtn].forEach((el) => { if (el) el.disabled = b; });
    document.querySelectorAll("#file-list .remove-btn, #result-grid .button").forEach((el) => { el.disabled = b; });
  }
  function clearResults() {
    results.forEach((r) => URL.revokeObjectURL(r.url));
    results = []; grid.innerHTML = ""; resultsBox.classList.remove("active");
  }

  function loadImage(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); res(img); };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("x")); };
      img.src = url;
    });
  }
  function thumbOf(img) {
    const c = document.createElement("canvas"); c.width = c.height = 96;
    const x = c.getContext("2d"), w0 = img.naturalWidth || 96, h0 = img.naturalHeight || 96, s = Math.max(96 / w0, 96 / h0);
    x.fillStyle = "#f2f9ff"; x.fillRect(0, 0, 96, 96);
    x.drawImage(img, (96 - w0 * s) / 2, (96 - h0 * s) / 2, w0 * s, h0 * s);
    return c.toDataURL("image/jpeg", 0.6);
  }

  function hasAlpha(img) {
    try {
      const w0 = img.naturalWidth || 1, h0 = img.naturalHeight || 1, k = Math.min(1, 160 / Math.max(w0, h0));
      const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
      const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height);
      const d = x.getImageData(0, 0, c.width, c.height).data;
      for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return true;
    } catch (e) { /* ignore */ }
    return false;
  }

  async function addFiles(list) {
    if (busy) return;
    clearResults();
    const files = Array.from(list || []).filter(isImage);
    if (!files.length) { say("Please choose pictures such as JPG, PNG, WebP, GIF, BMP or SVG.", "error"); return; }
    setBusy(true);
    const problems = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (items.length >= MAX_FILES) { problems.push(`Only ${MAX_FILES} pictures can be added at a time.`); break; }
      if (f.size > MAX_MB * 1048576) { problems.push(`${f.name} is larger than ${MAX_MB} MB and was skipped.`); continue; }
      say(`Reading ${f.name} (${i + 1} of ${files.length})...`); progress(i / files.length); await tick();
      try {
        const img = await loadImage(f);
        items.push({ id: ++uid, file: f, name: f.name, size: f.size, w: img.naturalWidth || 0, h: img.naturalHeight || 0, thumb: thumbOf(img), alpha: hasAlpha(img) });
      } catch (e) {
        problems.push(`${f.name} could not be opened as a picture, so it was skipped.`);
      }
    }
    progress(null); setBusy(false); renderList();
    if (problems.length) say(problems.join(" "), "error"); else say("");
  }

  function renderList() {
    panel.hidden = items.length === 0;
    upload.classList.toggle("compact", items.length > 0);
    selectBtn.textContent = items.length ? "Add More Pictures" : "Select Pictures";
    fileList.innerHTML = "";
    items.forEach((it, i) => {
      const card = document.createElement("div");
      card.className = "fcard";
      card.innerHTML = `<img class="thumb" src="${it.thumb}" alt="" width="96" height="72"><div class="name" title="${esc(it.name)}">${esc(it.name)}</div><div class="meta">${it.w && it.h ? it.w + " × " + it.h + " · " : ""}${fmtBytes(it.size)}${it.alpha ? " · see-through" : ""}</div><button type="button" class="remove-btn" data-i="${i}" aria-label="Remove ${esc(it.name)}">&times;</button>`;
      fileList.appendChild(card);
    });
    updateBg();
    convertBtn.textContent = items.length > 1 ? `Convert ${items.length} Pictures to ${TYPES[fmt].ext.toUpperCase()}` : `Convert to ${TYPES[fmt].ext.toUpperCase()}`;
  }
  fileList.addEventListener("click", (e) => {
    const b = e.target.closest(".remove-btn"); if (!b || busy) return;
    items.splice(Number(b.dataset.i), 1); clearResults(); renderList();
  });

  function syncFormat() {
    fmtChips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.v === fmt)));
    qField.hidden = fmt === "png";
    bgSel.querySelector('option[value="keep"]').disabled = fmt === "jpg";
    bgSel.value = bgByFmt[fmt];
    renderList();
  }
  fmtChips.addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (!c || busy) return; fmt = c.dataset.v; clearResults(); syncFormat(); });
  const bgByFmt = { jpg: "white", png: "keep", webp: "keep" };
  function updateBg() {
    bgColor.hidden = bgSel.value !== "custom";
    const n = items.filter((i) => i.alpha).length;
    let msg;
    if (!items.length) msg = "";
    else if (fmt !== "jpg" && bgSel.value === "keep") msg = n ? `${n} of ${items.length} picture${items.length === 1 ? "" : "s"} ${n === 1 ? "has" : "have"} see-through areas. They stay see-through.` : "None of your pictures has see-through areas, so there is nothing to fill.";
    else msg = n ? `The colour fills the see-through areas of ${n} of ${items.length} picture${items.length === 1 ? "" : "s"}.` : "None of your pictures has see-through areas, so the colour will not change anything. It only shows where a picture is see-through.";
    bgNote.textContent = msg;
  }
  bgSel.addEventListener("change", () => { bgByFmt[fmt] = bgSel.value; updateBg(); });
  bgColor.addEventListener("input", updateBg);
  quality.addEventListener("input", () => { qVal.textContent = quality.value + "%"; });

  function fillColour() {
    const v = bgSel.value;
    if (v === "white") return "#ffffff";
    if (v === "black") return "#000000";
    if (v === "custom") return bgColor.value || "#ffffff";
    return fmt === "jpg" ? "#ffffff" : null;
  }
  async function convertOne(it, used) {
    const img = await loadImage(it.file);
    let w = img.naturalWidth || 0, h = img.naturalHeight || 0;
    if (!w || !h) { w = 1024; h = 1024; }
    if (isSvg(it.file)) { const s = Math.max(1, 1024 / Math.max(w, h)); w = Math.round(w * s); h = Math.round(h * s); }
    if (w * h > 60000000) throw new Error(`${it.name} is too large to convert safely in a browser.`);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d");
    const fill = fillColour();
    if (fill) { x.fillStyle = fill; x.fillRect(0, 0, w, h); }
    x.imageSmoothingQuality = "high";
    x.drawImage(img, 0, 0, w, h);
    const t = TYPES[fmt];
    const blob = await new Promise((r) => c.toBlob(r, t.mime, fmt === "png" ? undefined : Number(quality.value) / 100));
    c.width = c.height = 1;
    if (!blob || blob.type !== t.mime) throw new Error(`Your browser cannot save ${t.ext.toUpperCase()} files. Please try Chrome, Edge or Firefox.`);
    let name = baseOf(it.name), same = new RegExp("\\." + (t.ext === "jpg" ? "jpe?g" : t.ext) + "$", "i").test(it.name);
    let out = name + (same ? "-converted" : "") + "." + t.ext, n = 2;
    while (used.has(out.toLowerCase())) { out = name + (same ? "-converted" : "") + "-" + n++ + "." + t.ext; }
    used.add(out.toLowerCase());
    return { name: out, blob, url: URL.createObjectURL(blob), w, h, size: blob.size, from: it };
  }

  async function run() {
    if (busy) return;
    if (!items.length) { say("Add at least one picture first.", "error"); return; }
    clearResults(); say(""); setBusy(true);
    const used = new Set(), problems = [];
    for (let i = 0; i < items.length; i++) {
      say(`Converting ${items[i].name} (${i + 1} of ${items.length})...`); progress(i / items.length); await tick();
      try { results.push(await convertOne(items[i], used)); } catch (e) { problems.push(e && e.message && e.message !== "x" ? e.message : `${items[i].name} could not be converted.`); }
    }
    progress(null); setBusy(false);
    if (results.length) {
      renderResults();
      say(problems.length ? `${results.length} converted. ${problems.join(" ")}` : `Done. ${results.length} picture${results.length === 1 ? "" : "s"} converted.`, problems.length ? "error" : "success");
      resultsBox.scrollIntoView({ behavior: "smooth", block: "start" });
    } else say(problems.join(" ") || "Nothing could be converted.", "error");
  }

  function renderResults() {
    grid.innerHTML = "";
    results.forEach((r, i) => {
      const card = document.createElement("div");
      card.className = "rcard";
      card.innerHTML = `<img src="${r.url}" alt="${esc(r.name)}" decoding="async"><div class="fname" title="${esc(r.name)}">${esc(r.name)}</div>
        <div class="stat-row"><span>Before</span><strong>${esc(r.from.name.split(".").pop().toUpperCase())} · ${fmtBytes(r.from.size)}</strong></div>
        <div class="stat-row"><span>After</span><strong>${esc(TYPES[fmt].ext.toUpperCase())} · ${fmtBytes(r.size)}</strong></div>
        <div class="stat-row"><span>Pixel size</span><strong>${r.w} × ${r.h}</strong></div>
        <button type="button" class="button secondary small" data-i="${i}">Download</button>`;
      grid.appendChild(card);
    });
    zipBtn.hidden = results.length < 2;
    resultsBox.classList.add("active");
  }
  function save(blob, name) {
    const u = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = u; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 2000);
  }
  grid.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]"); if (!b || busy) return;
    const r = results[Number(b.dataset.i)]; save(r.blob, r.name);
  });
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
      const z = new window.JSZip(); results.forEach((r) => z.file(r.name, r.blob));
      save(await z.generateAsync({ type: "blob" }), "converted-images.zip"); say("ZIP file ready.", "success");
    } catch (e) { say(e.message || "The ZIP file could not be created.", "error"); }
    progress(null); setBusy(false);
  });

  convertBtn.addEventListener("click", run);
  clearBtn.addEventListener("click", () => { if (busy) return; items = []; clearResults(); renderList(); say(""); });
  againBtn.addEventListener("click", () => { if (!busy) window.scrollTo({ top: 0, behavior: "smooth" }); });
  fileInput.addEventListener("change", () => { const f = fileInput.files; addFiles(f).then(() => { fileInput.value = ""; }); });
  selectBtn.addEventListener("click", () => fileInput.click());
  ["dragenter", "dragover"].forEach((ev) => upload.addEventListener(ev, (e) => { e.preventDefault(); upload.classList.add("dragover"); }));
  ["dragleave", "drop"].forEach((ev) => upload.addEventListener(ev, (e) => { e.preventDefault(); upload.classList.remove("dragover"); }));
  upload.addEventListener("drop", (e) => { if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files); });
  document.addEventListener("paste", (e) => {
    const files = Array.from((e.clipboardData && e.clipboardData.files) || []).filter(isImage);
    if (files.length) { e.preventDefault(); addFiles(files); }
  });
  syncFormat();
})();
