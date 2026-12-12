/* WToolsBox Image to PDF (JPG, PNG, WebP, GIF, BMP to PDF).
   Runs fully in the browser. Pictures are never uploaded.
   pdf-lib is loaded from this site only when it is needed. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const MAX_FILES = 50;
  const MAX_IMAGE_MB = 40;
  const PT = { a4: [595.28, 841.89], letter: [612, 792] };
  const QUALITY = { best: { side: 0, q: 0.95 }, balanced: { side: 2000, q: 0.8 }, small: { side: 1500, q: 0.7 }, tiny: { side: 1000, q: 0.6 } };
  const MARGIN = { none: 0, small: 18, big: 40 };

  const upload = $("upload"), fileInput = $("file-input"), selectBtn = $("select-btn"), uSub = $("u-sub");
  const panel = $("panel"), list = $("file-list"), pageChips = $("page-chips"), qChips = $("q-chips");
  const orientSel = $("orient"), marginSel = $("margin"), outName = $("out-name");
  const convertBtn = $("convert-btn"), clearBtn = $("clear-btn");
  const statusBox = $("status"), statusText = $("status-text"), bar = $("bar"), barFill = $("bar-fill");
  const resultsBox = $("results"), resultList = $("result-list"), againBtn = $("again-btn");

  let items = [], uid = 0, busy = false, pageSize = "a4", qMode = "best", result = null;

  const fmtBytes = (n) => n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(n < 10240 ? 1 : 0) + " KB" : (n / 1048576).toFixed(2) + " MB";
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeName = (s) => (String(s || "").replace(/\.pdf$/i, "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").trim().slice(0, 80)) || "images";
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
    [convertBtn, clearBtn, selectBtn, againBtn].forEach((el) => { if (el) el.disabled = b; });
    list.querySelectorAll(".li-btn").forEach((el) => { el.disabled = b || el.dataset.lock === "1"; });
  }
  function clearResult() { result = null; resultList.innerHTML = ""; resultsBox.classList.remove("active"); }

  /* ---------- reading pictures ---------- */
  function loadImage(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); res(img); };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("x")); };
      img.src = url;
    });
  }
  function thumbOf(img) {
    const c = document.createElement("canvas"); c.width = c.height = 88;
    const x = c.getContext("2d"), s = Math.max(88 / img.naturalWidth, 88 / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    x.fillStyle = "#fff"; x.fillRect(0, 0, 88, 88);
    x.drawImage(img, (88 - w) / 2, (88 - h) / 2, w, h);
    return c.toDataURL("image/jpeg", 0.6);
  }
  const isImage = (f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name);

  async function addFiles(fileList) {
    if (busy) return;
    clearResult();
    const files = Array.from(fileList || []).filter(isImage);
    if (!files.length) { say("Please choose pictures (JPG, PNG, WebP, GIF or BMP).", "error"); return; }
    setBusy(true);
    const problems = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (items.length >= MAX_FILES) { problems.push(`Only ${MAX_FILES} pictures can be added at a time.`); break; }
      if (f.size > MAX_IMAGE_MB * 1048576) { problems.push(`${f.name} is larger than ${MAX_IMAGE_MB} MB and was skipped.`); continue; }
      say(`Reading ${f.name} (${i + 1} of ${files.length})...`); progress(i / files.length); await tick();
      try {
        const img = await loadImage(f);
        items.push({ id: ++uid, file: f, name: f.name, size: f.size, w: img.naturalWidth, h: img.naturalHeight, thumb: thumbOf(img) });
      } catch (e) {
        problems.push(`${f.name} could not be opened as a picture, so it was skipped.`);
      }
    }
    progress(null); setBusy(false);
    renderList();
    if (problems.length) say(problems.join(" "), "error"); else say("");
  }

  function renderList() {
    panel.hidden = items.length === 0;
    upload.classList.toggle("compact", items.length > 0);
    selectBtn.textContent = items.length ? "Add More Pictures" : "Select Pictures";
    list.innerHTML = "";
    items.forEach((it, i) => {
      const row = document.createElement("div");
      row.className = "li";
      row.innerHTML = `<img src="${it.thumb}" alt="" width="44" height="44">
        <div class="li-text"><span class="li-name">${i + 1}. ${esc(it.name)}</span><span class="li-sub">${it.w} &times; ${it.h} px &middot; ${fmtBytes(it.size)}</span></div>
        <button type="button" class="li-btn" data-act="up" data-i="${i}" aria-label="Move ${esc(it.name)} up"${i === 0 ? ' disabled data-lock="1"' : ""}>&#9650;</button>
        <button type="button" class="li-btn" data-act="down" data-i="${i}" aria-label="Move ${esc(it.name)} down"${i === items.length - 1 ? ' disabled data-lock="1"' : ""}>&#9660;</button>
        <button type="button" class="li-btn" data-act="del" data-i="${i}" aria-label="Remove ${esc(it.name)}">&times;</button>`;
      list.appendChild(row);
    });
    convertBtn.textContent = items.length > 1 ? `Convert ${items.length} Pictures to PDF` : "Convert to PDF";
  }
  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b || busy) return;
    const i = Number(b.dataset.i), act = b.dataset.act;
    clearResult();
    if (act === "del") items.splice(i, 1);
    if (act === "up" && i > 0) [items[i - 1], items[i]] = [items[i], items[i - 1]];
    if (act === "down" && i < items.length - 1) [items[i + 1], items[i]] = [items[i], items[i + 1]];
    renderList();
  });

  /* ---------- JPEG header: orientation and colour channels ---------- */
  function jpegInfo(b) {
    const info = { jpeg: b.length > 3 && b[0] === 0xff && b[1] === 0xd8, orientation: 1, comps: 3 };
    if (!info.jpeg) return info;
    let p = 2;
    while (p + 4 < b.length) {
      if (b[p] !== 0xff) { p++; continue; }
      const m = b[p + 1];
      if (m === 0xff) { p++; continue; }
      if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01) { p += 2; continue; }
      if (m === 0xd9 || m === 0xda) break;
      const len = (b[p + 2] << 8) | b[p + 3];
      if (m === 0xe1 && b[p + 4] === 0x45 && b[p + 5] === 0x78 && b[p + 6] === 0x69 && b[p + 7] === 0x66) {
        const t = p + 10, le = b[t] === 0x49;
        const u16 = (o) => le ? b[t + o] | (b[t + o + 1] << 8) : (b[t + o] << 8) | b[t + o + 1];
        const u32 = (o) => le ? (b[t + o] | (b[t + o + 1] << 8) | (b[t + o + 2] << 16) | (b[t + o + 3] << 24)) >>> 0 : ((b[t + o] << 24) | (b[t + o + 1] << 16) | (b[t + o + 2] << 8) | b[t + o + 3]) >>> 0;
        const ifd = u32(4);
        if (ifd > 0 && t + ifd + 2 < b.length) {
          const n = u16(ifd);
          for (let k = 0; k < n; k++) { const e = ifd + 2 + k * 12; if (t + e + 12 > b.length) break; if (u16(e) === 0x0112) { info.orientation = u16(e + 8); break; } }
        }
      }
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) { info.comps = b[p + 9]; break; }
      p += 2 + len;
    }
    return info;
  }
  const isPng = (b) => b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;

  /* ---------- turn one picture into something pdf-lib can place ---------- */
  async function viaCanvas(pdf, item, side, q) {
    const img = await loadImage(item.file);
    let w = img.naturalWidth, h = img.naturalHeight;
    const cap = side || 6000;
    const s = Math.min(1, cap / Math.max(w, h));
    w = Math.max(1, Math.round(w * s)); h = Math.max(1, Math.round(h * s));
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d");
    x.fillStyle = "#ffffff"; x.fillRect(0, 0, w, h);
    x.imageSmoothingQuality = "high";
    x.drawImage(img, 0, 0, w, h);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", q));
    if (!blob) throw new Error(`${item.name} could not be converted.`);
    const emb = await pdf.embedJpg(new Uint8Array(await blob.arrayBuffer()));
    c.width = c.height = 1;
    return { emb, w, h };
  }
  async function embedItem(pdf, item, mode) {
    const cfg = QUALITY[mode];
    if (cfg.side) return viaCanvas(pdf, item, cfg.side, cfg.q);
    const bytes = new Uint8Array(await item.file.arrayBuffer());
    const ji = jpegInfo(bytes);
    if (ji.jpeg && ji.orientation <= 1 && (ji.comps === 3 || ji.comps === 1)) {
      const emb = await pdf.embedJpg(bytes);
      return { emb, w: emb.width, h: emb.height };
    }
    if (isPng(bytes) && item.w * item.h <= 12000000) {
      const emb = await pdf.embedPng(bytes);
      return { emb, w: emb.width, h: emb.height };
    }
    return viaCanvas(pdf, item, 0, cfg.q);
  }

  /* ---------- build the PDF ---------- */
  async function convert() {
    if (busy) return;
    if (!items.length) { say("Add at least one picture first.", "error"); return; }
    clearResult(); say(""); setBusy(true);
    try {
      const { PDFDocument } = await getPdfLib();
      const pdf = await PDFDocument.create();
      const m = MARGIN[marginSel.value] || 0;
      const n = items.length;
      for (let i = 0; i < n; i++) {
        say(`Adding picture ${i + 1} of ${n}...`); progress(i / (n + 1)); await tick();
        const { emb, w, h } = await embedItem(pdf, items[i], qMode);
        let pw, ph;
        if (pageSize === "fit") {
          const k = Math.min(0.75, 5000 / Math.max(w, h));
          pw = w * k + 2 * m; ph = h * k + 2 * m;
        } else {
          let [a, b] = PT[pageSize];
          const land = orientSel.value === "landscape" || (orientSel.value === "auto" && w > h);
          pw = land ? b : a; ph = land ? a : b;
        }
        const page = pdf.addPage([pw, ph]);
        const aw = pw - 2 * m, ah = ph - 2 * m, sc = Math.min(aw / w, ah / h);
        const dw = w * sc, dh = h * sc;
        page.drawImage(emb, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
      }
      say("Saving the PDF..."); progress(n / (n + 1)); await tick();
      const bytes = await pdf.save();
      result = { name: safeName(outName.value) + ".pdf", bytes, pages: n };
      renderResult();
      say("Done. Your PDF is ready to download.", "success");
      resultsBox.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) {
      clearResult();
      say(e && e.message ? e.message : "Something went wrong. Please try again with fewer or smaller pictures.", "error");
    }
    progress(null); setBusy(false);
  }
  function renderResult() {
    resultList.innerHTML = "";
    const row = document.createElement("div");
    row.className = "li";
    row.innerHTML = `<div class="li-text"><span class="li-name">${esc(result.name)}</span><span class="li-sub">${result.pages} page${result.pages === 1 ? "" : "s"} &middot; ${fmtBytes(result.bytes.length)}</span></div>
      <button type="button" class="button small" id="dl-btn">Download PDF</button>`;
    resultList.appendChild(row);
    resultsBox.classList.add("active");
  }
  resultList.addEventListener("click", (e) => {
    if (!e.target.closest("#dl-btn") || !result) return;
    const u = URL.createObjectURL(new Blob([result.bytes], { type: "application/pdf" })), a = document.createElement("a");
    a.href = u; a.download = result.name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 2000);
  });

  /* ---------- controls ---------- */
  function chipGroup(box, attr, set) {
    box.addEventListener("click", (e) => {
      const c = e.target.closest(".chip"); if (!c || busy) return;
      box.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
      set(c.dataset[attr]); clearResult();
    });
  }
  chipGroup(pageChips, "v", (v) => { pageSize = v; orientSel.disabled = v === "fit"; });
  chipGroup(qChips, "v", (v) => { qMode = v; });
  convertBtn.addEventListener("click", convert);
  clearBtn.addEventListener("click", () => { if (busy) return; items = []; clearResult(); renderList(); say(""); });
  againBtn.addEventListener("click", () => { if (busy) return; window.scrollTo({ top: 0, behavior: "smooth" }); });
  fileInput.addEventListener("change", () => { const f = fileInput.files; addFiles(f).then(() => { fileInput.value = ""; }); });
  selectBtn.addEventListener("click", () => { warm(); fileInput.click(); });
  selectBtn.addEventListener("pointerenter", warm, { once: true });
  ["dragenter", "dragover"].forEach((ev) => upload.addEventListener(ev, (e) => { e.preventDefault(); upload.classList.add("dragover"); }));
  ["dragleave", "drop"].forEach((ev) => upload.addEventListener(ev, (e) => { e.preventDefault(); upload.classList.remove("dragover"); }));
  upload.addEventListener("drop", (e) => { if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files); });
  document.addEventListener("paste", (e) => {
    const files = Array.from((e.clipboardData && e.clipboardData.files) || []).filter(isImage);
    if (files.length) { e.preventDefault(); addFiles(files); }
  });

  renderList();
})();
