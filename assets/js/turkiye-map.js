const colorState = {
  base: "#cccccc",
  selected: "#d22828",
  boundary: "#000000",
  region: "#1e293b",
  water: "#0284c7",
  fault: "#dc2626",
  mountain: "#78350f",
  neighbor: "#e2e8f0",
  sea: "#bae6fd",
  grid: "#64748b",
  allNames: "#000000",
  selectedNames: "#000000",
  label: "#d22828",
  shape: "#d22828"
};

const colorTitles = {
  base: "Harita Rengi Seç",
  selected: "Seçili İl Rengi Seç",
  boundary: "İl Sınır Çizgisi Rengi Seç",
  region: "Coğrafi Bölge Sınırı Rengi Seç",
  water: "Akarsu & Göl Rengi Seç",
  fault: "Fay Hatları Rengi Seç",
  mountain: "Dağ Sıraları Rengi Seç",
  neighbor: "Komşu Ülkeler Rengi Seç",
  sea: "Deniz & Boğaz Rengi Seç",
  grid: "Koordinat Ağı Rengi Seç",
  allNames: "Tüm İl İsimleri Rengi Seç",
  selectedNames: "Seçili İl İsimleri Rengi Seç",
  label: "Metin & Romen Rakamı Rengi Seç",
  shape: "Şekil Rengi Seç"
};

const allNameSizeInput = document.getElementById("all-name-size");
const selNameSizeInput = document.getElementById("selected-name-size");

const toggleBoundarySwitch = document.getElementById("toggle-boundaries");
const toggleRegionsSwitch = document.getElementById("toggle-regions");
const toggleHydrologySwitch = document.getElementById("toggle-hydrology");
const toggleFaultsSwitch = document.getElementById("toggle-faults");
const toggleMountainsSwitch = document.getElementById("toggle-mountains");
const toggleNeighborsSwitch = document.getElementById("toggle-neighbors");
const toggleSeasSwitch = document.getElementById("toggle-seas");
const toggleGridSwitch = document.getElementById("toggle-grid");
const toggleAllNamesSwitch = document.getElementById("toggle-all-names");
const toggleSelectedNamesSwitch = document.getElementById("toggle-selected-names");

const listContainer = document.getElementById("province-list");
const countDisplay = document.getElementById("selected-count");
const tooltip = document.getElementById("tooltip");
const container = document.getElementById("svg-container");

let showBoundaries = false;
let showRegions = false;
let showHydrology = false;
let showFaults = false;
let showMountains = false;
let showNeighbors = false;
let showSeas = false;
let showGrid = false;
let showAllNames = false;
let showSelectedNames = false;

let regionsBuilt = false;
let hydrologyLoaded = false;
let faultsLoaded = false;
let mountainsLoaded = false;
let neighborsLoaded = false;
let seasBuilt = false;
let gridBuilt = false;

const selectedProvinceColors = new Map();
const provinceMap = new Map();

let svgElement = null;
let turkeyClipPath = null;
let seasBgGroup = null;
let neighborsGroup = null;
let pathGroup = null;
let regionsGroup = null;
let mountainsGroup = null;
let hydrologyGroup = null;
let faultsGroup = null;
let gridGroup = null;
let seaLabelsGroup = null;
let allNamesGroup = null;
let selectedNamesGroup = null;
let labelGroup = null;

let initialViewBox = { x: -45, y: -22, w: 1060, h: 465 };
let currentViewBox = { ...initialViewBox };

const PROVINCE_REGIONS = {
  "edirne": "marmara", "kırklareli": "marmara", "tekirdağ": "marmara", "istanbul": "marmara",
  "kocaeli": "marmara", "sakarya": "marmara", "yalova": "marmara", "bursa": "marmara",
  "balıkesir": "marmara", "çanakkale": "marmara", "bilecik": "marmara",
  "izmir": "ege", "manisa": "ege", "aydın": "ege", "denizli": "ege",
  "muğla": "ege", "afyonkarahisar": "ege", "kütahya": "ege", "uşak": "ege",
  "antalya": "akdeniz", "isparta": "akdeniz", "burdur": "akdeniz", "mersin": "akdeniz",
  "adana": "akdeniz", "hatay": "akdeniz", "osmaniye": "akdeniz", "kahramanmaraş": "akdeniz",
  "ankara": "icanadolu", "konya": "icanadolu", "eskişehir": "icanadolu", "kayseri": "icanadolu",
  "sivas": "icanadolu", "yozgat": "icanadolu", "kırşehir": "icanadolu", "kırıkkale": "icanadolu",
  "aksaray": "icanadolu", "niğde": "icanadolu", "nevşehir": "icanadolu", "karaman": "icanadolu", "çankırı": "icanadolu",
  "zonguldak": "karadeniz", "karabük": "karadeniz", "bartın": "karadeniz", "kastamonu": "karadeniz",
  "sinop": "karadeniz", "samsun": "karadeniz", "amasya": "karadeniz", "tokat": "karadeniz",
  "çorum": "karadeniz", "ordu": "karadeniz", "giresun": "karadeniz", "trabzon": "karadeniz",
  "rize": "karadeniz", "artvin": "karadeniz", "gümüşhane": "karadeniz", "bayburt": "karadeniz",
  "bolu": "karadeniz", "düzce": "karadeniz",
  "erzurum": "doguanadolu", "erzincan": "doguanadolu", "kars": "doguanadolu", "ardahan": "doguanadolu",
  "ığdır": "doguanadolu", "ağrı": "doguanadolu", "van": "doguanadolu", "hakkari": "doguanadolu",
  "muş": "doguanadolu", "bitlis": "doguanadolu", "bingöl": "doguanadolu", "tunceli": "doguanadolu",
  "elazığ": "doguanadolu", "malatya": "doguanadolu",
  "gaziantep": "guneydogu", "kilis": "guneydogu", "adıyaman": "guneydogu", "şanlıurfa": "guneydogu",
  "diyarbakır": "guneydogu", "mardin": "guneydogu", "batman": "guneydogu", "siirt": "guneydogu", "şırnak": "guneydogu"
};

const PROVINCE_OFFSETS = {
  "balıkesir": { dx: 0, dy: 6 },
  "bursa": { dx: 0, dy: 4 },
  "istanbul": { dx: -4, dy: -2 },
  "çanakkale": { dx: 4, dy: 4 },
  "izmir": { dx: 5, dy: 2 },
  "muğla": { dx: 4, dy: -2 },
  "antalya": { dx: 0, dy: -5 },
  "mersin": { dx: 0, dy: -4 },
  "adana": { dx: -2, dy: 2 },
  "hatay": { dx: 2, dy: 2 },
  "artvin": { dx: -2, dy: 3 },
  "rize": { dx: 0, dy: 2 },
  "trabzon": { dx: 0, dy: 2 },
  "giresun": { dx: 0, dy: 3 },
  "ordu": { dx: 0, dy: 2 },
  "samsun": { dx: 0, dy: 3 },
  "sinop": { dx: 0, dy: 4 },
  "zonguldak": { dx: 0, dy: 3 },
  "bartın": { dx: 0, dy: 2 },
  "kocaeli": { dx: 2, dy: 2 },
  "sakarya": { dx: 0, dy: 3 },
  "yalova": { dx: 0, dy: 2 },
  "van": { dx: 6, dy: 0 },
  "bitlis": { dx: -4, dy: 2 },
  "elazığ": { dx: -2, dy: 2 },
  "şanlıurfa": { dx: 0, dy: -2 }
};

const lonToX = lon => (lon - 25.5) * (1000 / 19.5);
const latToY = lat => (42.3 - lat) * (420 / 6.6);

function calcRingArea(ring) {
  let area = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    area += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return Math.abs(area) / 2;
}

function getVisualCenter(key, geometry) {
  let targetPolygon = geometry.coordinates;
  if (geometry.type === "MultiPolygon") {
    let maxArea = 0;
    geometry.coordinates.forEach(poly => {
      const area = calcRingArea(poly[0]);
      if (area > maxArea) {
        maxArea = area;
        targetPolygon = [poly[0]];
      }
    });
  }

  let totalX = 0, totalY = 0, count = 0;
  targetPolygon[0].forEach(coord => {
    totalX += lonToX(coord[0]);
    totalY += latToY(coord[1]);
    count++;
  });

  let cx = totalX / count;
  let cy = totalY / count;

  if (PROVINCE_OFFSETS[key]) {
    cx += PROVINCE_OFFSETS[key].dx;
    cy += PROVINCE_OFFSETS[key].dy;
  }
  return { x: cx, y: cy };
}

function geoJsonToSvgPath(geometry) {
  let d = "";
  if (geometry.type === "LineString") {
    geometry.coordinates.forEach((coord, i) => {
      const x = lonToX(coord[0]), y = latToY(coord[1]);
      d += i === 0 ? `M ${x.toFixed(2)} ${y.toFixed(2)}` : ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
    });
    return d;
  }
  if (geometry.type === "MultiLineString") {
    geometry.coordinates.forEach(line => {
      line.forEach((coord, i) => {
        const x = lonToX(coord[0]), y = latToY(coord[1]);
        d += i === 0 ? `M ${x.toFixed(2)} ${y.toFixed(2)}` : ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
      });
    });
    return d;
  }
  const coords = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  coords.forEach(polygon => {
    polygon.forEach(ring => {
      ring.forEach((coord, i) => {
        const x = lonToX(coord[0]), y = latToY(coord[1]);
        d += i === 0 ? `M ${x.toFixed(2)} ${y.toFixed(2)}` : ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
      });
      d += " Z ";
    });
  });
  return d;
}

function buildRegionsLayer(features) {
  if (regionsBuilt || !regionsGroup) return;
  regionsBuilt = true;

  const edgeCount = new Map();
  const edgeCoords = new Map();

  features.forEach(f => {
    const name = f.properties.name || f.properties.NAME_1 || f.properties.il || "";
    const reg = PROVINCE_REGIONS[MapTools.trKey(name)] || "other";
    const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;

    polys.forEach(poly => {
      poly.forEach(ring => {
        for (let i = 0; i < ring.length - 1; i++) {
          const p1 = `${ring[i][0].toFixed(3)},${ring[i][1].toFixed(3)}`;
          const p2 = `${ring[i + 1][0].toFixed(3)},${ring[i + 1][1].toFixed(3)}`;
          const edgeKey = p1 < p2 ? `${p1}|${p2}` : `${p2}|${p1}`;

          if (!edgeCount.has(edgeKey)) {
            edgeCount.set(edgeKey, new Set());
            edgeCoords.set(edgeKey, [ring[i], ring[i + 1]]);
          }
          edgeCount.get(edgeKey).add(reg);
        }
      });
    });
  });

  let d = "";
  edgeCount.forEach((regs, edgeKey) => {
    if (regs.size > 1) {
      const [c1, c2] = edgeCoords.get(edgeKey);
      d += `M ${lonToX(c1[0]).toFixed(2)} ${latToY(c1[1]).toFixed(2)} L ${lonToX(c2[0]).toFixed(2)} ${latToY(c2[1]).toFixed(2)} `;
    }
  });

  const regionPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
  regionPath.setAttribute("d", d);
  regionPath.setAttribute("fill", "none");
  regionPath.setAttribute("stroke", colorState.region);
  regionPath.setAttribute("stroke-width", "1.75");
  regionPath.setAttribute("class", "region-border-line");
  regionsGroup.appendChild(regionPath);
  updateStyles();
}

async function loadHydrologyData() {
  if (hydrologyLoaded || !hydrologyGroup) return;
  hydrologyLoaded = true;
  try {
    const [riversRes, lakesRes] = await Promise.all([
      fetch("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_rivers_lake_centerlines.geojson"),
      fetch("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_lakes.geojson")
    ]);

    const isInTurkeyBox = (geom) => {
      const str = JSON.stringify(geom.coordinates);
      const nums = str.match(/-?\d+\.\d+/g);
      if (!nums) return false;
      for (let i = 0; i < nums.length; i += 2) {
        const lon = parseFloat(nums[i]), lat = parseFloat(nums[i + 1]);
        if (lon >= 25.0 && lon <= 45.5 && lat >= 35.5 && lat <= 42.5) return true;
      }
      return false;
    };

    if (riversRes.ok) {
      const riversData = await riversRes.json();
      riversData.features.filter(f => f.geometry && isInTurkeyBox(f.geometry)).forEach(f => {
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        p.setAttribute("d", geoJsonToSvgPath(f.geometry));
        p.setAttribute("fill", "none");
        p.setAttribute("stroke", colorState.water);
        p.setAttribute("stroke-width", "1.3");
        p.setAttribute("class", "hydro-river");
        hydrologyGroup.appendChild(p);
      });
    }
    if (lakesRes.ok) {
      const lakesData = await lakesRes.json();
      lakesData.features.filter(f => f.geometry && isInTurkeyBox(f.geometry)).forEach(f => {
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        p.setAttribute("d", geoJsonToSvgPath(f.geometry));
        p.setAttribute("fill", colorState.water);
        p.setAttribute("stroke", colorState.water);
        p.setAttribute("stroke-width", "0.7");
        p.setAttribute("class", "hydro-lake");
        hydrologyGroup.appendChild(p);
      });
    }
    updateStyles();
  } catch (err) {
    console.warn("Hidrografya verisi yüklenemedi:", err);
  }
}

function loadFaultsData() {
  if (faultsLoaded || !faultsGroup) return;
  faultsLoaded = true;
  const faults = [
    [[26.3, 40.3], [27.3, 40.7], [28.8, 40.8], [30.4, 40.7], [31.5, 40.8], [33.2, 41.0], [35.0, 41.1], [36.8, 40.7], [38.5, 40.2], [40.2, 39.7], [41.5, 39.2]],
    [[36.1, 36.2], [36.7, 37.1], [37.6, 37.8], [38.8, 38.4], [40.1, 38.9], [41.5, 39.2]],
    [[27.0, 38.4], [28.2, 38.3], [29.4, 38.1]],
    [[27.2, 37.8], [28.5, 37.9], [29.8, 37.8]],
    [[26.9, 39.1], [28.0, 39.2], [29.1, 39.0]]
  ];
  faults.forEach(line => {
    let d = "";
    line.forEach((c, i) => {
      const x = lonToX(c[0]), y = latToY(c[1]);
      d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    });
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d);
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", colorState.fault);
    p.setAttribute("stroke-width", "1.6");
    p.setAttribute("stroke-dasharray", "5 3");
    p.setAttribute("class", "fault-line");
    faultsGroup.appendChild(p);
  });
  updateStyles();
}

function loadMountainsData() {
  if (mountainsLoaded || !mountainsGroup) return;
  mountainsLoaded = true;
  const mountainRanges = [
    [[31.5, 41.3], [33.5, 41.5], [35.2, 41.2]],
    [[36.5, 40.7], [38.5, 40.6], [40.5, 40.8], [42.0, 41.0]],
    [[29.8, 36.6], [31.5, 37.1], [33.0, 36.8], [34.8, 37.3], [36.2, 37.9], [37.5, 38.3]],
    [[38.5, 38.6], [40.5, 38.7], [42.5, 38.4], [44.0, 37.6]],
    [[39.0, 39.6], [41.2, 39.7], [43.5, 39.7]],
    [[27.3, 39.7], [28.5, 39.5], [29.2, 40.0]],
    [[27.4, 38.6], [28.6, 38.5]],
    [[27.6, 38.1], [28.8, 38.0]],
    [[27.5, 37.5], [28.5, 37.4]]
  ];
  mountainRanges.forEach(coords => {
    for (let i = 0; i < coords.length - 1; i++) {
      const x1 = lonToX(coords[i][0]), y1 = latToY(coords[i][1]);
      const x2 = lonToX(coords[i + 1][0]), y2 = latToY(coords[i + 1][1]);
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const count = Math.max(1, Math.floor(dist / 12));
      for (let j = 0; j < count; j++) {
        const t = (j + 0.5) / count;
        const cx = x1 + (x2 - x1) * t, cy = y1 + (y2 - y1) * t;
        const tri = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
        const w = 4.2, h = 5.5;
        tri.setAttribute("points", `${(cx - w).toFixed(1)},${(cy + h * 0.4).toFixed(1)} ${cx.toFixed(1)},${(cy - h * 0.6).toFixed(1)} ${(cx + w).toFixed(1)},${(cy + h * 0.4).toFixed(1)}`);
        tri.setAttribute("fill", colorState.mountain);
        tri.setAttribute("class", "mountain-peak");
        mountainsGroup.appendChild(tri);
      }
    }
  });
  updateStyles();
}

async function loadNeighborsData() {
  if (neighborsLoaded || !neighborsGroup) return;
  neighborsLoaded = true;
  try {
    const res = await fetch("https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson");
    if (!res.ok) return;
    const data = await res.json();
    const targetNeighbors = ["Greece", "Bulgaria", "Georgia", "Armenia", "Azerbaijan", "Iran", "Iraq", "Syria", "Cyprus", "Northern Cyprus"];
    data.features.filter(f => targetNeighbors.includes(f.properties.ADMIN || f.properties.name)).forEach(f => {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", geoJsonToSvgPath(f.geometry));
      p.setAttribute("fill", colorState.neighbor);
      p.setAttribute("stroke", "#94a3b8");
      p.setAttribute("stroke-width", "0.6");
      p.setAttribute("class", "neighbor-country");
      neighborsGroup.appendChild(p);
    });
    updateStyles();
  } catch (err) {
    console.warn("Komşu ülkeler yüklenemedi:", err);
  }
}

function buildSeasLayer() {
  if (seasBuilt || !seasBgGroup || !seaLabelsGroup) return;
  seasBuilt = true;

  const seaRect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  seaRect.setAttribute("x", 0);
  seaRect.setAttribute("y", 0);
  seaRect.setAttribute("width", 1000);
  seaRect.setAttribute("height", 420);
  seaRect.setAttribute("fill", colorState.sea);
  seaRect.setAttribute("class", "sea-bg-rect");
  seasBgGroup.appendChild(seaRect);

  const seaLabels = [
    { name: "KARADENİZ", lon: 34.8, lat: 41.8, size: "13" },
    { name: "EGE DENİZİ", lon: 25.9, lat: 38.6, size: "11" },
    { name: "AKDENİZ", lon: 31.8, lat: 36.1, size: "13" },
    { name: "Marmara Denizi", lon: 28.2, lat: 40.7, size: "7.5" },
    { name: "İstanbul Boğazı", lon: 29.05, lat: 41.15, size: "6.5" },
    { name: "Çanakkale Boğazı", lon: 26.4, lat: 40.15, size: "6.5" }
  ];

  seaLabels.forEach(item => {
    const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
    t.setAttribute("x", lonToX(item.lon));
    t.setAttribute("y", latToY(item.lat));
    t.setAttribute("font-size", item.size);
    t.setAttribute("font-family", "Helvetica");
    t.setAttribute("font-weight", "bold");
    t.setAttribute("fill", "#000000");
    t.setAttribute("text-anchor", "middle");
    t.setAttribute("class", "draggable-label");
    t.textContent = item.name;
    MapTools.makeInteractive(t, () => svgElement, () => currentViewBox);
    seaLabelsGroup.appendChild(t);
  });

  updateStyles();
}

function buildCoordinateGrid() {
  if (gridBuilt || !gridGroup) return;
  gridBuilt = true;

  const lons = [26, 30, 33, 36, 39, 42, 45];
  const lats = [36, 38, 40, 42];

  lons.forEach(lon => {
    const x = lonToX(lon);
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", x); line.setAttribute("y1", 0);
    line.setAttribute("x2", x); line.setAttribute("y2", 420);
    line.setAttribute("stroke", colorState.grid);
    line.setAttribute("stroke-width", "0.75");
    line.setAttribute("stroke-dasharray", "3 3");
    line.setAttribute("class", "coord-line");
    gridGroup.appendChild(line);

    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.setAttribute("x", x); label.setAttribute("y", -5);
    label.setAttribute("font-size", "9");
    label.setAttribute("font-family", "Helvetica");
    label.setAttribute("font-weight", "bold");
    label.setAttribute("fill", colorState.grid);
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("class", "coord-text");
    label.textContent = `${lon}°D`;
    gridGroup.appendChild(label);
  });

  lats.forEach(lat => {
    const y = latToY(lat);
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", 0); line.setAttribute("y1", y);
    line.setAttribute("x2", 1000); line.setAttribute("y2", y);
    line.setAttribute("stroke", colorState.grid);
    line.setAttribute("stroke-width", "0.75");
    line.setAttribute("stroke-dasharray", "3 3");
    line.setAttribute("class", "coord-line");
    gridGroup.appendChild(line);

    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.setAttribute("x", -5); label.setAttribute("y", y + 3);
    label.setAttribute("font-size", "9");
    label.setAttribute("font-family", "Helvetica");
    label.setAttribute("font-weight", "bold");
    label.setAttribute("fill", colorState.grid);
    label.setAttribute("text-anchor", "end");
    label.setAttribute("class", "coord-text");
    label.textContent = `${lat}°K`;
    gridGroup.appendChild(label);
  });

  updateStyles();
}

function updateStyles() {
  if (!svgElement) return;
  const defaultFill = colorState.base;
  const boundaryCol = colorState.boundary;

  provinceMap.forEach((entry, key) => {
    const isSelected = selectedProvinceColors.has(key);
    const fillColor = isSelected ? selectedProvinceColors.get(key) : defaultFill;

    entry.path.setAttribute("fill", fillColor);
    if (showBoundaries && boundaryCol !== "none") {
      entry.path.setAttribute("stroke", boundaryCol);
      entry.path.setAttribute("stroke-width", "0.85");
    } else {
      entry.path.setAttribute("stroke", fillColor === "none" ? "none" : fillColor);
      entry.path.setAttribute("stroke-width", "0.45");
    }

    if (entry.selectedNameText) entry.selectedNameText.style.display = isSelected ? "block" : "none";

    entry.button.classList.toggle("is-selected", isSelected);
    const indicator = entry.button.querySelector(".entity-color-indicator");
    if (indicator) {
      indicator.classList.toggle("is-none", fillColor === "none");
      indicator.style.background = fillColor === "none" ? "#ffffff" : fillColor;
    }
  });

  if (regionsGroup) regionsGroup.querySelectorAll(".region-border-line").forEach(el => el.setAttribute("stroke", colorState.region));
  if (hydrologyGroup) {
    const wCol = colorState.water;
    hydrologyGroup.querySelectorAll(".hydro-river").forEach(el => el.setAttribute("stroke", wCol));
    hydrologyGroup.querySelectorAll(".hydro-lake").forEach(el => {
      el.setAttribute("fill", wCol);
      el.setAttribute("stroke", wCol);
    });
  }
  if (faultsGroup) faultsGroup.querySelectorAll(".fault-line").forEach(el => el.setAttribute("stroke", colorState.fault));
  if (mountainsGroup) mountainsGroup.querySelectorAll(".mountain-peak").forEach(el => el.setAttribute("fill", colorState.mountain));
  if (neighborsGroup) neighborsGroup.querySelectorAll(".neighbor-country").forEach(el => el.setAttribute("fill", colorState.neighbor));
  if (seasBgGroup) seasBgGroup.querySelectorAll(".sea-bg-rect").forEach(el => el.setAttribute("fill", colorState.sea));
  if (gridGroup) {
    gridGroup.querySelectorAll(".coord-line").forEach(el => el.setAttribute("stroke", colorState.grid));
    gridGroup.querySelectorAll(".coord-text").forEach(el => el.setAttribute("fill", colorState.grid));
  }
  if (allNamesGroup) {
    const fontSize = allNameSizeInput.value || 8;
    allNamesGroup.querySelectorAll(".auto-province-name").forEach(el => {
      el.setAttribute("fill", colorState.allNames);
      el.setAttribute("font-size", fontSize);
    });
  }
  if (selectedNamesGroup) {
    const selFontSize = selNameSizeInput.value || 10;
    selectedNamesGroup.querySelectorAll(".selected-province-name").forEach(el => {
      el.setAttribute("fill", colorState.selectedNames);
      el.setAttribute("font-size", selFontSize);
    });
  }

  countDisplay.textContent = selectedProvinceColors.size;
}

function toggleProvince(key) {
  if (selectedProvinceColors.has(key)) selectedProvinceColors.delete(key);
  else selectedProvinceColors.set(key, colorState.selected);
  updateStyles();
}

function applyViewBox() {
  if (svgElement) {
    svgElement.setAttribute("viewBox", `${currentViewBox.x} ${currentViewBox.y} ${currentViewBox.w} ${currentViewBox.h}`);
  }
}

async function initMap() {
  try {
    const sources = [
      "https://raw.githubusercontent.com/cihadturhan/tr-geojson/master/geo/tr-cities-utf8.json",
      "https://cdn.jsdelivr.net/gh/cihadturhan/tr-geojson@master/geo/tr-cities-utf8.json"
    ];

    let data = null;
    for (let src of sources) {
      try {
        const res = await fetch(src);
        if (res.ok) { data = await res.json(); break; }
      } catch (err) {}
    }
    if (!data) throw new Error("GeoJSON verisi alınamadı.");

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svgElement = svg;

    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    turkeyClipPath = document.createElementNS("http://www.w3.org/2000/svg", "clipPath");
    turkeyClipPath.setAttribute("id", "turkey-land-clip");
    defs.appendChild(turkeyClipPath);
    svg.appendChild(defs);

    seasBgGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    seasBgGroup.setAttribute("class", "seas-bg-layer");
    seasBgGroup.style.display = "none";
    svg.appendChild(seasBgGroup);

    neighborsGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    neighborsGroup.setAttribute("class", "neighbors-layer");
    neighborsGroup.style.display = "none";
    svg.appendChild(neighborsGroup);

    pathGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    pathGroup.setAttribute("id", "layer-provinces");
    svg.appendChild(pathGroup);

    regionsGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    regionsGroup.setAttribute("class", "regions-layer");
    regionsGroup.style.display = "none";
    svg.appendChild(regionsGroup);

    mountainsGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    mountainsGroup.setAttribute("class", "mountains-layer");
    mountainsGroup.style.display = "none";
    svg.appendChild(mountainsGroup);

    hydrologyGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    hydrologyGroup.setAttribute("class", "hydrology-layer");
    hydrologyGroup.setAttribute("clip-path", "url(#turkey-land-clip)");
    hydrologyGroup.style.display = "none";
    svg.appendChild(hydrologyGroup);

    faultsGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    faultsGroup.setAttribute("class", "faults-layer");
    faultsGroup.style.display = "none";
    svg.appendChild(faultsGroup);

    gridGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    gridGroup.setAttribute("class", "grid-layer");
    gridGroup.style.display = "none";
    svg.appendChild(gridGroup);

    seaLabelsGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    seaLabelsGroup.setAttribute("id", "layer-sea-labels");
    seaLabelsGroup.style.display = "none";
    svg.appendChild(seaLabelsGroup);

    allNamesGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    allNamesGroup.style.display = "none";
    svg.appendChild(allNamesGroup);

    selectedNamesGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    selectedNamesGroup.style.display = "none";
    svg.appendChild(selectedNamesGroup);

    labelGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    svg.appendChild(labelGroup);

    const features = data.features.sort((a, b) => {
      const nameA = a.properties.name || a.properties.NAME_1 || a.properties.il || "";
      const nameB = b.properties.name || b.properties.NAME_1 || b.properties.il || "";
      return nameA.localeCompare(nameB, "tr-TR");
    });

    buildRegionsLayer(features);

    features.forEach(feature => {
      const name = feature.properties.name || feature.properties.NAME_1 || feature.properties.il || "İl";
      const key = MapTools.trKey(name);
      const dStr = geoJsonToSvgPath(feature.geometry);

      const clipPoly = document.createElementNS("http://www.w3.org/2000/svg", "path");
      clipPoly.setAttribute("d", dStr);
      turkeyClipPath.appendChild(clipPoly);

      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", dStr);
      path.onclick = (e) => { e.stopPropagation(); toggleProvince(key); };
      path.onmousemove = (e) => {
        tooltip.style.display = "block";
        tooltip.style.left = e.pageX + 10 + "px";
        tooltip.style.top = e.pageY - 25 + "px";
        tooltip.textContent = name;
      };
      path.onmouseleave = () => { tooltip.style.display = "none"; };
      pathGroup.appendChild(path);

      const center = getVisualCenter(key, feature.geometry);

      const allNameText = document.createElementNS("http://www.w3.org/2000/svg", "text");
      allNameText.setAttribute("class", "auto-province-name draggable-label");
      allNameText.setAttribute("x", center.x);
      allNameText.setAttribute("y", center.y);
      allNameText.setAttribute("font-size", "8");
      allNameText.setAttribute("text-anchor", "middle");
      allNameText.setAttribute("dominant-baseline", "central");
      allNameText.setAttribute("fill", colorState.allNames);
      allNameText.textContent = name;
      MapTools.makeInteractive(allNameText, () => svgElement, () => currentViewBox);
      allNamesGroup.appendChild(allNameText);

      const selNameText = document.createElementNS("http://www.w3.org/2000/svg", "text");
      selNameText.setAttribute("class", "selected-province-name draggable-label");
      selNameText.setAttribute("x", center.x);
      selNameText.setAttribute("y", center.y);
      selNameText.setAttribute("font-size", "10");
      selNameText.setAttribute("text-anchor", "middle");
      selNameText.setAttribute("dominant-baseline", "central");
      selNameText.setAttribute("fill", colorState.selectedNames);
      selNameText.style.display = "none";
      selNameText.textContent = name;
      MapTools.makeInteractive(selNameText, () => svgElement, () => currentViewBox);
      selectedNamesGroup.appendChild(selNameText);

      const btn = document.createElement("button");
      btn.className = "entity-row";
      btn.innerHTML = `<span>${name}</span> <span class="entity-color-indicator" style="background:${colorState.base}"></span>`;
      btn.onclick = () => toggleProvince(key);
      listContainer.appendChild(btn);

      provinceMap.set(key, { name, path, button: btn, allNameText, selectedNameText: selNameText });
    });

    container.appendChild(svg);
    applyViewBox();
    document.getElementById("loading").classList.add("hidden");
    updateStyles();
  } catch (e) {
    document.getElementById("loading").textContent = "Harita yüklenemedi. Lütfen bağlantınızı kontrol edin.";
  }
}

// Ortak Modülleri Bağla
MapColorPicker.init({ state: colorState, titles: colorTitles, onChange: updateStyles });
MapTools.initGitHubVersion("v1.5 • Güncel Sürüm");
MapTools.bindZoomControls(() => svgElement, () => currentViewBox, () => initialViewBox, applyViewBox);
MapTools.bindAnnotations({
  colorState,
  getSvg: () => svgElement,
  getLabelGroup: () => labelGroup,
  getCurrentVB: () => currentViewBox,
  getSpawnPoint: () => ({
    x: initialViewBox.x + initialViewBox.w * 0.50,
    y: initialViewBox.y + initialViewBox.h * 0.94
  })
});
MapTools.bindExports({
  filePrefix: "turkiye-haritasi",
  getSvg: () => svgElement,
  getExportViewBox: () => ({
    x: 0 - (showGrid ? 45 : 10),
    y: 0 - (showGrid ? 22 : 10),
    w: 1000 + (showGrid ? 45 : 10) + 10,
    h: 420 + (showGrid ? 22 : 10) + 10
  })
});

// Switch Olayları
toggleBoundarySwitch.onchange = () => { showBoundaries = toggleBoundarySwitch.checked; updateStyles(); };
toggleRegionsSwitch.onchange = () => {
  showRegions = toggleRegionsSwitch.checked;
  regionsGroup.style.display = showRegions ? "block" : "none";
};
toggleHydrologySwitch.onchange = async () => {
  showHydrology = toggleHydrologySwitch.checked;
  if (showHydrology && !hydrologyLoaded) await loadHydrologyData();
  hydrologyGroup.style.display = showHydrology ? "block" : "none";
};
toggleFaultsSwitch.onchange = () => {
  showFaults = toggleFaultsSwitch.checked;
  if (showFaults && !faultsLoaded) loadFaultsData();
  faultsGroup.style.display = showFaults ? "block" : "none";
};
toggleMountainsSwitch.onchange = () => {
  showMountains = toggleMountainsSwitch.checked;
  if (showMountains && !mountainsLoaded) loadMountainsData();
  mountainsGroup.style.display = showMountains ? "block" : "none";
};
toggleNeighborsSwitch.onchange = async () => {
  showNeighbors = toggleNeighborsSwitch.checked;
  if (showNeighbors && !neighborsLoaded) await loadNeighborsData();
  neighborsGroup.style.display = showNeighbors ? "block" : "none";
};
toggleSeasSwitch.onchange = () => {
  showSeas = toggleSeasSwitch.checked;
  if (showSeas && !seasBuilt) buildSeasLayer();
  seasBgGroup.style.display = showSeas ? "block" : "none";
  seaLabelsGroup.style.display = showSeas ? "block" : "none";
};
toggleGridSwitch.onchange = () => {
  showGrid = toggleGridSwitch.checked;
  if (showGrid && !gridBuilt) buildCoordinateGrid();
  gridGroup.style.display = showGrid ? "block" : "none";
};
toggleAllNamesSwitch.onchange = () => {
  showAllNames = toggleAllNamesSwitch.checked;
  allNamesGroup.style.display = showAllNames ? "block" : "none";
};
toggleSelectedNamesSwitch.onchange = () => {
  showSelectedNames = toggleSelectedNamesSwitch.checked;
  selectedNamesGroup.style.display = showSelectedNames ? "block" : "none";
  updateStyles();
};

allNameSizeInput.oninput = updateStyles;
selNameSizeInput.oninput = updateStyles;
document.getElementById("search-input").oninput = (e) => {
  const q = MapTools.trKey(e.target.value);
  provinceMap.forEach((entry, key) => { entry.button.style.display = key.includes(q) ? "flex" : "none"; });
};

initMap();