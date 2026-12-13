/* WToolsBox Image Resizer (pixels, percent, cm, inches).
   Runs fully in the browser. Pictures are never uploaded. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const MAX_FILES = 50, MAX_MB = 40, MAX_SIDE = 10000, MAX_AREA = 50000000;
  const PRESETS = { ig11: [1080, 1080], ig45: [1080, 1350], story: [1080, 1920], yt: [1280, 720], hd: [1920, 1080], wa: [500, 500], passport: [413, 531], a4: [2480, 3508] };

  const upload = $("upload"), fileInput = $("file-input"), selectBtn = $("select-btn");
  const fileList = $("file-list"), panel = $("panel"), unitChips = $("unit-chips");
  const dimsRow = $("dims-row"), wIn = $("w"), hIn = $("h"), lockBox = $("lock"), pctField = $("pct-field"), pctIn = $("pct"), pctChips = $("pct-chips");
  const dpiField = $("dpi-field"), dpiSel = $("dpi"), presetSel = $("preset"), origInfo = $("orig-info");
  const fmtSel = $("fmt"), quality = $("quality"), qVal = $("q-val"), fitSel = $("fit"), bgColor = $("bg-color");
  const resizeBtn = $("resize-btn"), clearBtn = $("clear-btn");
  const statusBox = $("status"), statusText = $("status-text"), bar = $("bar"), barFill = $("bar-fill");
  const resultsBox = $("results"), grid = $("result-grid"), zipBtn = $("zip-btn"), againBtn = $("again-btn");

  let items = [], results = [], dimUnit = "px", usePct = false, driver = "w", busy = false, uid = 0;

  const fmtBytes = (n) => n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(n < 10240 ? 1 : 0) + " KB" : (n / 1048576).toFixed(2) + " MB";
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const baseOf = (n) => String(n || "image").replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").trim().slice(0, 80) || "image";
  const isImage = (f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|svg|avif)$/i.test(f.name);
  const dpiVal = () => Number(dpiSel.value) || 300;
  const toPx = (v) => dimUnit === "cm" ? v / 2.54 * dpiVal() : dimUnit === "in" ? v * dpiVal() : v;
  const fromPx = (px) => dimUnit === "cm" ? String(+(px / dpiVal() * 2.54).toFixed(2)) : dimUnit === "in" ? String(+(px / dpiVal()).toFixed(3)) : String(Math.round(px));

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
    [resizeBtn, clearBtn, selectBtn, zipBtn, againBtn].forEach((el) => { if (el) el.disabled = b; });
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

  /* ---------- adding pictures ---------- */
  async function addFiles(list) {
    if (busy) return;
    clearResults();
    const files = Array.from(list || []).filter(isImage);
    if (!files.length) { say("Please choose pictures such as JPG, PNG, WebP, GIF or BMP.", "error"); return; }
    setBusy(true);
    const problems = [], hadItems = items.length > 0;
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (items.length >= MAX_FILES) { problems.push(`Only ${MAX_FILES} pictures can be added at a time.`); break; }
      if (f.size > MAX_MB * 1048576) { problems.push(`${f.name} is larger than ${MAX_MB} MB and was skipped.`); continue; }
      say(`Reading ${f.name} (${i + 1} of ${files.length})...`); progress(i / files.length); await tick();
      try {
        const img = await loadImage(f);
        if (!img.naturalWidth || !img.naturalHeight) throw new Error("x");
        items.push({ id: ++uid, file: f, name: f.name, size: f.size, w: img.naturalWidth, h: img.naturalHeight, thumb: thumbOf(img) });
      } catch (e) {
        problems.push(`${f.name} could not be opened as a picture, so it was skipped.`);
      }
    }
    progress(null); setBusy(false);
    if (!hadItems && items.length && !wIn.value && !hIn.value) seedFromFirst();
    renderList();
    if (problems.length) say(problems.join(" "), "error"); else say("");
  }
  function seedFromFirst() {
    if (!items.length) return;
    wIn.value = fromPx(items[0].w); hIn.value = fromPx(items[0].h); driver = "w";
  }
  function renderList() {
    panel.hidden = items.length === 0;
    upload.classList.toggle("compact", items.length > 0);
    selectBtn.textContent = items.length ? "Add More Pictures" : "Select Pictures";
    fileList.innerHTML = "";
    items.forEach((it, i) => {
      const card = document.createElement("div");
      card.className = "fcard";
      card.innerHTML = `<img class="thumb" src="${it.thumb}" alt="" width="96" height="72"><div class="name" title="${esc(it.name)}">${esc(it.name)}</div><div class="meta">${it.w} × ${it.h} · ${fmtBytes(it.size)}</div><button type="button" class="remove-btn" data-i="${i}" aria-label="Remove ${esc(it.name)}">&times;</button>`;
      fileList.appendChild(card);
    });
    origInfo.textContent = items.length === 0 ? "" : items.length === 1 ? `Original size: ${items[0].w} × ${items[0].h} pixels` : `${items.length} pictures. The first one is ${items[0].w} × ${items[0].h} pixels.`;
    resizeBtn.textContent = items.length > 1 ? `Resize ${items.length} Pictures` : "Resize Image";
    const lockNote = $("lock-note");
    lockNote.textContent = lockBox.checked ? (items.length > 1 ? "Each picture keeps its own shape." : "The other side changes by itself.") : "Both sides are used exactly as typed.";
  }
  fileList.addEventListener("click", (e) => {
    const b = e.target.closest(".remove-btn"); if (!b || busy) return;
    items.splice(Number(b.dataset.i), 1); clearResults();
    if (!items.length) { wIn.value = ""; hIn.value = ""; } else if (Number(b.dataset.i) === 0) seedFromFirst();
    renderList();
  });

  /* ---------- size controls ---------- */
  function setUnit(u) {
    unitChips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.v === u)));
    if (u === "pct") {
      usePct = true; dimsRow.hidden = true; pctField.hidden = false; dpiField.hidden = true;
      return;
    }
    const pw = Number(wIn.value) > 0 ? toPx(Number(wIn.value)) : 0, ph = Number(hIn.value) > 0 ? toPx(Number(hIn.value)) : 0;
    usePct = false; dimUnit = u;
    dimsRow.hidden = false; pctField.hidden = true; dpiField.hidden = !(u === "cm" || u === "in");
    wIn.value = pw ? fromPx(pw) : ""; hIn.value = ph ? fromPx(ph) : "";
    const lab = u === "cm" ? "centimetres" : u === "in" ? "inches" : "pixels";
    $("unit-label").textContent = lab; $("unit-label-h").textContent = lab;
    wIn.step = hIn.step = u === "px" ? "1" : "0.01";
  }
  unitChips.addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c || busy) return;
    setUnit(c.dataset.v);
  });
  function derive() {
    if (!items.length || !lockBox.checked) return;
    const it = items[0];
    if (driver === "w" && Number(wIn.value) > 0) hIn.value = fromPx(it.h * toPx(Number(wIn.value)) / it.w);
    if (driver === "h" && Number(hIn.value) > 0) wIn.value = fromPx(it.w * toPx(Number(hIn.value)) / it.h);
  }
  wIn.addEventListener("input", () => { driver = "w"; derive(); presetSel.value = ""; });
  hIn.addEventListener("input", () => { driver = "h"; derive(); presetSel.value = ""; });
  dpiSel.addEventListener("change", () => { /* values are shown in cm or inches, so re-derive from the driver */ derive(); });
  lockBox.addEventListener("change", () => { derive(); renderList(); });
  pctChips.addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (!c) return; pctIn.value = c.dataset.p; syncPctChips(); });
  const syncPctChips = () => pctChips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.p === String(pctIn.value))));
  pctIn.addEventListener("input", syncPctChips);
  presetSel.addEventListener("change", () => {
    const v = PRESETS[presetSel.value]; if (!v) return;
    setUnit("px");
    lockBox.checked = false; fitSel.value = "crop";
    wIn.value = v[0]; hIn.value = v[1]; renderList();
  });
  quality.addEventListener("input", () => { qVal.textContent = quality.value + "%"; });

  /* ---------- resizing ---------- */
  function targetFor(it) {
    if (usePct) {
      const p = Number(pctIn.value);
      if (!(p > 0)) throw new Error("Enter a percentage greater than 0, for example 50.");
      return { w: Math.max(1, Math.round(it.w * p / 100)), h: Math.max(1, Math.round(it.h * p / 100)), mode: "stretch" };
    }
    const wv = Number(wIn.value), hv = Number(hIn.value);
    let tw = wv > 0 ? Math.round(toPx(wv)) : 0, th = hv > 0 ? Math.round(toPx(hv)) : 0;
    if (lockBox.checked) {
      if (driver === "w" && tw > 0) th = Math.max(1, Math.round(it.h * tw / it.w));
      else if (th > 0) tw = Math.max(1, Math.round(it.w * th / it.h));
      else if (tw > 0) th = Math.max(1, Math.round(it.h * tw / it.w));
      else throw new Error("Enter a width or a height first.");
      return { w: tw, h: th, mode: "stretch" };
    }
    if (!(tw > 0 && th > 0)) throw new Error("Enter both a width and a height, or tick Keep the shape.");
    return { w: tw, h: th, mode: fitSel.value };
  }
  function newCanvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  // Draw a region of src into a dw x dh canvas. Big reductions are done in halves, which keeps the result sharper.
  function scaleTo(src, sx, sy, sw, sh, dw, dh) {
    let cur = src, rx = sx, ry = sy, rw = sw, rh = sh;
    while (rw / 2 >= dw && rh / 2 >= dh) {
      const w2 = Math.max(dw, Math.floor(rw / 2)), h2 = Math.max(dh, Math.floor(rh / 2));
      const c = newCanvas(w2, h2), x = c.getContext("2d"); x.imageSmoothingQuality = "high";
      x.drawImage(cur, rx, ry, rw, rh, 0, 0, w2, h2);
      cur = c; rx = 0; ry = 0; rw = w2; rh = h2;
    }
    const out = newCanvas(dw, dh), ox = out.getContext("2d"); ox.imageSmoothingQuality = "high";
    ox.drawImage(cur, rx, ry, rw, rh, 0, 0, dw, dh);
    return out;
  }
  function outType(file) {
    const v = fmtSel.value;
    if (v === "jpg") return { mime: "image/jpeg", ext: "jpg" };
    if (v === "png") return { mime: "image/png", ext: "png" };
    if (v === "webp") return { mime: "image/webp", ext: "webp" };
    if (file.type === "image/jpeg" || /\.jpe?g$/i.test(file.name)) return { mime: "image/jpeg", ext: "jpg" };
    if (file.type === "image/webp" || /\.webp$/i.test(file.name)) return { mime: "image/webp", ext: "webp" };
    return { mime: "image/png", ext: "png" };
  }
  async function resizeOne(it, used) {
    const t = targetFor(it);
    if (t.w > MAX_SIDE || t.h > MAX_SIDE || t.w * t.h > MAX_AREA) throw new Error(`${it.name}: the new size is too large for a browser (limit ${MAX_SIDE} pixels per side). Please use a smaller size.`);
    const img = await loadImage(it.file);
    const iw = img.naturalWidth, ih = img.naturalHeight, ty = outType(it.file);
    let canvas;
    if (t.mode === "crop") {
      let sx = 0, sy = 0, sw = iw, sh = ih;
      if (iw / ih > t.w / t.h) { sw = ih * t.w / t.h; sx = (iw - sw) / 2; } else { sh = iw * t.h / t.w; sy = (ih - sh) / 2; }
      canvas = scaleTo(img, sx, sy, sw, sh, t.w, t.h);
    } else if (t.mode === "fit") {
      const s = Math.min(t.w / iw, t.h / ih), nw = Math.max(1, Math.round(iw * s)), nh = Math.max(1, Math.round(ih * s));
      const inner = scaleTo(img, 0, 0, iw, ih, nw, nh);
      canvas = newCanvas(t.w, t.h); const x = canvas.getContext("2d");
      x.fillStyle = bgColor.value || "#ffffff"; x.fillRect(0, 0, t.w, t.h);
      x.drawImage(inner, Math.round((t.w - nw) / 2), Math.round((t.h - nh) / 2));
    } else {
      canvas = scaleTo(img, 0, 0, iw, ih, t.w, t.h);
    }
    if (ty.mime === "image/jpeg") { // JPG cannot be see-through, so put the picture on a solid colour
      const flat = newCanvas(canvas.width, canvas.height), x = flat.getContext("2d");
      x.fillStyle = bgColor.value || "#ffffff"; x.fillRect(0, 0, flat.width, flat.height); x.drawImage(canvas, 0, 0); canvas = flat;
    }
    const blob = await new Promise((r) => canvas.toBlob(r, ty.mime, ty.mime === "image/png" ? undefined : Number(quality.value) / 100));
    const cw = canvas.width, ch = canvas.height;
    canvas.width = canvas.height = 1;
    if (!blob || blob.type !== ty.mime) throw new Error(`Your browser cannot save ${ty.ext.toUpperCase()} files. Please try Chrome, Edge or Firefox.`);
    let name = `${baseOf(it.name)}-${cw}x${ch}.${ty.ext}`, n = 2;
    while (used.has(name.toLowerCase())) name = `${baseOf(it.name)}-${cw}x${ch}-${n++}.${ty.ext}`;
    used.add(name.toLowerCase());
    return { name, blob, url: URL.createObjectURL(blob), w: cw, h: ch, size: blob.size, from: it, enlarged: cw > iw * 1.01 || ch > ih * 1.01 };
  }

  async function run() {
    if (busy) return;
    if (!items.length) { say("Add at least one picture first.", "error"); return; }
    clearResults(); say(""); setBusy(true);
    const used = new Set(), problems = [];
    for (let i = 0; i < items.length; i++) {
      say(`Resizing ${items[i].name} (${i + 1} of ${items.length})...`); progress(i / items.length); await tick();
      try { results.push(await resizeOne(items[i], used)); }
      catch (e) { problems.push(e && e.message && e.message !== "x" ? e.message : `${items[i].name} could not be resized.`); if (/Enter|tick Keep/.test(problems[problems.length - 1])) break; }
    }
    progress(null); setBusy(false);
    if (results.length) {
      renderResults();
      const soft = results.some((r) => r.enlarged) ? " Some pictures were made larger, so they may look a little softer." : "";
      say((problems.length ? `${results.length} resized. ${problems.join(" ")}` : `Done. ${results.length} picture${results.length === 1 ? "" : "s"} resized.`) + soft, problems.length ? "error" : "success");
      resultsBox.scrollIntoView({ behavior: "smooth", block: "start" });
    } else say(problems.join(" ") || "Nothing could be resized.", "error");
  }
  function renderResults() {
    grid.innerHTML = "";
    results.forEach((r, i) => {
      const card = document.createElement("div");
      card.className = "rcard";
      card.innerHTML = `<img src="${r.url}" alt="${esc(r.name)}" decoding="async"><div class="fname" title="${esc(r.name)}">${esc(r.name)}</div>
        <div class="stat-row"><span>Before</span><strong>${r.from.w} × ${r.from.h}</strong></div>
        <div class="stat-row"><span>After</span><strong>${r.w} × ${r.h}</strong></div>
        <div class="stat-row"><span>File size</span><strong>${fmtBytes(r.from.size)} → ${fmtBytes(r.size)}</strong></div>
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
      save(await z.generateAsync({ type: "blob" }), "resized-images.zip"); say("ZIP file ready.", "success");
    } catch (e) { say(e.message || "The ZIP file could not be created.", "error"); }
    progress(null); setBusy(false);
  });

  resizeBtn.addEventListener("click", run);
  clearBtn.addEventListener("click", () => { if (busy) return; items = []; wIn.value = ""; hIn.value = ""; clearResults(); renderList(); say(""); });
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
  syncPctChips(); renderList();
})();
