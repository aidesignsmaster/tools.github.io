/* WToolsBox PDF Merger & Splitter.
   Runs fully in the browser. Files are never uploaded.
   pdf-lib and JSZip are loaded from this site only when they are needed. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const MAX_FILES = 30;
  const MAX_FILE_MB = 150;
  const MAX_OUTPUTS = 500;

  const upload = $("upload"), fileInput = $("file-input"), selectBtn = $("select-btn"), uTitle = $("u-title"), uSub = $("u-sub");
  const modeSeg = $("mode-seg");
  const mergePanel = $("merge-panel"), splitPanel = $("split-panel");
  const fileList = $("file-list"), outName = $("out-name"), mergeBtn = $("merge-btn"), mergeClear = $("merge-clear");
  const splitInfo = $("split-info"), splitChips = $("split-chips"), splitBtn = $("split-btn"), splitClear = $("split-clear");
  const optRanges = $("opt-ranges"), optEvery = $("opt-every"), optSize = $("opt-size");
  const rangesInput = $("ranges"), rangesOut = $("ranges-out"), everyN = $("every-n"), maxMb = $("max-mb"), sizeChips = $("size-chips");
  const statusBox = $("status"), statusText = $("status-text"), bar = $("bar"), barFill = $("bar-fill");
  const resultsBox = $("results"), resultList = $("result-list"), zipBtn = $("zip-btn"), resetBtn = $("reset-btn");

  let mode = "merge", splitMode = "ranges", busy = false, uid = 0;
  let mergeFiles = [];
  let splitFile = null;
  let results = [];
  let zipName = "pdf-files.zip";

  /* ---------- helpers ---------- */
  const fmtBytes = (n) => n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(n < 10240 ? 1 : 0) + " KB" : (n / 1048576).toFixed(2) + " MB";
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeName = (s, fallback) => {
    const v = String(s || "").replace(/\.pdf$/i, "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").trim().slice(0, 80);
    return v || fallback;
  };
  const scripts = {};
  const loadScript = (src) => {
    if (scripts[src]) return scripts[src];
    scripts[src] = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src; s.async = true; s.onload = res;
      s.onerror = () => { delete scripts[src]; rej(new Error("A required file could not be loaded. Please check your connection and try again.")); };
      document.head.appendChild(s);
    });
    return scripts[src];
  };
  const getPdfLib = async () => { await loadScript("/assets/js/pdf-lib.min.js"); return window.PDFLib; };
  const getZip = async () => { await loadScript("/assets/js/jszip.min.js"); return window.JSZip; };
  const warm = () => { getPdfLib().catch(() => {}); };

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
    [mergeBtn, mergeClear, splitBtn, splitClear, selectBtn, zipBtn, resetBtn].forEach((el) => { if (el) el.disabled = b; });
    document.querySelectorAll("#file-list .li-btn, #result-list .button").forEach((el) => { el.disabled = b; });
  }
  function clearResults() {
    results = []; resultList.innerHTML = ""; resultsBox.classList.remove("active");
  }

  /* ---------- read a PDF ---------- */
  async function inspect(file) {
    if (file.size > MAX_FILE_MB * 1048576) throw new Error(`${file.name} is larger than ${MAX_FILE_MB} MB. That is too big to handle safely in a browser.`);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const { PDFDocument } = await getPdfLib();
    let doc;
    try {
      doc = await PDFDocument.load(bytes, { updateMetadata: false });
    } catch (e) {
      if (/encrypt/i.test(String((e && e.message) || e))) throw new Error(`${file.name} is password protected. Remove the password first, then try again.`);
      throw new Error(`${file.name} could not be read. It may be damaged or not a real PDF.`);
    }
    return { id: ++uid, name: file.name, size: file.size, bytes, pages: doc.getPageCount(), doc };
  }
  const isPdf = (f) => /\.pdf$/i.test(f.name) || f.type === "application/pdf";

  async function addFiles(list) {
    if (busy) return;
    clearResults();
    const files = Array.from(list || []);
    const pdfs = files.filter(isPdf);
    if (!pdfs.length) { say("Please choose PDF files. Other file types are not supported here.", "error"); return; }
    setBusy(true);
    const problems = [];
    try {
      if (mode === "merge") {
        for (let i = 0; i < pdfs.length; i++) {
          if (mergeFiles.length >= MAX_FILES) { problems.push(`Only ${MAX_FILES} files can be merged at a time.`); break; }
          say(`Reading ${pdfs[i].name} (${i + 1} of ${pdfs.length})...`); progress(i / pdfs.length); await tick();
          try { mergeFiles.push(await inspect(pdfs[i])); } catch (e) { problems.push(e.message); }
        }
        renderMerge();
      } else {
        say(`Reading ${pdfs[0].name}...`); progress(0.3); await tick();
        try { splitFile = await inspect(pdfs[0]); } catch (e) { problems.push(e.message); }
        if (pdfs.length > 1 && !problems.length) problems.push("Split works on one PDF at a time, so only the first file was used.");
        renderSplit();
      }
    } catch (e) {
      problems.push(e.message || "Something went wrong while reading the file.");
    }
    progress(null); setBusy(false);
    if (problems.length) say(problems.join(" "), "error"); else say("");
    syncUpload();
  }

  /* ---------- merge UI ---------- */
  function renderMerge() {
    mergePanel.hidden = mergeFiles.length === 0;
    fileList.innerHTML = "";
    mergeFiles.forEach((f, i) => {
      const row = document.createElement("div");
      row.className = "li";
      row.innerHTML = `<div class="li-text"><span class="li-name">${i + 1}. ${esc(f.name)}</span><span class="li-sub">${f.pages} page${f.pages === 1 ? "" : "s"} &middot; ${fmtBytes(f.size)}</span></div>
        <button type="button" class="li-btn" data-act="up" data-i="${i}" aria-label="Move ${esc(f.name)} up"${i === 0 ? " disabled" : ""}>&#9650;</button>
        <button type="button" class="li-btn" data-act="down" data-i="${i}" aria-label="Move ${esc(f.name)} down"${i === mergeFiles.length - 1 ? " disabled" : ""}>&#9660;</button>
        <button type="button" class="li-btn" data-act="del" data-i="${i}" aria-label="Remove ${esc(f.name)}">&times;</button>`;
      fileList.appendChild(row);
    });
    const total = mergeFiles.reduce((s, f) => s + f.pages, 0);
    mergeBtn.textContent = mergeFiles.length > 1 ? `Merge ${mergeFiles.length} PDFs (${total} pages)` : "Merge PDF Files";
  }
  fileList.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b || busy) return;
    const i = Number(b.dataset.i), act = b.dataset.act;
    clearResults();
    if (act === "del") mergeFiles.splice(i, 1);
    if (act === "up" && i > 0) [mergeFiles[i - 1], mergeFiles[i]] = [mergeFiles[i], mergeFiles[i - 1]];
    if (act === "down" && i < mergeFiles.length - 1) [mergeFiles[i + 1], mergeFiles[i]] = [mergeFiles[i], mergeFiles[i + 1]];
    renderMerge(); syncUpload();
  });

  async function doMerge() {
    if (mergeFiles.length < 2) { say("Add at least two PDF files to merge them. To take pages out of one PDF, use the Split tab.", "error"); return; }
    const { PDFDocument } = await getPdfLib();
    const out = await PDFDocument.create();
    const n = mergeFiles.length;
    let pages = 0;
    for (let i = 0; i < n; i++) {
      say(`Adding file ${i + 1} of ${n}...`); progress(i / (n + 1)); await tick();
      const f = mergeFiles[i];
      const copied = await out.copyPages(f.doc, f.doc.getPageIndices());
      copied.forEach((p) => out.addPage(p));
      pages += copied.length;
    }
    say("Saving the merged PDF..."); progress(n / (n + 1)); await tick();
    const bytes = await out.save();
    const name = safeName(outName.value, "merged") + ".pdf";
    results = [{ name, bytes, note: `${pages} pages` }];
    zipName = "merged-pdf.zip";
  }

  /* ---------- split UI ---------- */
  function renderSplit() {
    splitPanel.hidden = !splitFile;
    if (!splitFile) { splitInfo.innerHTML = ""; return; }
    splitInfo.innerHTML = `<div class="li"><div class="li-text"><span class="li-name">${esc(splitFile.name)}</span><span class="li-sub">${splitFile.pages} page${splitFile.pages === 1 ? "" : "s"} &middot; ${fmtBytes(splitFile.size)}</span></div>
      <button type="button" class="li-btn" data-act="remove" aria-label="Remove this PDF">&times;</button></div>`;
    rangesInput.placeholder = splitFile.pages > 1 ? `e.g. 1-${Math.min(3, splitFile.pages)}, ${Math.min(5, splitFile.pages)}` : "1";
    everyN.max = String(splitFile.pages);
  }
  splitInfo.addEventListener("click", (e) => {
    if (!e.target.closest("[data-act='remove']") || busy) return;
    splitFile = null; clearResults(); renderSplit(); syncUpload(); say("");
  });
  function setSplitMode(v) {
    splitMode = v;
    splitChips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.v === v)));
    optRanges.hidden = v !== "ranges"; optEvery.hidden = v !== "every"; optSize.hidden = v !== "size";
    clearResults(); say("");
  }
  splitChips.addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (c && !busy) setSplitMode(c.dataset.v); });
  sizeChips.addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c || busy) return;
    maxMb.value = c.dataset.mb; syncSizeChips();
  });
  const syncSizeChips = () => sizeChips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.mb === String(maxMb.value))));
  maxMb.addEventListener("input", syncSizeChips);

  function parseRanges(text, n) {
    const cleaned = String(text || "").replace(/\s*[-\u2013\u2014]\s*/g, "-");
    const tokens = cleaned.split(/[,;\s]+/).map((s) => s.trim()).filter(Boolean);
    if (!tokens.length) throw new Error("Type the pages you want, for example 1-3, 5, 8-10.");
    return tokens.map((t) => {
      let a, b, m;
      if ((m = t.match(/^(\d+)$/))) { a = b = Number(m[1]); }
      else if ((m = t.match(/^(\d+)-(\d*)$/))) { a = Number(m[1]); b = m[2] ? Number(m[2]) : n; }
      else throw new Error(`“${t}” is not a valid page or range. Use numbers like 1-3, 5, 8-10.`);
      if (a < 1 || a > n) throw new Error(`Page ${a} is outside this PDF, which has ${n} page${n === 1 ? "" : "s"}.`);
      if (b < 1 || b > n) throw new Error(`Page ${b} is outside this PDF, which has ${n} page${n === 1 ? "" : "s"}.`);
      if (a > b) throw new Error(`The range ${a}-${b} goes backwards. Write it as ${b}-${a}.`);
      return { a, b };
    });
  }
  const range = (from, toExclusive) => { const r = []; for (let i = from; i < toExclusive; i++) r.push(i); return r; };

  async function doSplit() {
    const { PDFDocument } = await getPdfLib();
    const src = splitFile.doc, n = splitFile.pages, base = safeName(splitFile.name, "document");
    const make = async (indices) => {
      const d = await PDFDocument.create();
      const pgs = await d.copyPages(src, indices);
      pgs.forEach((p) => d.addPage(p));
      return d.save();
    };
    const out = [];
    zipName = base + "-split.zip";

    if (splitMode === "ranges") {
      const rs = parseRanges(rangesInput.value, n);
      if (rangesOut.value === "one") {
        const idx = []; rs.forEach((r) => idx.push(...range(r.a - 1, r.b)));
        say("Building your PDF..."); progress(0.5); await tick();
        out.push({ name: `${base}_extracted.pdf`, bytes: await make(idx), note: `${idx.length} page${idx.length === 1 ? "" : "s"}` });
      } else {
        if (rs.length > MAX_OUTPUTS) throw new Error(`That would create more than ${MAX_OUTPUTS} files. Please use fewer ranges.`);
        for (let i = 0; i < rs.length; i++) {
          say(`Creating file ${i + 1} of ${rs.length}...`); progress(i / rs.length); await tick();
          const r = rs[i], label = r.a === r.b ? `page_${r.a}` : `pages_${r.a}-${r.b}`;
          out.push({ name: `${base}_${label}.pdf`, bytes: await make(range(r.a - 1, r.b)), note: r.a === r.b ? "1 page" : `${r.b - r.a + 1} pages` });
        }
      }
    } else if (splitMode === "each") {
      if (n > MAX_OUTPUTS) throw new Error(`This PDF has ${n} pages, which would create more than ${MAX_OUTPUTS} files. Use "Every N pages" instead.`);
      const w = String(n).length;
      for (let i = 0; i < n; i++) {
        say(`Creating page ${i + 1} of ${n}...`); progress(i / n); if (i % 5 === 0) await tick();
        out.push({ name: `${base}_page_${String(i + 1).padStart(w, "0")}.pdf`, bytes: await make([i]), note: "1 page" });
      }
    } else if (splitMode === "every") {
      const k = Math.floor(Number(everyN.value));
      if (!(k >= 1)) throw new Error("Enter how many pages each file should have, for example 10.");
      const parts = Math.ceil(n / k);
      if (parts > MAX_OUTPUTS) throw new Error(`That would create ${parts} files. Please use a larger number.`);
      for (let p = 0; p < parts; p++) {
        const from = p * k, to = Math.min(n, from + k);
        say(`Creating file ${p + 1} of ${parts}...`); progress(p / parts); await tick();
        out.push({ name: `${base}_part_${p + 1}.pdf`, bytes: await make(range(from, to)), note: `pages ${from + 1}-${to}` });
      }
    } else {
      const mb = Number(maxMb.value);
      if (!(mb >= 0.1 && mb <= 500)) throw new Error("Enter a maximum size between 0.1 and 500 MB.");
      const limit = Math.floor(mb * 1000000);
      let start = 0, part = 0;
      while (start < n) {
        part++;
        say(`Working on part ${part} (page ${start + 1} of ${n})...`); progress(start / n); await tick();
        let best = { count: 1, bytes: await make([start]) };
        if (best.bytes.length > limit) {
          out.push({ name: `${base}_part_${part}.pdf`, bytes: best.bytes, note: `page ${start + 1} alone is ${fmtBytes(best.bytes.length)}, larger than your limit`, over: true });
          start += 1; continue;
        }
        let bad = 0;
        while (start + best.count < n) {
          const tryCount = Math.min(n - start, best.count * 2);
          const b = await make(range(start, start + tryCount));
          if (b.length <= limit) { best = { count: tryCount, bytes: b }; } else { bad = tryCount; break; }
        }
        if (bad) {
          let lo = best.count, hi = bad;
          while (hi - lo > 1) {
            const mid = Math.floor((lo + hi) / 2);
            const b = await make(range(start, start + mid));
            if (b.length <= limit) { lo = mid; best = { count: mid, bytes: b }; } else { hi = mid; }
          }
        }
        if (out.length >= MAX_OUTPUTS) throw new Error(`That would create more than ${MAX_OUTPUTS} files. Please use a larger size.`);
        out.push({ name: `${base}_part_${part}.pdf`, bytes: best.bytes, note: `pages ${start + 1}-${start + best.count} · ${fmtBytes(best.bytes.length)}` });
        start += best.count;
      }
    }
    results = out;
  }

  /* ---------- results ---------- */
  function renderResults() {
    resultList.innerHTML = "";
    results.forEach((r, i) => {
      const row = document.createElement("div");
      row.className = "li";
      const size = fmtBytes(r.bytes.length);
      row.innerHTML = `<div class="li-text"><span class="li-name">${esc(r.name)}</span><span class="li-sub"${r.over ? ' style="color:#b3261e"' : ""}>${esc(r.note)}${r.note.indexOf(size) === -1 ? " &middot; " + size : ""}</span></div>
        <button type="button" class="button small" data-i="${i}">Download</button>`;
      resultList.appendChild(row);
    });
    zipBtn.hidden = results.length < 2;
    resultsBox.classList.add("active");
  }
  function save(blob, name) {
    const u = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = u; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 2000);
  }
  resultList.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]"); if (!b || busy) return;
    const r = results[Number(b.dataset.i)];
    save(new Blob([r.bytes], { type: "application/pdf" }), r.name);
  });
  zipBtn.addEventListener("click", async () => {
    if (busy || !results.length) return;
    setBusy(true); say("Creating the ZIP file..."); progress(0.5);
    try {
      const JSZip = await getZip();
      const z = new JSZip();
      results.forEach((r) => z.file(r.name, r.bytes));
      const blob = await z.generateAsync({ type: "blob" });
      save(blob, zipName); say("ZIP file ready.", "success");
    } catch (e) { say(e.message || "The ZIP file could not be created.", "error"); }
    progress(null); setBusy(false);
  });

  async function run(kind) {
    if (busy) return;
    clearResults(); say(""); setBusy(true);
    try {
      if (kind === "merge") await doMerge(); else await doSplit();
      if (results.length) {
        renderResults();
        say(kind === "merge" ? "Done. Your merged PDF is ready to download." : `Done. ${results.length} file${results.length === 1 ? "" : "s"} ready to download.`, "success");
        resultsBox.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch (e) {
      clearResults();
      say(e && e.message ? e.message : "Something went wrong. Please try again with a smaller file.", "error");
    }
    progress(null); setBusy(false);
  }
  mergeBtn.addEventListener("click", () => run("merge"));
  splitBtn.addEventListener("click", () => run("split"));
  mergeClear.addEventListener("click", () => { if (busy) return; mergeFiles = []; clearResults(); renderMerge(); syncUpload(); say(""); });
  splitClear.addEventListener("click", () => { if (busy) return; splitFile = null; clearResults(); renderSplit(); syncUpload(); say(""); });
  resetBtn.addEventListener("click", () => { if (busy) return; clearResults(); say(""); window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* ---------- mode switch + upload box ---------- */
  function syncUpload() {
    const has = mode === "merge" ? mergeFiles.length > 0 : !!splitFile;
    upload.classList.toggle("compact", has);
    if (mode === "merge") {
      uTitle.textContent = "Add the PDF files you want to merge";
      selectBtn.textContent = has ? "Add More PDFs" : "Select PDF Files";
      uSub.innerHTML = "Up to 30 files &middot; drag, drop or tap to choose";
      fileInput.multiple = true;
    } else {
      uTitle.textContent = "Add the PDF you want to split";
      selectBtn.textContent = has ? "Choose a Different PDF" : "Select a PDF";
      uSub.innerHTML = "One PDF at a time &middot; drag, drop or tap to choose";
      fileInput.multiple = false;
    }
    mergePanel.hidden = !(mode === "merge" && mergeFiles.length);
    splitPanel.hidden = !(mode === "split" && splitFile);
  }
  modeSeg.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-v]"); if (!b || busy || b.dataset.v === mode) return;
    mode = b.dataset.v;
    modeSeg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    clearResults(); say(""); syncUpload();
  });
  fileInput.addEventListener("change", () => { const f = fileInput.files; addFiles(f).then(() => { fileInput.value = ""; }); });
  selectBtn.addEventListener("click", () => { warm(); fileInput.click(); });
  selectBtn.addEventListener("pointerenter", warm, { once: true });
  ["dragenter", "dragover"].forEach((ev) => upload.addEventListener(ev, (e) => { e.preventDefault(); upload.classList.add("dragover"); }));
  ["dragleave", "drop"].forEach((ev) => upload.addEventListener(ev, (e) => { e.preventDefault(); upload.classList.remove("dragover"); }));
  upload.addEventListener("drop", (e) => { if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files); });

  setSplitMode("ranges"); syncSizeChips(); syncUpload();
})();
