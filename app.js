/* ===================== KONFIGIRASYON ===================== */
const APP_USERNAME = "admin";
const APP_PASSWORD = "2121";
const STORAGE_KEY = "depotnord_sheets_v1";
const SESSION_UNLOCK_KEY = "depotnord_unlocked";

/* ===================== ETA ===================== */
let sheets = [];
let currentSheetId = null;
let saveTimer = null;

/* ===================== UTIL ===================== */
const $ = (sel) => document.querySelector(sel);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function showToast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => (t.hidden = true), 2200);
}

function loadSheets() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    sheets = raw ? JSON.parse(raw) : [];
  } catch (e) {
    sheets = [];
  }
}

function persistSheets() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sheets));
}

function todayISO() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function formatDateHuman(iso) {
  if (!iso) return "San dat";
  const [y, m, d] = iso.split("-");
  const mois = ["Jan","Fev","Mas","Avr","Me","Jen","Jiy","Out","Sep","Okt","Nov","Des"];
  return `${d} ${mois[parseInt(m,10)-1]} ${y}`;
}

/* ===================== VEROU / MODPASS ===================== */
const lockScreen = $("#lockScreen");
const listScreen = $("#listScreen");
const editorScreen = $("#editorScreen");
const userField = $("#userField");
const passField = $("#passField");
const lockForm = $("#lockForm");
const lockError = $("#lockError");
const togglePass = $("#togglePass");

togglePass.addEventListener("click", () => {
  const show = passField.type === "password";
  passField.type = show ? "text" : "password";
  togglePass.textContent = show ? "🙈" : "👁";
});

function showScreen(el) {
  [lockScreen, listScreen, editorScreen].forEach((s) => (s.hidden = s !== el));
}

lockForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = userField.value.trim().toLowerCase();
  const pass = passField.value;
  if (user === APP_USERNAME && pass === APP_PASSWORD) {
    sessionStorage.setItem(SESSION_UNLOCK_KEY, "1");
    lockError.hidden = true;
    enterApp();
  } else {
    lockError.hidden = false;
    passField.value = "";
    passField.focus();
  }
});

function enterApp() {
  showScreen(listScreen);
  renderSheetList();
}

/* ===================== LIS FEY ===================== */
const sheetListEl = $("#sheetList");
const emptyState = $("#emptyState");

function renderSheetList() {
  loadSheets();
  const sorted = [...sheets].sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.updatedAt - a.updatedAt);
  sheetListEl.innerHTML = "";
  emptyState.hidden = sorted.length !== 0;

  sorted.forEach((sheet) => {
    const totalQty = sheet.rows.reduce((sum, r) => sum + (parseFloat(r.qty) || 0), 0);
    const totalAvarie = sheet.rows.reduce((sum, r) => sum + (parseFloat(r.avarie) || 0), 0);
    const card = document.createElement("div");
    card.className = "sheet-card";
    card.innerHTML = `
      <div class="sc-date">${formatDateHuman(sheet.date)}</div>
      <div class="sc-meta">${sheet.preparedBy ? "Preparè: " + escapeHtml(sheet.preparedBy) : "San non prepatè"} · ${sheet.rows.length} pwodwi</div>
      <div class="sc-stats">
        <span class="sc-stat">Kantite: ${totalQty || 0}</span>
        ${totalAvarie > 0 ? `<span class="sc-stat warn">Avarye: ${totalAvarie}</span>` : ""}
      </div>
    `;
    card.addEventListener("click", () => openSheet(sheet.id));
    sheetListEl.appendChild(card);
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str || "";
  return div.innerHTML;
}

$("#newSheetBtn").addEventListener("click", () => {
  const sheet = {
    id: uid(),
    date: todayISO(),
    preparedBy: "",
    rows: [{ id: uid(), produit: "", qty: "", avarie: "" }],
    updatedAt: Date.now(),
  };
  sheets.push(sheet);
  persistSheets();
  openSheet(sheet.id);
});

/* ===================== EDITÈ FEY ===================== */
const dateField = $("#dateField");
const preparedField = $("#preparedField");
const rowsBody = $("#rowsBody");
const saveStatus = $("#saveStatus");

function getCurrentSheet() {
  return sheets.find((s) => s.id === currentSheetId);
}

function openSheet(id) {
  currentSheetId = id;
  const sheet = getCurrentSheet();
  if (!sheet) return;
  dateField.value = sheet.date || "";
  preparedField.value = sheet.preparedBy || "";
  renderRows(sheet);
  showScreen(editorScreen);
  saveStatus.textContent = "Anrejistre";
  saveStatus.className = "save-status saved";
}

function renderRows(sheet) {
  rowsBody.innerHTML = "";
  sheet.rows.forEach((row) => rowsBody.appendChild(buildRowEl(row)));
}

function buildRowEl(row) {
  const tr = document.createElement("tr");
  tr.dataset.rowId = row.id;
  tr.innerHTML = `
    <td><input type="text" class="produit-input" placeholder="Non pwodwi a" value="${escapeAttr(row.produit)}"></td>
    <td><input type="number" inputmode="numeric" class="qty-input" placeholder="0" value="${escapeAttr(row.qty)}"></td>
    <td><input type="number" inputmode="numeric" class="avarie-input" placeholder="0" value="${escapeAttr(row.avarie)}"></td>
    <td><button class="row-del" title="Retire liy sa">✕</button></td>
  `;
  tr.querySelector(".produit-input").addEventListener("input", (e) => updateRowField(row.id, "produit", e.target.value));
  tr.querySelector(".qty-input").addEventListener("input", (e) => updateRowField(row.id, "qty", e.target.value));
  tr.querySelector(".avarie-input").addEventListener("input", (e) => updateRowField(row.id, "avarie", e.target.value));
  tr.querySelector(".row-del").addEventListener("click", () => deleteRow(row.id));
  return tr;
}

function escapeAttr(v) {
  return (v ?? "").toString().replace(/"/g, "&quot;");
}

function updateRowField(rowId, field, value) {
  const sheet = getCurrentSheet();
  const row = sheet.rows.find((r) => r.id === rowId);
  if (row) row[field] = value;
  scheduleSave();
}

function deleteRow(rowId) {
  const sheet = getCurrentSheet();
  sheet.rows = sheet.rows.filter((r) => r.id !== rowId);
  if (sheet.rows.length === 0) {
    sheet.rows.push({ id: uid(), produit: "", qty: "", avarie: "" });
  }
  renderRows(sheet);
  scheduleSave();
}

$("#addRowBtn").addEventListener("click", () => {
  const sheet = getCurrentSheet();
  const row = { id: uid(), produit: "", qty: "", avarie: "" };
  sheet.rows.push(row);
  rowsBody.appendChild(buildRowEl(row));
  rowsBody.lastElementChild.querySelector(".produit-input").focus();
  scheduleSave();
});

dateField.addEventListener("input", () => {
  getCurrentSheet().date = dateField.value;
  scheduleSave();
});
preparedField.addEventListener("input", () => {
  getCurrentSheet().preparedBy = preparedField.value;
  scheduleSave();
});

function scheduleSave() {
  saveStatus.textContent = "Ap anrejistre…";
  saveStatus.className = "save-status saving";
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const sheet = getCurrentSheet();
    if (sheet) sheet.updatedAt = Date.now();
    persistSheets();
    saveStatus.textContent = "Anrejistre ✓";
    saveStatus.className = "save-status saved";
  }, 400);
}

$("#backBtn").addEventListener("click", () => {
  renderSheetList();
  showScreen(listScreen);
});

$("#deleteSheetBtn").addEventListener("click", () => {
  const sheet = getCurrentSheet();
  if (!sheet) return;
  if (confirm(`Efase fèy dat ${formatDateHuman(sheet.date)} la? Aksyon sa pa ka anile.`)) {
    sheets = sheets.filter((s) => s.id !== sheet.id);
    persistSheets();
    renderSheetList();
    showScreen(listScreen);
    showToast("Fèy la efase.");
  }
});

$("#printBtn").addEventListener("click", () => window.print());

/* ===================== VEROU APLIKASYON ===================== */
$("#lockAppBtn").addEventListener("click", () => {
  sessionStorage.removeItem(SESSION_UNLOCK_KEY);
  userField.value = "";
  passField.value = "";
  showScreen(lockScreen);
  userField.focus();
});

/* ===================== EKSPÒTE / ENPÒTE (SISTEM SOVGAD) ===================== */
$("#exportBtn").addEventListener("click", () => {
  loadSheets();
  const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), sheets }, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `depot-nord-backup-${todayISO()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Backup telechaje.");
});

$("#importInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      const incoming = Array.isArray(data) ? data : data.sheets;
      if (!Array.isArray(incoming)) throw new Error("Fòma envalid");
      const existingIds = new Set(sheets.map((s) => s.id));
      let added = 0;
      incoming.forEach((s) => {
        if (!existingIds.has(s.id)) {
          sheets.push(s);
          added++;
        }
      });
      persistSheets();
      renderSheetList();
      showToast(`${added} fèy enpòte.`);
    } catch (err) {
      alert("Fichye a pa valid. Verifye backup la.");
    } finally {
      e.target.value = "";
    }
  };
  reader.readAsText(file);
});

/* ===================== SKANE TÈKS (OCR) ===================== */
const scanBtn = $("#scanBtn");
const scanInput = $("#scanInput");
const ocrModal = $("#ocrModal");
const ocrStatus = $("#ocrStatus");
const ocrStatusText = $("#ocrStatusText");
const ocrProgressBar = $("#ocrProgressBar");
const ocrResult = $("#ocrResult");
const ocrTextarea = $("#ocrTextarea");
const ocrCancelBtn = $("#ocrCancelBtn");
const ocrAddBtn = $("#ocrAddBtn");
const ocrCloseBtn = $("#ocrCloseBtn");

let tesseractLoadPromise = null;

function loadTesseract() {
  if (window.Tesseract) return Promise.resolve();
  if (tesseractLoadPromise) return tesseractLoadPromise;
  tesseractLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
    script.onload = () => resolve();
    script.onerror = () => {
      tesseractLoadPromise = null;
      reject(new Error("Pa ka chaje motè lekti a. Verifye koneksyon entènèt ou epi eseye ankò."));
    };
    document.head.appendChild(script);
  });
  return tesseractLoadPromise;
}

const OCR_STATUS_LABELS = {
  "loading tesseract core": "Ap chaje motè a...",
  "initializing tesseract": "Ap inisyalize...",
  "loading language traineddata": "Ap chaje lang lan...",
  "initializing api": "Prèske pare...",
  "recognizing text": "Ap li tèks la...",
};

scanBtn.addEventListener("click", () => scanInput.click());

scanInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  openOcrModal();
  try {
    ocrStatusText.textContent = "Ap chaje motè lekti a (premye fwa a ka pran kèk segond)...";
    await loadTesseract();
    const text = await runOcr(file);
    if (!text.trim()) {
      ocrStatusText.textContent = "Pa jwenn okenn tèks. Eseye pran foto a pi pre epi pi klè.";
      ocrProgressBar.style.width = "0%";
      return;
    }
    showOcrResult(text);
  } catch (err) {
    ocrStatusText.textContent = err.message || "Erè pandan lekti a. Eseye ankò.";
  } finally {
    e.target.value = "";
  }
});

async function runOcr(file) {
  const worker = await Tesseract.createWorker("fra", 1, {
    logger: (m) => {
      if (m.status && OCR_STATUS_LABELS[m.status]) {
        ocrStatusText.textContent = OCR_STATUS_LABELS[m.status];
      }
      if (m.status === "recognizing text" && typeof m.progress === "number") {
        ocrProgressBar.style.width = Math.round(m.progress * 100) + "%";
      }
    },
  });
  const { data } = await worker.recognize(file);
  await worker.terminate();
  return data.text || "";
}

function openOcrModal() {
  ocrModal.hidden = false;
  ocrStatus.hidden = false;
  ocrResult.hidden = true;
  ocrStatusText.textContent = "Ap prepare...";
  ocrProgressBar.style.width = "0%";
}

function closeOcrModal() {
  ocrModal.hidden = true;
}

function showOcrResult(text) {
  ocrStatus.hidden = true;
  ocrResult.hidden = false;
  ocrTextarea.value = text.trim();
}

ocrCancelBtn.addEventListener("click", closeOcrModal);
ocrCloseBtn.addEventListener("click", closeOcrModal);
ocrModal.addEventListener("click", (e) => {
  if (e.target === ocrModal) closeOcrModal();
});

ocrAddBtn.addEventListener("click", () => {
  const lines = ocrTextarea.value
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    closeOcrModal();
    return;
  }
  const sheet = getCurrentSheet();
  lines.forEach((line) => {
    const row = { id: uid(), produit: line, qty: "", avarie: "" };
    sheet.rows.push(row);
    rowsBody.appendChild(buildRowEl(row));
  });
  scheduleSave();
  closeOcrModal();
  showToast(`${lines.length} liy ajoute kòm pwodwi.`);
});

/* ===================== DEMAJE ===================== */
(function init() {
  loadSheets();
  if (sessionStorage.getItem(SESSION_UNLOCK_KEY) === "1") {
    enterApp();
  } else {
    showScreen(lockScreen);
    setTimeout(() => userField?.focus(), 100);
  }
})();
