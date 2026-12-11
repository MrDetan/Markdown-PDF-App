/**
 * SWISS MD • MARKDOWN TO PDF MOBILE APP
 * Estilo Tipográfico Internacional Suizo
 * Optimizado para Redmi Note 13 Pro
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

## 03.0 ESPECIFICACIONES TÉCNICAS (REDMI 13 PRO)

| Parámetro | Valor Técnico | Observación |
| :--- | :--- | :--- |
| **Pantalla** | 6.67" AMOLED 1.5K | 120Hz CrystalRes |
| **Densidad** | 446 ppi | Definición óptima de glifos |
| **Ratio** | 20:9 Vertical | Lectura editorial móvil |
| **Colorimetría** | DCI-P3 100% | Fidelidad en Rojo Suizo SBB |

---

## 04.0 CÓDIGO DE IMPLEMENTACIÓN

Para registrar la función de compartición nativa en Android con la Web Share API:

\`\`\`javascript
async function compartirDocumento(pdfBlob, nombreArchivo) {
  const archivo = new File([pdfBlob], nombreArchivo, { type: 'application/pdf' });
  if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
    await navigator.share({
      files: [archivo],
      title: 'Documento PDF Suizo',
      text: 'Generado desde Redmi 13 Pro'
    });
  }
}
\`\`\`

---

## 05.0 LISTA DE VERIFICACIÓN

- [x] Grilla de alineación modular de 8px
- [x] Jerarquía de fuentes activa
- [x] Soporte nativo para WhatsApp y Google Drive
- [x] Guardado local en almacenamiento interno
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
  docTitleInput: document.getElementById('docTitleInput'),
  statWords: document.getElementById('statWords'),
  statChars: document.getElementById('statChars'),
  sampleBtn: document.getElementById('sampleBtn'),
  importFileBtn: document.getElementById('importFileBtn'),
  fileUploadInput: document.getElementById('fileUploadInput'),
  clearBtn: document.getElementById('clearBtn'),
  
  // Preview & Export
  previewContent: document.getElementById('previewContent'),
  previewTimestamp: document.getElementById('previewTimestamp'),
  miniPreviewRender: document.getElementById('miniPreviewRender'),
  summaryFileName: document.getElementById('summaryFileName'),
  summaryFormat: document.getElementById('summaryFormat'),
  pdfExportContainer: document.getElementById('pdfExportContainer'),
  
  // Action Buttons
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
    dockTitle.textContent = 'COMPARTIR EN ANDROID';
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
function buildPdfHtmlContainer() {
  const title = dom.docTitleInput.value.trim() || 'Documento_Suizo';
  const now = new Date();
  const dateStr = now.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
  const contentHtml = parseMarkdown(dom.markdownInput.value);

  const accentHex = appState.pdfSettings.accentColor === 'red' ? '#E2001A' : (appState.pdfSettings.accentColor === 'blue' ? '#004B87' : '#000000');

  let headerHtml = '';
  if (appState.pdfSettings.includeHeaderDate) {
    headerHtml = `
      <div class="pdf-editorial-header">
        <div>
          <div class="pdf-brand-mark" style="color:${accentHex};">✚ SWISS EDITORIAL ARCHITECTURE</div>
          <div style="font-size:12px; font-weight:800; text-transform:uppercase; margin-top:2px;">${title}</div>
        </div>
        <div class="pdf-date-mark">${dateStr}</div>
      </div>
    `;
  }

  const footerHtml = `
    <div class="pdf-editorial-footer">
      <span>■ ZÜRICH MODULAR GRID SYSTEM</span>
      <span>REDMI 13 PRO EDITION</span>
    </div>
  `;

  dom.pdfExportContainer.innerHTML = `
    <div style="font-family:'Inter', Helvetica, Arial, sans-serif; color:#111111;">
      ${headerHtml}
      <div class="swiss-editorial-sheet" style="border:none; padding:0; box-shadow:none;">
        ${contentHtml}
      </div>
      ${footerHtml}
    </div>
  `;
}

async function generatePdfBlob() {
  buildPdfHtmlContainer();
  const filename = `${dom.docTitleInput.value.trim() || 'Documento'}.pdf`;

  const opt = {
    margin: [15, 15, 15, 15],
    filename: filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, logging: false },
    jsPDF: { unit: 'mm', format: appState.pdfSettings.pageSize, orientation: appState.pdfSettings.orientation }
  };

  showToast('Generando PDF en alta resolución...');
  
  try {
    const pdfWorker = html2pdf().set(opt).from(dom.pdfExportContainer);
    const pdfBlob = await pdfWorker.output('blob');
    appState.pdfBlob = pdfBlob;
    return { blob: pdfBlob, filename };
  } catch (err) {
    console.error('Error generando PDF:', err);
    showToast('Error generando el documento PDF');
    throw err;
  }
}

// ==========================================================================
// 9. ACCIONES NATIVAS DE ANDROID: COMPARTIR Y GUARDAR
// ==========================================================================
async function handleNativeShare() {
  try {
    const { blob, filename } = await generatePdfBlob();
    const file = new File([blob], filename, { type: 'application/pdf' });

    // Comprobar soporte nativo para compartir archivos en Android
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: filename,
        text: 'Documento PDF exportado desde Swiss MD (Redmi 13 Pro)'
      });
      showToast('Compartido con éxito');
    } else {
      // Fallback si el navegador no permite compartir archivos directamente
      downloadBlob(blob, filename);
      showToast('Descargado: menú de compartir no compatible en este navegador');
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
    const { blob, filename } = await generatePdfBlob();
    downloadBlob(blob, filename);
    showToast(`Guardado en Descargas: ${filename}`);
  } catch (err) {
    console.error(err);
  }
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
  showToast('Abriendo gestor de impresión de Android...');
  setTimeout(() => {
    window.print();
  }, 300);
}

function prepareExportSummary() {
  const filename = `${dom.docTitleInput.value.trim() || 'Documento'}.pdf`;
  dom.summaryFileName.textContent = filename;
  dom.summaryFormat.textContent = `${appState.pdfSettings.pageSize.toUpperCase()} • ${appState.pdfSettings.orientation.toUpperCase()}`;
}

// ==========================================================================
// 10. IMPORTAR Y LIMPIAR ARCHIVOS
// ==========================================================================
function setupFileImport() {
  dom.importFileBtn.addEventListener('click', () => {
    dom.fileUploadInput.click();
  });

  dom.fileUploadInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      dom.markdownInput.value = event.target.result;
      const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
      dom.docTitleInput.value = cleanName;
      updateStats();
      renderPreview();
      showToast(`Archivo importado: ${file.name}`);
    };
    reader.readAsText(file);
    e.target.value = '';
  });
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

  setTheme(savedTheme);
}

function toggleTheme() {
  const current = document.body.getAttribute('data-theme') || 'light';
  const next = current === 'light' ? 'dark' : 'light';
  setTheme(next);
}

function setTheme(theme) {
  document.body.setAttribute('data-theme', theme);
  localStorage.setItem('swiss_md_theme', theme);
  dom.themeIcon.textContent = theme === 'dark' ? '☼' : '◐';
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
  dom.optionsModal.classList.remove('open');
  dom.optionsModal.setAttribute('aria-hidden', 'true');
}

function applyOptions() {
  appState.pdfSettings.pageSize = dom.selectPageSize.value;
  appState.pdfSettings.orientation = dom.selectOrientation.value;
  appState.pdfSettings.accentColor = dom.selectColorAccent.value;
  appState.pdfSettings.includeHeaderDate = dom.checkHeaderDate.checked;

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

  // Editor Inputs
  dom.markdownInput.addEventListener('input', () => {
    updateStats();
  });
  dom.docTitleInput.addEventListener('input', () => {
    saveData();
    prepareExportSummary();
  });

  // Botón flotante inferior (Thumb dock)
  dom.dockGenerateBtn.addEventListener('click', () => {
    if (appState.currentTab === 'edit') {
      switchTab('preview');
    } else if (appState.currentTab === 'preview') {
      switchTab('export');
    } else if (appState.currentTab === 'export') {
      handleNativeShare();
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
