/**
 * SWISS MD • MARKDOWN TO PDF WEB APP
 * Estilo Tipográfico Internacional Suizo
 */

// ==========================================================================
// 1. DOCUMENTO DE EJEMPLO ESTILO SUIZO
// ==========================================================================
const SWISS_SAMPLE_MARKDOWN = `# 01.0 MANIFIESTO TIPOGRÁFICO SUIZO
*Orden, claridad y funcionalidad objetiva*

> "El diseño no es ornamentación superficial. Es la estructuración sistemática de información para lograr una comunicación humana transparente."
> — Josef Müller-Brockmann, Zürich, 1961

---

## 02.0 PRINCIPIOS FUNDAMENTALES

El Estilo Tipográfico Internacional (Escuela Suiza) se sustenta en tres pilares esenciales:

1. **La Cuadrícula Matemática:** Toda relación espacial debe responder a una lógica modular estructurada.
2. **Tipografía Objetiva:** Empleo de tipos de letra grotesque (sans-serif) exentos de adornos distractorios.
3. **Contraste Asimétrico:** Títulos contundentes acompañados de amplios espacios en blanco para generar impacto visual inmediato.

---

## 03.0 ESPECIFICACIONES DE EXPORTACIÓN

| Parámetro | Valor Técnico | Observación |
| :--- | :--- | :--- |
| **Motor** | HTML2PDF + jsPDF | Renderizado local en navegador |
| **Seguridad** | DOMPurify | Sanitización XSS en tiempo real |
| **Formatos** | A4 / Carta | Vertical u Horizontal |
| **Privacidad** | 100% Client-Side | Sin subida a servidores externos |

---

## 04.0 ATAJOS DE TECLADO

- \`Ctrl + B\` — Aplicar **negrita** al texto seleccionado
- \`Ctrl + I\` — Aplicar *cursiva* al texto seleccionado
- \`Ctrl + S\` — Descargar PDF directamente
- \`Tab\` — Insertar sangría de 2 espacios en el editor

---

## 05.0 LISTA DE VERIFICACIÓN

- [x] Grilla de alineación modular de 8px
- [x] Vista previa en vivo en escritorio y móvil
- [x] Soporte offline como PWA instalable
- [x] Arrastrar y soltar archivos \`.md\`
`;

// ==========================================================================
// 2. ESTADO DE LA APLICACIÓN
// ==========================================================================
const appState = {
  currentTab: 'edit',
  pdfBlob: null,
  isGeneratingPdf: false,
  pdfSettings: {
    pageSize: 'a4',
    orientation: 'portrait',
    accentColor: 'red',
    includeHeaderDate: true
  }
};

// ==========================================================================
// 3. ELEMENTOS DEL DOM
// ==========================================================================
const dom = {
  // Tabs & Panels
  tabEdit: document.getElementById('tabEdit'),
  tabPreview: document.getElementById('tabPreview'),
  tabExport: document.getElementById('tabExport'),
  panelEdit: document.getElementById('panelEdit'),
  panelPreview: document.getElementById('panelPreview'),
  panelExport: document.getElementById('panelExport'),
  
  // Editor
  markdownInput: document.getElementById('markdownInput'),
  dropZone: document.getElementById('dropZone'),
  docTitleInput: document.getElementById('docTitleInput'),
  statWords: document.getElementById('statWords'),
  statChars: document.getElementById('statChars'),
  sampleBtn: document.getElementById('sampleBtn'),
  importFileBtn: document.getElementById('importFileBtn'),
  downloadMdBtn: document.getElementById('downloadMdBtn'),
  fileUploadInput: document.getElementById('fileUploadInput'),
  clearBtn: document.getElementById('clearBtn'),

  // Preview & Export
  previewScrollContainer: document.getElementById('previewScrollContainer'),
  previewContent: document.getElementById('previewContent'),
  previewTimestamp: document.getElementById('previewTimestamp'),
  miniPreviewRender: document.getElementById('miniPreviewRender'),
  pageCountEst: document.getElementById('pageCountEst'),
  summaryFileName: document.getElementById('summaryFileName'),
  summaryFormat: document.getElementById('summaryFormat'),
  summaryAccent: document.getElementById('summaryAccent'),
  pdfExportContainer: document.getElementById('pdfExportContainer'),

  // Indicadores de scroll Suizos
  editScrollBar: document.getElementById('editScrollBar'),
  previewScrollBar: document.getElementById('previewScrollBar'),
  exportScrollBar: document.getElementById('exportScrollBar'),
  editTopBtn: document.getElementById('editTopBtn'),
  previewTopBtn: document.getElementById('previewTopBtn'),

  // Action Buttons
  headerDownloadBtn: document.getElementById('headerDownloadBtn'),
  dockGenerateBtn: document.getElementById('dockGenerateBtn'),
  btnShareNative: document.getElementById('btnShareNative'),
  btnDownloadPdf: document.getElementById('btnDownloadPdf'),
  btnPrintPdf: document.getElementById('btnPrintPdf'),
  
  // Theme & Modal
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  themeIcon: document.getElementById('themeIcon'),
  optionsBtn: document.getElementById('optionsBtn'),
  optionsModal: document.getElementById('optionsModal'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  applySettingsBtn: document.getElementById('applySettingsBtn'),
  selectPageSize: document.getElementById('selectPageSize'),
  selectOrientation: document.getElementById('selectOrientation'),
  selectColorAccent: document.getElementById('selectColorAccent'),
  checkHeaderDate: document.getElementById('checkHeaderDate'),
  
  // Toast
  swissToast: document.getElementById('swissToast'),
  toastMessage: document.getElementById('toastMessage')
};

// ==========================================================================
// 4. INICIALIZACIÓN
// ==========================================================================
function initApp() {
  setupMarkedOptions();
  loadSavedData();
  setupEventListeners();
  updateStats();
  renderPreview();
  prepareExportSummary();
  setupServiceWorker();
}

function setupMarkedOptions() {
  if (typeof marked !== 'undefined') {
    marked.setOptions({
      gfm: true,
      breaks: true,
      pedantic: false
    });
  }
}

// ==========================================================================
// 5. NAVEGACIÓN ENTRE PESTAÑAS (SWISS TABS)
// ==========================================================================
function switchTab(tabName) {
  appState.currentTab = tabName;
  
  // Actualizar botones de pestaña
  [dom.tabEdit, dom.tabPreview, dom.tabExport].forEach(tab => {
    const isActive = tab.dataset.tab === tabName;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });

  // Actualizar paneles visibles
  dom.panelEdit.classList.toggle('active', tabName === 'edit');
  dom.panelPreview.classList.toggle('active', tabName === 'preview');
  dom.panelExport.classList.toggle('active', tabName === 'export');

  // Actualizar el botón del dock inferior según pestaña
  const dockTag = dom.dockGenerateBtn.querySelector('.dock-action-tag');
  const dockTitle = dom.dockGenerateBtn.querySelector('.dock-action-title');

  if (tabName === 'edit') {
    dockTag.textContent = '02 / PREV';
    dockTitle.textContent = 'VER VISTA PREVIA';
    renderPreview();
  } else if (tabName === 'preview') {
    dockTag.textContent = '03 / PDF';
    dockTitle.textContent = 'IR A EXPORTAR PDF';
    renderPreview();
  } else if (tabName === 'export') {
    dockTag.textContent = 'EXPORTAR';
    dockTitle.textContent = 'DESCARGAR PDF';
    renderPreview();
    prepareExportSummary();
  }
}

// ==========================================================================
// 6. RENDERIZADO DE MARKDOWN A HTML
// ==========================================================================
function parseMarkdown(mdText) {
  if (typeof marked === 'undefined') return mdText;
  const rawHtml = marked.parse(mdText || '');
  return typeof DOMPurify !== 'undefined' ? DOMPurify.sanitize(rawHtml) : rawHtml;
}

function renderPreview() {
  const markdown = dom.markdownInput.value;
  const parsedHtml = parseMarkdown(markdown);

  dom.previewContent.innerHTML = parsedHtml || '<p style="color:var(--text-muted); font-style:italic;">El documento está vacío. Escribe algo en el editor...</p>';
  dom.miniPreviewRender.innerHTML = parsedHtml;

  // Actualizar fecha
  const now = new Date();
  const dateFormatted = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
  dom.previewTimestamp.textContent = dateFormatted;

  // Estimar páginas (aprox. 320 palabras o 2200 caracteres por hoja A4)
  if (dom.pageCountEst) {
    const trimmed = markdown.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const est = Math.max(1, Math.ceil(Math.max(words / 320, trimmed.length / 2200)));
    dom.pageCountEst.textContent = `${est} ${est === 1 ? 'PÁGINA' : 'PÁGINAS'} (EST.)`;
  }
}

function updateStats() {
  const text = dom.markdownInput.value.trim();
  const words = text ? text.split(/\s+/).length : 0;
  const chars = text.length;

  dom.statWords.textContent = `${words} PALABRAS`;
  dom.statChars.textContent = `${chars} CARACTERES`;

  saveData();
}

// ==========================================================================
// 7. BARRA RÁPIDA DE FORMATO MARKDOWN (EDITOR TOOLS)
// ==========================================================================
function insertFormatting(prefix, suffix = '') {
  const textarea = dom.markdownInput;
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const text = textarea.value;
  const selectedText = text.substring(start, end);

  const replacement = prefix + (selectedText || '') + suffix;
  textarea.value = text.substring(0, start) + replacement + text.substring(end);

  const newCursorPos = selectedText ? start + replacement.length : start + prefix.length;
  textarea.focus();
  textarea.setSelectionRange(newCursorPos, newCursorPos);

  updateStats();
  renderPreview();
}

function insertSnippet(type) {
  if (type === 'table') {
    insertFormatting('\n| Elemento | Descripción | Estado |\n| :--- | :--- | :--- |\n| 01 | Ítem Principal | Activo |\n| 02 | Parámetro Secundario | Listo |\n\n');
  } else if (type === 'divider') {
    insertFormatting('\n---\n\n');
  }
}

// ==========================================================================
// 8. MOTOR DE GENERACIÓN PDF (SWISS STYLE EDITORIAL)
// ==========================================================================
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sanitizeFilename(raw, fallback = 'Documento') {
  const cleaned = (raw || '').trim().replace(/[\\/:*?"<>|]/g, '_');
  return cleaned || fallback;
}

function buildPdfMarkup() {
  const rawTitle = dom.docTitleInput.value.trim() || 'Documento_Suizo';
  const title = escapeHtml(rawTitle);
  const now = new Date();
  const dateStr = now.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
  const contentHtml = parseMarkdown(dom.markdownInput.value);

  const accentHex = appState.pdfSettings.accentColor === 'red'
    ? '#E2001A'
    : (appState.pdfSettings.accentColor === 'blue' ? '#004B87' : '#111111');

  let headerHtml = '';
  if (appState.pdfSettings.includeHeaderDate) {
    headerHtml = `
      <div class="pdf-editorial-header" style="border-bottom:2px solid #111111; padding-bottom:14px; margin-bottom:24px; display:flex; justify-content:space-between; align-items:flex-end;">
        <div>
          <div class="pdf-brand-mark" style="font-size:11px; font-weight:900; letter-spacing:0.1em; color:${accentHex};">✚ SWISS EDITORIAL ARCHITECTURE</div>
          <div style="font-size:13px; font-weight:800; text-transform:uppercase; margin-top:3px; color:#111111;">${title}</div>
        </div>
        <div class="pdf-date-mark" style="font-family:'JetBrains Mono', monospace; font-size:10px; color:#555555;">${dateStr}</div>
      </div>
    `;
  }

  const footerHtml = `
    <div class="pdf-editorial-footer" style="margin-top:32px; padding-top:12px; border-top:1px solid #CCCCCC; display:flex; justify-content:space-between; font-family:'JetBrains Mono', monospace; font-size:9px; color:#666666;">
      <span>■ ZÜRICH MODULAR GRID SYSTEM</span>
      <span>SWISS MD • WEB EDITION</span>
    </div>
  `;

  return {
    accentHex,
    html: `
      <div class="pdf-render-root" style="
        font-family:'Inter', Helvetica, Arial, sans-serif;
        color:#111111;
        background:#FFFFFF;
        padding:4px 0;
        --doc-accent:${accentHex};
        --swiss-red:${accentHex};
        --text-main:#111111;
        --text-muted:#555555;
        --bg-surface:#FFFFFF;
        --bg-subtle:#F4F4F6;
        --border-strong:#111111;
        --border-light:#D5D7DF;
        --border-subtle:#E6E8EE;
        --code-bg:#F0F2F5;
        --code-border:#D5D7DF;
      ">
        ${headerHtml}
        <div class="swiss-editorial-sheet" style="border:none; padding:0; box-shadow:none; background:#FFFFFF; color:#111111;">
          ${contentHtml}
        </div>
        ${footerHtml}
      </div>
    `
  };
}

function buildPdfHtmlContainer() {
  const { html } = buildPdfMarkup();
  dom.pdfExportContainer.innerHTML = html;
}

function setExportBusy(isBusy) {
  [dom.btnDownloadPdf, dom.headerDownloadBtn, dom.btnShareNative].forEach((btn) => {
    if (!btn) return;
    btn.disabled = isBusy;
    btn.style.opacity = isBusy ? '0.6' : '';
    btn.style.cursor = isBusy ? 'wait' : '';
  });
}

async function generatePdfBlob() {
  if (appState.isGeneratingPdf) return null;
  if (!dom.markdownInput.value.trim()) {
    showToast('El editor está vacío. Escribe algo antes de exportar.');
    return null;
  }

  appState.isGeneratingPdf = true;
  setExportBusy(true);

  const { html } = buildPdfMarkup();
  const isLandscape = appState.pdfSettings.orientation === 'landscape';
  const targetWidthPx = isLandscape ? 1000 : 700;

  dom.pdfExportContainer.style.width = `${targetWidthPx + 80}px`;
  dom.pdfExportContainer.innerHTML = html;

  // Pasamos el hijo .pdf-render-root (montado en DOM con dimensiones reales y SIN left:-9999px)
  const renderTarget = dom.pdfExportContainer.firstElementChild;
  renderTarget.style.width = `${targetWidthPx}px`;

  const filename = `${sanitizeFilename(dom.docTitleInput.value, 'Documento')}.pdf`;

  const opt = {
    margin: [14, 14, 14, 14],
    filename: filename,
    width: targetWidthPx,
    windowWidth: targetWidthPx,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#FFFFFF',
      windowWidth: targetWidthPx,
      scrollX: 0,
      scrollY: 0
    },
    jsPDF: {
      unit: 'mm',
      format: appState.pdfSettings.pageSize,
      orientation: appState.pdfSettings.orientation
    },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
  };

  showToast('Generando PDF en alta resolución...');

  try {
    const pdfWorker = html2pdf().set(opt).from(renderTarget);
    const pdfBlob = await pdfWorker.output('blob');
    appState.pdfBlob = pdfBlob;
    return { blob: pdfBlob, filename };
  } catch (err) {
    console.error('Error generando PDF:', err);
    showToast('Error generando el documento PDF');
    throw err;
  } finally {
    appState.isGeneratingPdf = false;
    setExportBusy(false);
  }
}

// ==========================================================================
// 9. EXPORTACIÓN Y COMPARTICIÓN WEB
// ==========================================================================
async function handleNativeShare() {
  try {
    const result = await generatePdfBlob();
    if (!result) return;
    const { blob, filename } = result;
    const file = new File([blob], filename, { type: 'application/pdf' });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: filename,
        text: 'Documento PDF exportado desde Swiss MD'
      });
      showToast('Compartido con éxito');
    } else {
      downloadBlob(blob, filename);
      showToast('Descargado: compartir nativo no disponible en este navegador');
    }
  } catch (err) {
    if (err.name !== 'AbortError') {
      console.error(err);
      showToast('No se pudo completar el envío');
    }
  }
}

async function handleDownloadPdf() {
  try {
    const result = await generatePdfBlob();
    if (!result) return;
    const { blob, filename } = result;
    downloadBlob(blob, filename);
    showToast(`PDF descargado: ${filename}`);
  } catch (err) {
    console.error(err);
  }
}

function handleDownloadMarkdown() {
  const filename = `${sanitizeFilename(dom.docTitleInput.value, 'Documento')}.md`;
  const blob = new Blob([dom.markdownInput.value], { type: 'text/markdown;charset=utf-8' });
  downloadBlob(blob, filename);
  showToast(`Markdown guardado: ${filename}`);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}

function handleNativePrint() {
  buildPdfHtmlContainer();
  showToast('Abriendo diálogo de impresión...');
  setTimeout(() => {
    window.print();
  }, 200);
}

function prepareExportSummary() {
  const filename = `${dom.docTitleInput.value.trim() || 'Documento'}.pdf`;
  dom.summaryFileName.textContent = filename;
  const orientLabel = appState.pdfSettings.orientation === 'portrait' ? 'VERTICAL (PORTRAIT)' : 'HORIZONTAL (LANDSCAPE)';
  dom.summaryFormat.textContent = `${appState.pdfSettings.pageSize.toUpperCase()} • ${orientLabel}`;

  if (dom.summaryAccent) {
    const accentLabels = {
      red: 'ROJO SUIZO (#E2001A)',
      black: 'MONOCROMÁTICO (#000000)',
      blue: 'AZUL ZÜRICH (#004B87)'
    };
    dom.summaryAccent.textContent = accentLabels[appState.pdfSettings.accentColor] || accentLabels.red;
  }
}

// ==========================================================================
// 10. IMPORTAR Y LIMPIAR ARCHIVOS
// ==========================================================================
function loadMarkdownFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    dom.markdownInput.value = event.target.result;
    const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
    dom.docTitleInput.value = cleanName || 'Documento';
    updateStats();
    renderPreview();
    prepareExportSummary();
    showToast(`Archivo importado: ${file.name}`);
  };
  reader.readAsText(file);
}

function setupFileImport() {
  dom.importFileBtn.addEventListener('click', () => {
    dom.fileUploadInput.click();
  });

  dom.fileUploadInput.addEventListener('change', (e) => {
    loadMarkdownFile(e.target.files[0]);
    e.target.value = '';
  });

  if (dom.dropZone) {
    ['dragenter', 'dragover'].forEach(evt => {
      dom.dropZone.addEventListener(evt, (e) => {
        e.preventDefault();
        dom.dropZone.classList.add('drag-over');
      });
    });
    ['dragleave', 'drop'].forEach(evt => {
      dom.dropZone.addEventListener(evt, (e) => {
        e.preventDefault();
        dom.dropZone.classList.remove('drag-over');
      });
    });
    dom.dropZone.addEventListener('drop', (e) => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) loadMarkdownFile(file);
    });
  }
}

function clearEditor() {
  if (confirm('¿Deseas vaciar el editor? Se borrará el texto actual.')) {
    dom.markdownInput.value = '';
    updateStats();
    renderPreview();
    showToast('Editor limpiado');
  }
}

function loadSample() {
  dom.markdownInput.value = SWISS_SAMPLE_MARKDOWN;
  dom.docTitleInput.value = "Manifiesto_Tipografico_Suizo";
  updateStats();
  renderPreview();
  showToast('Ejemplo suizo cargado');
}

// ==========================================================================
// 11. PERSISTENCIA Y TEMA
// ==========================================================================
function saveData() {
  localStorage.setItem('swiss_md_content', dom.markdownInput.value);
  localStorage.setItem('swiss_md_title', dom.docTitleInput.value);
}

function loadSavedData() {
  const savedContent = localStorage.getItem('swiss_md_content');
  const savedTitle = localStorage.getItem('swiss_md_title');
  const savedTheme = localStorage.getItem('swiss_md_theme') || 'light';

  if (savedContent !== null) {
    dom.markdownInput.value = savedContent;
  } else {
    dom.markdownInput.value = SWISS_SAMPLE_MARKDOWN;
  }

  if (savedTitle !== null) {
    dom.docTitleInput.value = savedTitle;
  }

  const savedSettings = localStorage.getItem('swiss_md_settings');
  if (savedSettings) {
    try {
      Object.assign(appState.pdfSettings, JSON.parse(savedSettings));
    } catch (_) {}
  }

  setTheme(savedTheme);
}

function toggleTheme() {
  const current = document.body.getAttribute('data-theme') || 'light';
  const next = current === 'light' ? 'dark' : 'light';
  setTheme(next);
}

function applyAccentColor() {
  const accent = appState.pdfSettings.accentColor;
  const isDark = document.body.getAttribute('data-theme') === 'dark';

  const uiAccentMap = {
    red: isDark ? '#FF2B41' : '#E2001A',
    black: isDark ? '#F4F4F8' : '#111111',
    blue: isDark ? '#4DA3FF' : '#004B87'
  };
  const paperAccentMap = {
    red: '#E2001A',
    black: '#111111',
    blue: '#004B87'
  };

  document.documentElement.style.setProperty('--doc-accent', uiAccentMap[accent] || uiAccentMap.red);
  if (dom.pdfExportContainer) {
    dom.pdfExportContainer.style.setProperty('--doc-accent', paperAccentMap[accent] || paperAccentMap.red);
  }
  if (dom.miniPreviewRender) {
    dom.miniPreviewRender.style.setProperty('--doc-accent', paperAccentMap[accent] || paperAccentMap.red);
  }
}

function setTheme(theme) {
  document.body.setAttribute('data-theme', theme);
  localStorage.setItem('swiss_md_theme', theme);
  dom.themeIcon.textContent = theme === 'dark' ? '☼' : '◐';
  applyAccentColor();
}

// ==========================================================================
// 12. NOTIFICACIÓN TOAST
// ==========================================================================
let toastTimer = null;
function showToast(message) {
  dom.toastMessage.textContent = message;
  dom.swissToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    dom.swissToast.classList.remove('show');
  }, 2200);
}

// ==========================================================================
// 13. CONFIGURACIÓN MODAL
// ==========================================================================
function openOptionsModal() {
  dom.selectPageSize.value = appState.pdfSettings.pageSize;
  dom.selectOrientation.value = appState.pdfSettings.orientation;
  dom.selectColorAccent.value = appState.pdfSettings.accentColor;
  dom.checkHeaderDate.checked = appState.pdfSettings.includeHeaderDate;

  dom.optionsModal.classList.add('open');
  dom.optionsModal.setAttribute('aria-hidden', 'false');
}

function closeOptionsModal() {
  if (dom.optionsModal.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  if (dom.optionsBtn) {
    dom.optionsBtn.focus();
  }
  dom.optionsModal.classList.remove('open');
  dom.optionsModal.setAttribute('aria-hidden', 'true');
}

function applyOptions() {
  appState.pdfSettings.pageSize = dom.selectPageSize.value;
  appState.pdfSettings.orientation = dom.selectOrientation.value;
  appState.pdfSettings.accentColor = dom.selectColorAccent.value;
  appState.pdfSettings.includeHeaderDate = dom.checkHeaderDate.checked;

  localStorage.setItem('swiss_md_settings', JSON.stringify(appState.pdfSettings));
  applyAccentColor();
  closeOptionsModal();
  prepareExportSummary();
  showToast('Parámetros guardados');
}

// ==========================================================================
// 14. REGISTRO DE EVENTOS
// ==========================================================================
function setupEventListeners() {
  // Tabs
  dom.tabEdit.addEventListener('click', () => switchTab('edit'));
  dom.tabPreview.addEventListener('click', () => switchTab('preview'));
  dom.tabExport.addEventListener('click', () => switchTab('export'));

  // Editor Inputs (actualización en vivo para vista dividida en escritorio)
  dom.markdownInput.addEventListener('input', () => {
    updateStats();
    renderPreview();
  });
  dom.docTitleInput.addEventListener('input', () => {
    saveData();
    prepareExportSummary();
  });

  // Atajos de teclado en el editor
  dom.markdownInput.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      insertFormatting('  ');
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      insertFormatting('**', '**');
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      insertFormatting('*', '*');
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      handleDownloadPdf();
    } else if (e.key === 'Escape' && dom.optionsModal.classList.contains('open')) {
      closeOptionsModal();
    }
  });

  // Botón flotante inferior (Móvil)
  dom.dockGenerateBtn.addEventListener('click', () => {
    if (appState.currentTab === 'edit') {
      switchTab('preview');
    } else if (appState.currentTab === 'preview') {
      switchTab('export');
    } else if (appState.currentTab === 'export') {
      handleDownloadPdf();
    }
  });

  // Barra de Formato
  document.querySelectorAll('.format-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.insert) {
        insertFormatting(btn.dataset.insert);
      } else if (btn.dataset.wrap) {
        insertFormatting(btn.dataset.wrap, btn.dataset.wrap);
      } else if (btn.dataset.snippet) {
        insertSnippet(btn.dataset.snippet);
      }
    });
  });

  // Botones de acción
  dom.sampleBtn.addEventListener('click', loadSample);
  dom.clearBtn.addEventListener('click', clearEditor);
  if (dom.downloadMdBtn) dom.downloadMdBtn.addEventListener('click', handleDownloadMarkdown);
  if (dom.headerDownloadBtn) dom.headerDownloadBtn.addEventListener('click', handleDownloadPdf);
  dom.btnShareNative.addEventListener('click', handleNativeShare);
  dom.btnDownloadPdf.addEventListener('click', handleDownloadPdf);
  dom.btnPrintPdf.addEventListener('click', handleNativePrint);

  // Importar archivos
  setupFileImport();

  // Tema y Modal
  dom.themeToggleBtn.addEventListener('click', toggleTheme);
  dom.optionsBtn.addEventListener('click', openOptionsModal);
  dom.closeModalBtn.addEventListener('click', closeOptionsModal);
  dom.optionsModal.querySelector('.modal-backdrop').addEventListener('click', closeOptionsModal);
  dom.applySettingsBtn.addEventListener('click', applyOptions);

  // Indicadores de progreso de scroll y botones "Volver arriba"
  setupScrollIndicators();
}

function updateScrollIndicator(scroller, barEl, topBtn) {
  if (!scroller) return;
  const maxScroll = scroller.scrollHeight - scroller.clientHeight;
  const pct = maxScroll > 4 ? Math.min(100, Math.max(0, (scroller.scrollTop / maxScroll) * 100)) : 0;
  if (barEl) barEl.style.width = `${pct}%`;
  if (topBtn) topBtn.classList.toggle('visible', scroller.scrollTop > 120);
}

function setupScrollIndicators() {
  let isSyncingFromEditor = false;
  let syncTimeout = null;

  if (dom.markdownInput) {
    dom.markdownInput.addEventListener('scroll', () => {
      updateScrollIndicator(dom.markdownInput, dom.editScrollBar, dom.editTopBtn);
      // Sincronización proporcional suave Editor -> Vista Previa en escritorio
      if (window.innerWidth >= 1024 && dom.previewScrollContainer) {
        const editMax = dom.markdownInput.scrollHeight - dom.markdownInput.clientHeight;
        const prevMax = dom.previewScrollContainer.scrollHeight - dom.previewScrollContainer.clientHeight;
        if (editMax > 10 && prevMax > 10) {
          isSyncingFromEditor = true;
          dom.previewScrollContainer.scrollTop = (dom.markdownInput.scrollTop / editMax) * prevMax;
          updateScrollIndicator(dom.previewScrollContainer, dom.previewScrollBar, dom.previewTopBtn);
          clearTimeout(syncTimeout);
          syncTimeout = setTimeout(() => { isSyncingFromEditor = false; }, 60);
        }
      }
    });
  }

  if (dom.previewScrollContainer) {
    dom.previewScrollContainer.addEventListener('scroll', () => {
      if (isSyncingFromEditor) return;
      updateScrollIndicator(dom.previewScrollContainer, dom.previewScrollBar, dom.previewTopBtn);
    });
  }

  if (dom.panelExport) {
    dom.panelExport.addEventListener('scroll', () => {
      updateScrollIndicator(dom.panelExport, dom.exportScrollBar, null);
    });
  }

  if (dom.editTopBtn && dom.markdownInput) {
    dom.editTopBtn.addEventListener('click', () => {
      dom.markdownInput.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (dom.previewTopBtn && dom.previewScrollContainer) {
    dom.previewTopBtn.addEventListener('click', () => {
      dom.previewScrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

// ==========================================================================
// 15. REGISTRO PWA / SERVICE WORKER
// ==========================================================================
function setupServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('service-worker.js').catch(() => {
        // Ejecución silenciosa sin bloquear la app
      });
    });
  }
}

// Iniciar aplicación
document.addEventListener('DOMContentLoaded', initApp);
