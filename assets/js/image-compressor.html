/* WToolsBox Image Compressor. Runs fully in the browser; no file is uploaded. */
(() => {
  "use strict";

  const MAX_FILES = 50;
  const MAX_FILE_BYTES = 60 * 1024 * 1024;
  const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
  const $ = (id) => document.getElementById(id);

  const uploadZone = $("upload-zone"), fileInput = $("file-input"), selectBtn = $("select-btn");
  const fileList = $("file-list"), settingsPanel = $("settings-panel");
  const qualityRange = $("quality-range"), qualityValue = $("quality-value");
  const formatSelect = $("format-select"), modeSelect = $("mode-select");
  const maxWidthSelect = $("maxwidth-select"), strategySelect = $("strategy-select");
  const targetPreset = $("target-preset"), targetCustom = $("target-custom"), targetUnit = $("target-unit");
  const padExact = $("pad-exact");
  const compressBtn = $("compress-btn"), clearBtn = $("clear-btn");
  const statusBox = $("status-box"), statusText = $("status-text");
  const progressTrack = $("progress-track"), progressFill = $("progress-fill");
  const resultsSection = $("results-section"), resultGrid = $("result-grid");
  const zipBtn = $("zip-btn"), resetBtn = $("reset-btn");

  let queue = [];
  let results = [];
  let idCounter = 0;
  const nextId = () => `img_${Date.now()}_${idCounter++}`;

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    const units = ["KB", "MB", "GB"];
    let val = bytes / 1024, i = 0;
    while (val >= 1024 && i < units.length - 1) { val /= 1024; i++; }
    return `${val.toFixed(val < 10 ? 2 : 1)} ${units[i]}`;
  }
  function showStatus(message, type) {
    statusText.textContent = message;
    statusBox.classList.remove("error", "success");
    if (type) statusBox.classList.add(type);
  }
  function hideStatus() {
    statusText.textContent = "";
    statusBox.classList.remove("error", "success");
    progressTrack.hidden = true;
    progressFill.style.width = "0%";
  }
  function setProgress(pct) { progressTrack.hidden = false; progressFill.style.width = `${pct}%`; }
  function safeExtensionFor(mime) { return mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg"; }
  function baseName(name) { const d = name.lastIndexOf("."); return d > 0 ? name.slice(0, d) : name; }
  function sanitizeFileName(name) { return name.replace(/[\\/:*?"<>|]/g, "_").trim() || "image"; }
  function escapeHtml(str) { const d = document.createElement("div"); d.textContent = str; return d.innerHTML; }
  const yieldUI = () => new Promise((r) => setTimeout(r, 0));

  function validateFile(file) {
    const okType = ACCEPTED_TYPES.includes(file.type) || (!file.type && /\.(jpe?g|png|webp)$/i.test(file.name));
    if (!okType) return "Unsupported file format. Please use JPG, JPEG, PNG, or WebP.";
    if (file.size > MAX_FILE_BYTES) return "This file is too large to process. Please use an image under 60 MB.";
    if (file.size === 0) return "This file appears to be empty or corrupted.";
    return null;
  }

  function renderFileList() {
    fileList.innerHTML = "";
    queue.forEach((item) => {
      const card = document.createElement("div");
      card.className = "fcard";
      card.innerHTML = `
        <img class="thumb" src="${item.previewUrl}" alt="${escapeHtml(item.file.name)}" width="96" height="72" decoding="async">
        <div class="name">${escapeHtml(item.file.name)}</div>
        <div class="meta">${formatBytes(item.file.size)}</div>
        <button type="button" class="remove-btn" aria-label="Remove ${escapeHtml(item.file.name)}">&times;</button>
      `;
      card.querySelector(".remove-btn").addEventListener("click", () => removeFile(item.id));
      fileList.appendChild(card);
    });
    settingsPanel.hidden = queue.length === 0;
    uploadZone.classList.toggle("compact", queue.length > 0);
    selectBtn.textContent = queue.length > 0 ? "Add More Images" : "Select Images";
    if (queue.length === 0) hideStatus();
  }
  function removeFile(id) {
    const idx = queue.findIndex((q) => q.id === id);
    if (idx !== -1) { URL.revokeObjectURL(queue[idx].previewUrl); queue.splice(idx, 1); renderFileList(); }
  }
  function addFiles(fileArr) {
    const incoming = Array.from(fileArr);
    if (!incoming.length) return;
    let rejected = [], accepted = [];
    for (const file of incoming) {
      const error = validateFile(file);
      if (error) { rejected.push(`${file.name}: ${error}`); continue; }
      accepted.push(file);
    }
    const slots = MAX_FILES - queue.length;
    if (accepted.length > slots) {
      rejected.push(`Only ${MAX_FILES} images are allowed at once. Some files were not added.`);
      accepted = accepted.slice(0, Math.max(slots, 0));
    }
    accepted.forEach((file) => queue.push({ id: nextId(), file, previewUrl: URL.createObjectURL(file) }));
    renderFileList();
    if (rejected.length) showStatus(rejected[0], "error");
    else if (accepted.length) hideStatus();
  }

  selectBtn.addEventListener("click", (e) => { e.stopPropagation(); fileInput.click(); });
  fileInput.addEventListener("change", (e) => { addFiles(e.target.files); fileInput.value = ""; });
  ["dragenter", "dragover"].forEach((evt) => uploadZone.addEventListener(evt, (e) => { e.preventDefault(); uploadZone.classList.add("dragover"); }));
  ["dragleave", "drop"].forEach((evt) => uploadZone.addEventListener(evt, (e) => { e.preventDefault(); uploadZone.classList.remove("dragover"); }));
  uploadZone.addEventListener("drop", (e) => { if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files); });

  qualityRange.addEventListener("input", () => { qualityValue.textContent = `${qualityRange.value}%`; });

  /* ---------- UI mode switching ---------- */
  function syncUI() {
    const target = modeSelect.value === "target";
    $("quality-field").hidden = target;
    $("target-fields").hidden = !target;
    $("target-custom-field").hidden = !(target && targetPreset.value === "custom");
    const png = formatSelect.value === "png";
    $("png-note").hidden = !(png);
    $("pad-field").hidden = !(target && formatSelect.value === "jpeg");
  }
  [modeSelect, targetPreset, formatSelect].forEach((el) => el.addEventListener("change", syncUI));


  /* ---------- Quick size chips (sync with the full size list) ---------- */
  const chipBox = $("size-chips");
  function syncChips() {
    chipBox.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.kb === targetPreset.value)));
  }
  chipBox.addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    targetPreset.value = c.dataset.kb;
    modeSelect.value = "target";
    syncUI(); syncChips();
    if (c.dataset.kb === "custom") { targetCustom.focus(); }
  });
  targetPreset.addEventListener("change", syncChips);
  modeSelect.addEventListener("change", () => { chipBox.parentElement.hidden = modeSelect.value !== "target"; });
  function syncUIAll() { syncUI(); syncChips(); chipBox.parentElement.hidden = modeSelect.value !== "target"; }

  function targetLabelText() {
    let kb = targetPreset.value === "custom" ? Number(targetCustom.value) : Number(targetPreset.value);
    if (!isFinite(kb) || kb < 1) kb = 50;
    return kb >= 1024 && kb % 1024 === 0 ? `${kb / 1024} MB` : `${kb} KB`;
  }
  function getTargetBytes() {
    let kb = targetPreset.value === "custom" ? Number(targetCustom.value) : Number(targetPreset.value);
    if (!isFinite(kb) || kb < 1) kb = 50;
    return Math.floor(kb * (Number(targetUnit.value) || 1000));
  }

  clearBtn.addEventListener("click", () => {
    queue.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    queue = []; renderFileList(); hideStatus();
  });

  /* ---------- Compression engine ---------- */
  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ img, url });
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read this image. It may be corrupted.")); };
      img.src = url;
    });
  }
  function enc(canvas, mime, q) {
    return new Promise((resolve) => canvas.toBlob((b) => resolve(b), mime, q));
  }
  function mimeFor(format) { return format === "png" ? "image/png" : format === "webp" ? "image/webp" : "image/jpeg"; }

  function makeRenderer(img, format, maxW) {
    const W = img.naturalWidth, H = img.naturalHeight;
    const baseScale = maxW && W > maxW ? maxW / W : 1;
    const src = document.createElement("canvas");
    src.width = W; src.height = H;
    const sctx = src.getContext("2d");
    if (!sctx) throw new Error("Your browser could not process this image.");
    if (format === "jpeg") { sctx.fillStyle = "#ffffff"; sctx.fillRect(0, 0, W, H); }
    sctx.drawImage(img, 0, 0);

    function render(scale) {
      const s = Math.min(1, baseScale * scale);
      const tw = Math.max(1, Math.round(W * s)), th = Math.max(1, Math.round(H * s));
      if (tw === W && th === H) return src;
      let cur = src, cw = W, ch = H;
      // step-down by halves for crisp results
      while (cw / 2 > tw && ch / 2 > th) {
        const nw = Math.max(1, Math.round(cw / 2)), nh = Math.max(1, Math.round(ch / 2));
        const c = document.createElement("canvas"); c.width = nw; c.height = nh;
        const x = c.getContext("2d"); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
        x.drawImage(cur, 0, 0, nw, nh);
        cur = c; cw = nw; ch = nh;
      }
      const out = document.createElement("canvas"); out.width = tw; out.height = th;
      const ox = out.getContext("2d");
      if (format === "jpeg") { ox.fillStyle = "#ffffff"; ox.fillRect(0, 0, tw, th); }
      ox.imageSmoothingEnabled = true; ox.imageSmoothingQuality = "high";
      ox.drawImage(cur, 0, 0, tw, th);
      return out;
    }
    return { render, W, H, baseScale };
  }

  async function compressManual(file, quality, format, maxW) {
    const { img, url } = await loadImage(file);
    try {
      const r = makeRenderer(img, format, maxW);
      const q = format === "png" ? undefined : Math.min(Math.max(quality / 100, 0.01), 1);
      const blob = await enc(r.render(1), mimeFor(format), q);
      if (!blob) throw new Error("Compression failed for this image.");
      return { blob, fit: true };
    } finally { URL.revokeObjectURL(url); }
  }

  async function compressToTarget(file, target, strategy, format, maxW, pad) {
    const { img, url } = await loadImage(file);
    try {
      const mime = mimeFor(format);
      const r = makeRenderer(img, format, maxW);
      const sizeAt = async (scale, q) => {
        const b = await enc(r.render(scale), mime, format === "png" ? undefined : q);
        if (!b) throw new Error("Compression failed for this image.");
        return b;
      };
      // largest quality that fits (scale fixed)
      async function searchQ(scale, lo, hi, iters) {
        let b = await sizeAt(scale, hi);
        if (b.size <= target) return { blob: b, fit: true };
        let best = await sizeAt(scale, lo);
        if (best.size > target) return { blob: best, fit: false };
        for (let i = 0; i < iters; i++) {
          const mid = (lo + hi) / 2;
          b = await sizeAt(scale, mid);
          if (b.size <= target) { best = b; lo = mid; } else hi = mid;
        }
        return { blob: best, fit: true };
      }
      // largest scale that fits (quality fixed)
      async function searchS(q, iters) {
        let b = await sizeAt(1, q);
        if (b.size <= target) return { blob: b, fit: true };
        let lo = 0.02, hi = 1;
        let best = await sizeAt(lo, q);
        if (best.size > target) return { blob: best, fit: false };
        for (let i = 0; i < iters; i++) {
          const mid = (lo + hi) / 2;
          b = await sizeAt(mid, q);
          if (b.size <= target) { best = b; lo = mid; } else hi = mid;
        }
        return { blob: best, fit: true };
      }

      let res;
      if (format === "png") {
        res = await searchS(undefined, 11);
      } else if (strategy === "quality") {
        res = await searchS(0.9, 11);
        if (!res.fit) res = await searchS(0.6, 11);
      } else if (strategy === "dims") {
        res = await searchQ(1, 0.02, 1, 10);
        if (!res.fit) res = await searchS(0.02, 11);
      } else if (strategy === "max") {
        res = await searchQ(1, 0.02, 1, 10);
        if (!res.fit) res = await searchS(0.02, 11);
      } else { // balanced
        res = await searchQ(1, 0.55, 0.95, 9);
        if (!res.fit) res = await searchS(0.55, 11);
        if (!res.fit) res = await searchS(0.3, 11);
        if (!res.fit) res = await searchS(0.05, 11);
      }
      let blob = res.blob;
      if (pad && res.fit && blob.type === "image/jpeg" && blob.size < target) {
        blob = new Blob([blob, new Uint8Array(target - blob.size)], { type: "image/jpeg" });
      }
      return { blob, fit: res.fit };
    } finally { URL.revokeObjectURL(url); }
  }

  function clearResults() {
    results.forEach((r) => URL.revokeObjectURL(r.previewUrl));
    results = []; resultGrid.innerHTML = "";
    resultsSection.classList.remove("active");
  }

  function renderResultCard(result) {
    const savedBytes = Math.max(result.originalSize - result.compressedSize, 0);
    const pct = result.originalSize > 0 ? Math.max(Math.round((savedBytes / result.originalSize) * 100), 0) : 0;
    const card = document.createElement("div");
    card.className = "rcard";
    card.innerHTML = `
      <img src="${result.previewUrl}" alt="Compressed ${escapeHtml(result.name)}" decoding="async">
      <div class="fname">${escapeHtml(result.name)}</div>
      <div class="stat-row"><span>Original Size</span><strong>${formatBytes(result.originalSize)}</strong></div>
      <div class="stat-row"><span>Compressed Size</span><strong>${formatBytes(result.compressedSize)}</strong></div>
      <div class="stat-row"><span>Saved</span><strong>${formatBytes(savedBytes)}</strong></div>
      <div class="stat-row"><span>Pixel size</span><strong class="px-size">&hellip;</strong></div>
      ${result.targetLabel ? `<div class="stat-row"><span>Target</span><strong>${result.targetLabel}</strong></div>` : ""}
      <span class="savings-pill">Savings: ${pct}%</span>
      ${result.note ? `<div class="stat-row" style="margin-top:6px;color:#b3261e;font-weight:700">${escapeHtml(result.note)}</div>` : ""}
      <button type="button" class="button secondary small download-one">Download</button>
    `;
    const pic = card.querySelector("img"), pxEl = card.querySelector(".px-size");
    const showPx = () => { pxEl.textContent = `${pic.naturalWidth} × ${pic.naturalHeight}`; };
    if (pic.complete && pic.naturalWidth) showPx(); else pic.addEventListener("load", showPx);
    card.querySelector(".download-one").addEventListener("click", () => downloadBlob(result.blob, result.name));
    resultGrid.appendChild(card);
  }

  function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  compressBtn.addEventListener("click", async () => {
    if (queue.length === 0) { showStatus("Please upload at least one image before compressing.", "error"); return; }
    clearResults();
    compressBtn.disabled = true; clearBtn.disabled = true;
    const format = formatSelect.value;
    const mode = modeSelect.value;
    const quality = Number(qualityRange.value);
    const maxW = Number(maxWidthSelect.value) || 0;
    const target = getTargetBytes();
    const strategy = strategySelect.value;
    const pad = padExact.checked;

    showStatus("Compressing Images...");
    setProgress(0);
    let ok = 0, fail = 0;

    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      showStatus(`Compressing image ${i + 1} of ${queue.length}...`);
      await yieldUI();
      try {
        const r = mode === "target"
          ? await compressToTarget(item.file, target, strategy, format, maxW, pad)
          : await compressManual(item.file, quality, format, maxW);
        const blob = r.blob;
        const ext = safeExtensionFor(blob.type);
        const name = `${sanitizeFileName(baseName(item.file.name))}.${ext}`;
        const result = {
          id: item.id, name, originalSize: item.file.size, compressedSize: blob.size, blob,
          previewUrl: URL.createObjectURL(blob),
          targetBytes: mode === "target" ? target : 0,
          targetLabel: mode === "target" ? targetLabelText() : "",
          note: mode === "target" && !r.fit ? "Could not reach the target. This is the smallest possible size." : ""
        };
        results.push(result);
        renderResultCard(result);
        ok++;
      } catch (err) { console.error(err); fail++; }
      setProgress(Math.round(((i + 1) / queue.length) * 100));
    }

    compressBtn.disabled = false; clearBtn.disabled = false;
    if (ok > 0) resultsSection.classList.add("active");
    const tO = results.reduce((a, r) => a + r.originalSize, 0), tC = results.reduce((a, r) => a + r.compressedSize, 0);
    const sum = tO > 0 && ok > 0 ? ` Total: ${formatBytes(tO)} to ${formatBytes(tC)}${tC < tO ? ` (saved ${Math.round((1 - tC / tO) * 100)}%)` : ""}.` : "";
    if (fail === 0) showStatus("Images compressed successfully." + sum, "success");
    else if (ok > 0) showStatus(`Images compressed successfully.${sum} ${fail} file(s) could not be processed.`, "success");
    else showStatus("We could not compress these images. Please try different files.", "error");
    progressTrack.hidden = true;
    if (ok > 0) resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  zipBtn.addEventListener("click", async () => {
    if (results.length === 0) return;
    if (typeof JSZip === "undefined") { showStatus("ZIP download is unavailable right now. Please try individual downloads.", "error"); return; }
    zipBtn.disabled = true;
    const label = zipBtn.textContent;
    zipBtn.textContent = "Preparing ZIP...";
    try {
      const zip = new JSZip();
      const used = new Map();
      results.forEach((r) => {
        let name = r.name;
        if (used.has(name)) {
          const c = used.get(name) + 1; used.set(name, c);
          const d = name.lastIndexOf(".");
          name = d > 0 ? `${name.slice(0, d)}_${c}${name.slice(d)}` : `${name}_${c}`;
        } else used.set(name, 0);
        zip.file(name, r.blob);
      });
      const content = await zip.generateAsync({ type: "blob" });
      downloadBlob(content, "compressed-images.zip");
    } catch (err) {
      showStatus("Could not create the ZIP file. Please try again.", "error");
    } finally { zipBtn.disabled = false; zipBtn.textContent = label; }
  });

  resetBtn.addEventListener("click", startOver);
  function startOver() {
    queue.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    queue = []; clearResults(); fileList.innerHTML = "";
    settingsPanel.hidden = true;
    qualityRange.value = 80; qualityValue.textContent = "80%";
    formatSelect.value = "jpeg"; modeSelect.value = "target"; targetPreset.value = "50";
    hideStatus(); syncUIAll();
  }
  window.addEventListener("beforeunload", () => {
    queue.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    results.forEach((r) => URL.revokeObjectURL(r.previewUrl));
  });
  document.addEventListener("paste", (e) => { const f = e.clipboardData ? Array.from(e.clipboardData.files) : []; if (f.length) addFiles(f); });
  syncUIAll();
})();
