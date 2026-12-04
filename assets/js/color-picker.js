window.MapColorPicker = (function () {
  let colorState = {};
  let colorTitles = {};
  let onChangeCallback = null;

  let activeColorTarget = null;
  let cpH = 0, cpS = 1, cpV = 1, cpIsNone = false;

  function hsvToRgb(h, s, v) {
    let c = v * s;
    let x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    let m = v - c;
    let r1 = 0, g1 = 0, b1 = 0;
    if (h < 60) { r1 = c; g1 = x; }
    else if (h < 120) { r1 = x; g1 = c; }
    else if (h < 180) { g1 = c; b1 = x; }
    else if (h < 240) { g1 = x; b1 = c; }
    else if (h < 300) { r1 = x; b1 = c; }
    else { r1 = c; b1 = x; }
    return {
      r: Math.round((r1 + m) * 255),
      g: Math.round((g1 + m) * 255),
      b: Math.round((b1 + m) * 255)
    };
  }

  function rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    let max = Math.max(r, g, b), min = Math.min(r, g, b);
    let d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === r) h = 60 * (((g - b) / d) % 6);
      else if (max === g) h = 60 * ((b - r) / d + 2);
      else h = 60 * ((r - g) / d + 4);
    }
    if (h < 0) h += 360;
    let s = max === 0 ? 0 : d / max;
    return { h, s, v: max };
  }

  function rgbToHex(r, g, b) {
    return [r, g, b].map(x => Math.max(0, Math.min(255, x)).toString(16).padStart(2, "0")).join("").toUpperCase();
  }

  function hexToRgb(hex) {
    hex = hex.replace(/[^0-9A-Fa-f]/g, "");
    if (hex.length === 3) hex = hex.split("").map(c => c + c).join("");
    if (hex.length !== 6) return null;
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16)
    };
  }

  function injectModal() {
    if (document.getElementById("cp-overlay")) return;
    const html = `
      <div id="cp-overlay" class="cp-overlay">
        <div class="cp-dialog">
          <div class="cp-header">
            <span id="cp-title">Renk Seçici</span>
            <span style="font-size: 11px; color: #94a3b8;">RGB / HEX / Renksiz</span>
          </div>
          <div class="cp-body">
            <div id="cp-sv-box" class="cp-sv-box">
              <div id="cp-sv-cursor" class="cp-sv-cursor"></div>
            </div>
            <div id="cp-hue-bar" class="cp-hue-bar">
              <div id="cp-hue-cursor" class="cp-hue-cursor"></div>
            </div>
            <div class="cp-controls">
              <div class="cp-preview-row">
                <div id="cp-preview-box" class="cp-preview-box"></div>
                <button type="button" id="cp-none-swatch" class="cp-none-swatch" title="Renksiz (Şeffaf)"></button>
              </div>
              <div class="cp-field"><label>R:</label><input id="cp-r" type="number" min="0" max="255" value="210"></div>
              <div class="cp-field"><label>G:</label><input id="cp-g" type="number" min="0" max="255" value="40"></div>
              <div class="cp-field"><label>B:</label><input id="cp-b" type="number" min="0" max="255" value="40"></div>
              <div class="cp-field"><label>#:</label><input id="cp-hex" type="text" maxlength="6" value="D22828"></div>
            </div>
          </div>
          <div class="cp-footer">
            <button type="button" id="cp-cancel" class="cp-btn cp-btn-cancel">İptal</button>
            <button type="button" id="cp-ok" class="cp-btn cp-btn-ok">Tamam</button>
          </div>
        </div>
      </div>`;
    document.body.insertAdjacentHTML("beforeend", html);
  }

  function init({ state, titles, onChange }) {
    colorState = state;
    colorTitles = titles || {};
    onChangeCallback = onChange;

    injectModal();

    const cpOverlay = document.getElementById("cp-overlay");
    const cpTitle = document.getElementById("cp-title");
    const cpSvBox = document.getElementById("cp-sv-box");
    const cpSvCursor = document.getElementById("cp-sv-cursor");
    const cpHueBar = document.getElementById("cp-hue-bar");
    const cpHueCursor = document.getElementById("cp-hue-cursor");
    const cpPreviewBox = document.getElementById("cp-preview-box");
    const cpNoneSwatch = document.getElementById("cp-none-swatch");
    const cpR = document.getElementById("cp-r");
    const cpG = document.getElementById("cp-g");
    const cpB = document.getElementById("cp-b");
    const cpHex = document.getElementById("cp-hex");

    function refreshPickerUI() {
      const hueRgb = hsvToRgb(cpH, 1, 1);
      cpSvBox.style.backgroundColor = `rgb(${hueRgb.r}, ${hueRgb.g}, ${hueRgb.b})`;
      cpSvCursor.style.left = `${cpS * 200}px`;
      cpSvCursor.style.top = `${(1 - cpV) * 200}px`;
      cpHueCursor.style.top = `${(cpH / 360) * 200}px`;

      const { r, g, b } = hsvToRgb(cpH, cpS, cpV);
      const hex = rgbToHex(r, g, b);
      cpR.value = r;
      cpG.value = g;
      cpB.value = b;
      cpHex.value = hex;

      cpNoneSwatch.classList.toggle("active", cpIsNone);
      cpPreviewBox.classList.toggle("is-none", cpIsNone);
      if (!cpIsNone) cpPreviewBox.style.background = `#${hex}`;
    }

    function openColorPicker(targetKey) {
      activeColorTarget = targetKey;
      cpTitle.textContent = colorTitles[targetKey] || "Renk Seçici";
      const currentVal = colorState[targetKey];
      if (currentVal === "none") {
        cpIsNone = true;
        cpH = 0; cpS = 0; cpV = 1;
      } else {
        cpIsNone = false;
        const rgb = hexToRgb(currentVal) || { r: 210, g: 40, b: 40 };
        const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
        cpH = hsv.h; cpS = hsv.s; cpV = hsv.v;
      }
      refreshPickerUI();
      cpOverlay.classList.add("open");
    }

    function handleSvMove(e) {
      const rect = cpSvBox.getBoundingClientRect();
      cpS = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      cpV = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
      cpIsNone = false;
      refreshPickerUI();
    }
    cpSvBox.onmousedown = (e) => {
      handleSvMove(e);
      const onMove = (ev) => handleSvMove(ev);
      const onUp = () => { document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp); };
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    };

    function handleHueMove(e) {
      const rect = cpHueBar.getBoundingClientRect();
      cpH = Math.max(0, Math.min(359.9, ((e.clientY - rect.top) / rect.height) * 360));
      cpIsNone = false;
      refreshPickerUI();
    }
    cpHueBar.onmousedown = (e) => {
      handleHueMove(e);
      const onMove = (ev) => handleHueMove(ev);
      const onUp = () => { document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp); };
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    };

    [cpR, cpG, cpB].forEach(inp => {
      inp.oninput = () => {
        const r = Math.max(0, Math.min(255, parseInt(cpR.value || 0, 10)));
        const g = Math.max(0, Math.min(255, parseInt(cpG.value || 0, 10)));
        const b = Math.max(0, Math.min(255, parseInt(cpB.value || 0, 10)));
        const hsv = rgbToHsv(r, g, b);
        cpH = hsv.h; cpS = hsv.s; cpV = hsv.v;
        cpIsNone = false;
        refreshPickerUI();
      };
    });

    cpHex.oninput = () => {
      const rgb = hexToRgb(cpHex.value);
      if (rgb) {
        const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
        cpH = hsv.h; cpS = hsv.s; cpV = hsv.v;
        cpIsNone = false;
        refreshPickerUI();
      }
    };

    cpNoneSwatch.onclick = () => {
      cpIsNone = !cpIsNone;
      refreshPickerUI();
    };

    document.getElementById("cp-cancel").onclick = () => cpOverlay.classList.remove("open");
    cpOverlay.onclick = (e) => { if (e.target === cpOverlay) cpOverlay.classList.remove("open"); };

    document.getElementById("cp-ok").onclick = () => {
      if (activeColorTarget) {
        const { r, g, b } = hsvToRgb(cpH, cpS, cpV);
        const newVal = cpIsNone ? "none" : `#${rgbToHex(r, g, b)}`;
        colorState[activeColorTarget] = newVal;

        const previewEl = document.getElementById(`preview-${activeColorTarget}`);
        if (previewEl) {
          previewEl.classList.toggle("is-none", newVal === "none");
          if (newVal !== "none") previewEl.style.background = newVal;
        }
        if (onChangeCallback) onChangeCallback(activeColorTarget, newVal);
      }
      cpOverlay.classList.remove("open");
    };

    document.querySelectorAll(".swatch-btn").forEach(btn => {
      btn.onclick = () => openColorPicker(btn.getAttribute("data-color-target"));
    });
  }

  return { init };
})();