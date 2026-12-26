/* WToolsBox Fancy Text Generator.
   Swaps letters for look-alike Unicode characters. Runs in your browser; your text is never sent anywhere. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const input = $("input"), list = $("list"), groupChips = $("group-chips"), clearBtn = $("clear-btn"), hint = $("hint-line");
  const statusBox = $("status"), statusText = $("status-text"), countEl = $("count");
  const MAX = 300, SAMPLE = "Fancy Text";

  /* ---------- building blocks ---------- */
  const cp = (n) => String.fromCodePoint(n);
  // Map A-Z, a-z and 0-9 to a block of Unicode characters. Exceptions hold characters that live elsewhere.
  function letters(upper, lower, digit, ex) {
    return (ch) => {
      if (ex && ex[ch]) return ex[ch];
      const c = ch.codePointAt(0);
      if (upper != null && c >= 65 && c <= 90) return cp(upper + c - 65);
      if (lower != null && c >= 97 && c <= 122) return cp(lower + c - 97);
      if (digit != null && c >= 48 && c <= 57) return cp(digit + c - 48);
      return ch;
    };
  }
  const each = (fn) => (t) => Array.from(t).map(fn).join("");
  const table = (from, to) => { const m = {}; const a = Array.from(from), b = Array.from(to); a.forEach((c, i) => { m[c] = b[i]; }); return (ch) => m[ch] != null ? m[ch] : ch; };
  const combine = (mark) => (t) => Array.from(t).map((ch) => (/\s/.test(ch) ? ch : ch + mark)).join("");

  const SCRIPT_EX = { B: "ℬ", E: "ℰ", F: "ℱ", H: "ℋ", I: "ℐ", L: "ℒ", M: "ℳ", R: "ℛ", e: "ℯ", g: "ℊ", o: "ℴ" };
  const FRAKTUR_EX = { C: "ℭ", H: "ℌ", I: "ℑ", R: "ℜ", Z: "ℨ" };
  const DOUBLE_EX = { C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" };
  const circled = (ch) => { const c = ch.codePointAt(0); if (c >= 65 && c <= 90) return cp(0x24b6 + c - 65); if (c >= 97 && c <= 122) return cp(0x24d0 + c - 97); if (c >= 49 && c <= 57) return cp(0x2460 + c - 49); if (c === 48) return "⓪"; return ch; };
  const upperOnly = (base) => (ch) => { const c = ch.toUpperCase().codePointAt(0); return c >= 65 && c <= 90 && ch.length === 1 ? cp(base + c - 65) : ch; };
  const negCircledDigits = { 0: "⓿", 1: "❶", 2: "❷", 3: "❸", 4: "❹", 5: "❺", 6: "❻", 7: "❼", 8: "❽", 9: "❾" };
  const paren = (ch) => { const c = ch.toLowerCase().codePointAt(0); if (ch.length === 1 && c >= 97 && c <= 122) return cp(0x249c + c - 97); if (ch >= "1" && ch <= "9") return cp(0x2474 + ch.charCodeAt(0) - 49); return ch; };
  const smallCaps = table("abcdefghijklmnopqrstuvwxyz", "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ");
  const fullwidth = (ch) => { const c = ch.codePointAt(0); if (c === 32) return "\u3000"; if (c >= 33 && c <= 126) return cp(c + 0xfee0); return ch; };
  const FLIP = table("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?'\"()[]{}&_<>", "ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz∀ᗺƆᗡƎℲ⅁HIſ⋊˥WNOԀΌᴚS⊥∩ΛMX⅄Z0ƖᄅƐㄣϛ9ㄥ86˙'¡¿,„)(][}{⅋‾><");
  const upsideDown = (t) => Array.from(t).reverse().map(FLIP).join("");
  const sup = table("abcdefghijklmnoprstuvwxyzABCDEFGHIJKLMNOPRTUVWXYZ0123456789", "ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻᴬᴮᶜᴰᴱᶠᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾᴿᵀᵁⱽᵂˣʸᶻ⁰¹²³⁴⁵⁶⁷⁸⁹");
  const spaced = (t) => Array.from(t).join(" ");
  const bracketLetters = (t) => Array.from(t).map((ch) => (/\s/.test(ch) ? "  " : "【" + ch + "】")).join("");
  const dotsBetween = (t) => Array.from(t).join("•");

  const bold = each(letters(0x1d400, 0x1d41a, 0x1d7ce));
  const italic = each(letters(0x1d434, 0x1d44e, null, { h: "ℎ" }));
  const boldItalic = each(letters(0x1d468, 0x1d482, 0x1d7ce));
  const sans = each(letters(0x1d5a0, 0x1d5ba, 0x1d7e2));
  const sansBold = each(letters(0x1d5d4, 0x1d5ee, 0x1d7ec));
  const sansItalic = each(letters(0x1d608, 0x1d622, 0x1d7e2));
  const sansBoldItalic = each(letters(0x1d63c, 0x1d656, 0x1d7ec));
  const mono = each(letters(0x1d670, 0x1d68a, 0x1d7f6));
  const script = each(letters(0x1d49c, 0x1d4b6, null, SCRIPT_EX));
  const boldScript = each(letters(0x1d4d0, 0x1d4ea, 0x1d7ce));
  const fraktur = each(letters(0x1d504, 0x1d51e, null, FRAKTUR_EX));
  const boldFraktur = each(letters(0x1d56c, 0x1d586, 0x1d7ce));
  const double = each(letters(0x1d538, 0x1d552, 0x1d7d8, DOUBLE_EX));

  const G = { bi: "Bold & italic", cg: "Cursive & gothic", cb: "Circles & boxes", fx: "Effects", dc: "Decorated" };
  const STYLES = [
    { n: "Bold", g: "bi", f: bold },
    { n: "Italic", g: "bi", f: italic },
    { n: "Bold italic", g: "bi", f: boldItalic },
    { n: "Sans bold", g: "bi", f: sansBold },
    { n: "Sans italic", g: "bi", f: sansItalic },
    { n: "Sans bold italic", g: "bi", f: sansBoldItalic },
    { n: "Sans", g: "bi", f: sans },
    { n: "Monospace", g: "bi", f: mono },
    { n: "Small caps", g: "bi", f: each((ch) => smallCaps(ch >= "A" && ch <= "Z" ? ch.toLowerCase() : ch)) },
    { n: "Full width", g: "bi", f: each(fullwidth) },
    { n: "Wide spaced", g: "bi", f: spaced },
    { n: "Cursive script", g: "cg", f: script },
    { n: "Bold cursive", g: "cg", f: boldScript },
    { n: "Gothic (fraktur)", g: "cg", f: fraktur },
    { n: "Bold gothic", g: "cg", f: boldFraktur },
    { n: "Double struck", g: "cg", f: double },
    { n: "Circled", g: "cb", f: each(circled) },
    { n: "Black circles", g: "cb", f: each((ch) => /[0-9]/.test(ch) ? negCircledDigits[ch] : upperOnly(0x1f150)(ch)) },
    { n: "Squares", g: "cb", f: each(upperOnly(0x1f130)) },
    { n: "Black squares", g: "cb", f: each(upperOnly(0x1f170)) },
    { n: "Brackets", g: "cb", f: bracketLetters },
    { n: "Parentheses", g: "cb", f: each(paren) },
    { n: "Upside down", g: "fx", f: upsideDown },
    { n: "Strikethrough", g: "fx", f: combine("\u0336") },
    { n: "Underline", g: "fx", f: combine("\u0332") },
    { n: "Double underline", g: "fx", f: combine("\u0333") },
    { n: "Slash through", g: "fx", f: combine("\u0338") },
    { n: "Overline", g: "fx", f: combine("\u0305") },
    { n: "Tiny text", g: "fx", f: each(sup) },
    { n: "Dotted", g: "fx", f: dotsBetween },
    { n: "Stars and waves", g: "dc", f: (t) => `★彡 ${t} 彡★` },
    { n: "Royal bold cursive", g: "dc", f: (t) => `꧁༒ ${boldScript(t)} ༒꧂` },
    { n: "Flowers", g: "dc", f: (t) => `✿ ${script(t)} ✿` },
    { n: "Hearts", g: "dc", f: (t) => `♥ ${t} ♥` },
    { n: "Corner brackets", g: "dc", f: (t) => `「${t}」` },
    { n: "Lenticular brackets", g: "dc", f: (t) => `【${t}】` },
    { n: "Stars bold", g: "dc", f: (t) => `☆ ${sansBold(t)} ☆` },
    { n: "Dots and curves", g: "dc", f: (t) => `•°¯\`•. ${t} .•´¯°•` },
    { n: "Shaded blocks", g: "dc", f: (t) => `░▒▓ ${t} ▓▒░` },
    { n: "Lightning", g: "dc", f: (t) => `⚡ ${bold(t)} ⚡` },
    { n: "Crown", g: "dc", f: (t) => `♛ ${boldScript(t)} ♛` },
    { n: "Sparkles", g: "dc", f: (t) => `✧･ﾟ: *✧･ﾟ:* ${t} *:･ﾟ✧*:･ﾟ✧` },
    { n: "Arrows", g: "dc", f: (t) => `►${t}◄` },
    { n: "Double brackets", g: "dc", f: (t) => `『${t}』` },
    { n: "Gothic crown", g: "dc", f: (t) => `♚ ${boldFraktur(t)} ♚` }
  ];

  /* ---------- extra designs: every frame x every font ---------- */
  const FRAMES = [["꧁","꧂"],["★彡","彡★"],["『","』"],["【","】"],["✿","✿"],["♛","♛"],["⚡","⚡"],["♥","♥"],["✨","✨"],["🔥","🔥"],["👑","👑"],["🦋","🦋"],["◥","◤"],["×͜×",""],["亗","亗"],["ツ",""],["彡","彡"],["༺","༻"],["⫷","⫸"],["▄︻","︻▄"],["⟦","⟧"],["☬","☬"],["❖","❖"],["♫","♫"],["✦","✦"],["⊹","⊹"],["☾","☽"],["➶","➷"],["░▒▓","▓▒░"],["ღ","ღ"],["๑","๑"],["☠","☠"]];
  const FONTS = [["Bold cursive", boldScript], ["Bold gothic", boldFraktur], ["Sans bold", sansBold], ["Double struck", double], ["Small caps", each((ch) => smallCaps(ch.toLowerCase()))]];
  FRAMES.forEach(([a, b], i) => FONTS.forEach(([name, font]) => {
    STYLES.push({ n: `${name} design ${i + 1}`, g: "dc", f: (t) => `${a} ${font(t)} ${b}`.trim() });
  }));

  let group = "all", timer = 0;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function say(text, kind) { statusBox.classList.remove("error", "success"); if (kind) statusBox.classList.add(kind); statusText.textContent = text || ""; }

  function render() {
    let t = input.value.slice(0, MAX);
    const empty = t.trim() === "";
    if (empty) t = SAMPLE;
    countEl.textContent = input.value.length + " / " + MAX;
    hint.textContent = empty ? "These are examples. Type your own text above to see it in every style." : "";
    const rows = STYLES.filter((s) => group === "all" || s.g === group).map((s) => {
      let out; try { out = s.f(t); } catch (e) { out = t; }
      return `<div class="li" data-copy><div class="li-text"><span class="li-sub">${esc(s.n)}</span><span class="li-name" style="white-space:pre-wrap;overflow:visible;word-break:break-word;font-size:1.12rem;line-height:1.45">${esc(out)}</span></div><button type="button" class="button small" aria-label="Copy ${esc(s.n)} text">Copy</button></div>`;
    });
    list.innerHTML = rows.join("");
    rows.length || (list.innerHTML = '<p class="hint">No styles in this group.</p>');
  }
  const renderSoon = () => { clearTimeout(timer); timer = setTimeout(render, 30); };
  input.addEventListener("input", renderSoon);

  groupChips.addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    group = c.dataset.v; groupChips.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", String(x === c))); render();
  });
  clearBtn.addEventListener("click", () => { input.value = ""; render(); input.focus(); say(""); });

  /* ---------- copy ---------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise((res, rej) => {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? res() : rej(); } catch (e) { rej(e); } ta.remove();
    });
  }
  list.addEventListener("click", (e) => {
    const row = e.target.closest("[data-copy]"); if (!row) return;
    const text = row.querySelector(".li-name").textContent, btn = row.querySelector("button");
    copyText(text).then(() => {
      btn.textContent = "Copied"; say("Copied. Now paste it where you want it.", "success");
      setTimeout(() => { btn.textContent = "Copy"; }, 1600);
    }, () => say("Copy did not work. Press and hold the text to select and copy it.", "error"));
  });

  input.value = "";
  render();
})();
