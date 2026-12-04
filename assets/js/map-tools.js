window.MapTools = (function () {
  function trKey(str) {
    return String(str || "").toLocaleLowerCase("tr-TR").trim();
  }

  function initGitHubVersion(defaultFallback = "v1.0 • Güncel Sürüm") {
    const badge = document.getElementById("version-info");
    if (!badge) return;
    const fileName = location.pathname.split("/").pop() || "index.html";
    fetch(`https://api.github.com/repos/cografyacinincantasi/cografyacinincantasi.github.io/commits?path=${fileName}`)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(commits => {
        if (commits.length > 0) {
          const lastDate = new Date(commits[0].commit.committer.date);
          const formattedDate = lastDate.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
          badge.textContent = `v1.${commits.length} • Son Güncelleme: ${formattedDate}`;
        }
      })
      .catch(() => {
        badge.textContent = defaultFallback;
      });
  }

  function bindZoomControls(getSvg, getCurrentVB, getInitialVB, applyVB) {
    document.getElementById("zoom-in").onclick = () => {
      const vb = getCurrentVB();
      const factor = 0.8;
      const nw = vb.w * factor;
      const nh = vb.h * factor;
      vb.x += (vb.w - nw) / 2;
      vb.y += (vb.h - nh) / 2;
      vb.w = nw;
      vb.h = nh;
      applyVB();
    };

    document.getElementById("zoom-out").onclick = () => {
      const vb = getCurrentVB();
      const factor = 1.25;
      const nw = vb.w * factor;
      const nh = vb.h * factor;
      vb.x += (vb.w - nw) / 2;
      vb.y += (vb.h - nh) / 2;
      vb.w = nw;
      vb.h = nh;
      applyVB();
    };

    document.getElementById("zoom-reset").onclick = () => {
      const initVB = getInitialVB();
      const vb = getCurrentVB();
      vb.x = initVB.x;
      vb.y = initVB.y;
      vb.w = initVB.w;
      vb.h = initVB.h;
      applyVB();
    };
  }

  function makeInteractive(element, getSvg, getCurrentVB) {
    if (!element.classList.contains("draggable-label")) {
      element.ondblclick = (e) => {
        e.stopPropagation();
        element.remove();
      };
    }

    let isDragging = false;
    let startMouseX, startMouseY, startX, startY;

    element.onmousedown = (e) => {
      e.stopPropagation();
      isDragging = true;

      startMouseX = e.clientX;
      startMouseY = e.clientY;

      const isText = element.tagName === "text";
      const isTransformEl = element.tagName === "polygon" || element.tagName === "path" || element.tagName === "g";

      if (isTransformEl) {
        const match = (element.getAttribute("transform") || "").match(/translate\(\s*([-\d.]+)[,\s]+([-\d.]+)\s*\)/);
        startX = match ? parseFloat(match[1]) : 0;
        startY = match ? parseFloat(match[2]) : 0;
      } else {
        startX = parseFloat(element.getAttribute(isText ? "x" : "cx") || element.getAttribute("x") || 0);
        startY = parseFloat(element.getAttribute(isText ? "y" : "cy") || element.getAttribute("y") || 0);
      }

      document.onmousemove = (moveEv) => {
        if (!isDragging) return;
        const svgElement = getSvg();
        const currentViewBox = getCurrentVB();
        if (!svgElement) return;

        const rect = svgElement.getBoundingClientRect();
        const scaleX = currentViewBox.w / rect.width;
        const scaleY = currentViewBox.h / rect.height;

        const dx = (moveEv.clientX - startMouseX) * scaleX;
        const dy = (moveEv.clientY - startMouseY) * scaleY;

        if (isText || element.tagName === "rect") {
          element.setAttribute("x", startX + dx);
          element.setAttribute("y", startY + dy);
        } else if (isTransformEl) {
          element.setAttribute("transform", `translate(${(startX + dx).toFixed(2)}, ${(startY + dy).toFixed(2)})`);
        } else {
          element.setAttribute("cx", startX + dx);
          element.setAttribute("cy", startY + dy);
        }
      };

      document.onmouseup = () => {
        isDragging = false;
        document.onmousemove = null;
        document.onmouseup = null;
      };
    };
  }

  function bindAnnotations({ colorState, getSvg, getLabelGroup, getCurrentVB, getSpawnPoint }) {
    const labelSizeInput = document.getElementById("label-size");
    const shapeSizeInput = document.getElementById("shape-size");

    function createSvgLabel(text) {
      const labelGroup = getLabelGroup();
      if (!text.trim() || !labelGroup) return;

      const size = labelSizeInput.value || 14;
      const color = colorState.label;
      const pt = getSpawnPoint();

      const textNode = document.createElementNS("http://www.w3.org/2000/svg", "text");
      textNode.setAttribute("class", "svg-interactive");
      textNode.setAttribute("x", pt.x);
      textNode.setAttribute("y", pt.y);
      textNode.setAttribute("font-size", size);
      textNode.setAttribute("font-weight", "bold");
      textNode.setAttribute("font-family", "Helvetica");
      textNode.setAttribute("fill", color);
      textNode.setAttribute("text-anchor", "middle");
      textNode.setAttribute("dominant-baseline", "central");
      textNode.textContent = text;

      makeInteractive(textNode, getSvg, getCurrentVB);
      labelGroup.appendChild(textNode);
    }

    function createSvgShape(type) {
      const labelGroup = getLabelGroup();
      if (!labelGroup) return;

      const size = parseFloat(shapeSizeInput.value) || 14;
      const fillCol = colorState.shape;
      const strokeCol = fillCol === "none" ? "#173047" : "none";
      const strokeW = fillCol === "none" ? "1.5" : "0";
      const pt = getSpawnPoint();
      const cx = pt.x;
      const cy = pt.y;

      let shapeNode = null;

      if (type === "dot") {
        shapeNode = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        shapeNode.setAttribute("cx", cx);
        shapeNode.setAttribute("cy", cy);
        shapeNode.setAttribute("r", size / 2);
      } else if (type === "ellipse") {
        shapeNode = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
        shapeNode.setAttribute("cx", cx);
        shapeNode.setAttribute("cy", cy);
        shapeNode.setAttribute("rx", size);
        shapeNode.setAttribute("ry", size / 2);
      } else if (type === "square") {
        shapeNode = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        shapeNode.setAttribute("x", cx - size / 2);
        shapeNode.setAttribute("y", cy - size / 2);
        shapeNode.setAttribute("width", size);
        shapeNode.setAttribute("height", size);
        shapeNode.setAttribute("rx", "2");
      } else if (type === "triangle") {
        shapeNode = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
        const r = size / 1.2;
        const p1 = `${cx},${cy - r}`;
        const p2 = `${cx - r * 0.866},${cy + r * 0.5}`;
        const p3 = `${cx + r * 0.866},${cy + r * 0.5}`;
        shapeNode.setAttribute("points", `${p1} ${p2} ${p3}`);
      } else if (type === "pentagon") {
        shapeNode = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
        let pts = [];
        const r = size / 1.2;
        for (let i = 0; i < 5; i++) {
          const a = (i * 72 - 90) * Math.PI / 180;
          pts.push(`${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`);
        }
        shapeNode.setAttribute("points", pts.join(" "));
      } else if (type === "star") {
        shapeNode = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
        let pts = [];
        const outerR = size / 1.1;
        const innerR = outerR * 0.4;
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? outerR : innerR;
          const a = (i * 36 - 90) * Math.PI / 180;
          pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
        }
        shapeNode.setAttribute("points", pts.join(" "));
      }

      if (shapeNode) {
        shapeNode.setAttribute("fill", fillCol);
        if (strokeCol !== "none") {
          shapeNode.setAttribute("stroke", strokeCol);
          shapeNode.setAttribute("stroke-width", strokeW);
        }
        shapeNode.setAttribute("class", "svg-interactive");
        makeInteractive(shapeNode, getSvg, getCurrentVB);
        labelGroup.appendChild(shapeNode);
      }
    }

    document.getElementById("add-label-btn").onclick = () => {
      const input = document.getElementById("label-input");
      createSvgLabel(input.value);
      input.value = "";
    };

    document.querySelectorAll(".quick-roman").forEach(btn => {
      btn.onclick = () => createSvgLabel(btn.textContent);
    });

    document.getElementById("add-dot-btn").onclick = () => createSvgShape("dot");
    document.getElementById("add-triangle-btn").onclick = () => createSvgShape("triangle");
    document.getElementById("add-square-btn").onclick = () => createSvgShape("square");
    document.getElementById("add-pentagon-btn").onclick = () => createSvgShape("pentagon");
    document.getElementById("add-ellipse-btn").onclick = () => createSvgShape("ellipse");
    document.getElementById("add-star-btn").onclick = () => createSvgShape("star");
  }

  function bindExports({ filePrefix, getSvg, getExportViewBox }) {
    document.getElementById("download-svg").onclick = () => {
      const svgElement = getSvg();
      if (!svgElement) return;

      const cloneSvg = svgElement.cloneNode(true);

      cloneSvg.querySelectorAll("g, text, path").forEach(el => {
        if (el.style && el.style.display === "none") el.remove();
      });

      cloneSvg.querySelectorAll("text").forEach(t => {
        t.setAttribute("font-family", "Helvetica");
        t.setAttribute("font-weight", "bold");
      });

      const vb = getExportViewBox();
      cloneSvg.setAttribute("width", vb.w);
      cloneSvg.setAttribute("height", vb.h);
      cloneSvg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);

      const svgString = new XMLSerializer().serializeToString(cloneSvg);
      const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);

      const link = document.createElement("a");
      link.download = `${filePrefix}-vektor.svg`;
      link.href = url;
      link.click();

      URL.revokeObjectURL(url);
    };

    async function exportImage(format) {
      const svgElement = getSvg();
      if (!svgElement) return;

      const widthCm = 20;
      const dpi = 600;
      const targetWidth = Math.round((widthCm * dpi) / 2.54);

      const cloneSvg = svgElement.cloneNode(true);

      const styleNode = document.createElementNS("http://www.w3.org/2000/svg", "style");
      styleNode.textContent = `
        text { 
          font-family: Helvetica, Arial, sans-serif !important; 
          font-weight: bold !important;
        }
      `;
      cloneSvg.insertBefore(styleNode, cloneSvg.firstChild);

      const vb = getExportViewBox();
      const aspectRatio = vb.h / vb.w;
      const targetHeight = Math.round(targetWidth * aspectRatio);

      cloneSvg.setAttribute("width", targetWidth);
      cloneSvg.setAttribute("height", targetHeight);
      cloneSvg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);

      const svgString = new XMLSerializer().serializeToString(cloneSvg);
      const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);

      const img = new Image();
      img.onload = () => {
        const finalCanvas = document.createElement("canvas");
        finalCanvas.width = targetWidth;
        finalCanvas.height = targetHeight;
        const fCtx = finalCanvas.getContext("2d");

        fCtx.imageSmoothingEnabled = true;
        fCtx.imageSmoothingQuality = "high";

        if (format === "jpeg") {
          fCtx.fillStyle = "#ffffff";
          fCtx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
        }

        fCtx.drawImage(img, 0, 0, targetWidth, targetHeight);
        URL.revokeObjectURL(url);

        const link = document.createElement("a");
        link.download = `${filePrefix}-yuksek-cozunurluk.${format}`;
        link.href = finalCanvas.toDataURL(`image/${format}`, format === "jpeg" ? 0.98 : undefined);
        link.click();
      };

      img.src = url;
    }

    document.getElementById("download-png").onclick = () => exportImage("png");
    document.getElementById("download-jpeg").onclick = () => exportImage("jpeg");
  }

  return {
    trKey,
    initGitHubVersion,
    bindZoomControls,
    makeInteractive,
    bindAnnotations,
    bindExports
  };
})();
