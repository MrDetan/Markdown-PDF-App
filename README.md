# SWISS MD • Markdown to PDF App

Aplicación web progresiva (PWA) y móvil (Android vía Capacitor) para escribir Markdown y exportarlo a PDF con maquetación inspirada en el **Estilo Tipográfico Internacional (Estilo Suizo)**.

---

## Características Principales

- **Diseño Suizo (Escuela de Zúrich):** Cuadrícula modular, jerarquía tipográfica clara (*Inter / Helvetica*), acento en rojo suizo (`#E2001A`) y temas **Swiss Paper** (claro) / **Swiss Noir** (oscuro).
- **Editor Markdown:** Barra rápida táctil (encabezados, negrita, cursiva, listas, citas, código, tablas), contador de palabras/caracteres en vivo, autoguardado local e importación de archivos `.md`.
- **Exportación PDF Editorial:** Generación de PDF en el navegador (`marked` + `DOMPurify` + `html2pdf.js`) con encabezados técnicos, pie de página, tamaño A4 o Carta y orientación vertical u horizontal.
- **PWA + Android (Capacitor):**
  - Instalable como PWA offline mediante `manifest.json` y `service-worker.js`.
  - Empaquetado nativo para Android con Capacitor (`capacitor.config.json`, carpeta `android/` y binario `SwissMD-v1.0.apk`).
  - Integración con compartir nativo (`navigator.share`) e impresión del sistema.

---

## Instalación y Uso Local

### Requisitos
- [Node.js](https://nodejs.org/) (v18 o superior recomendado)

### Ejecutar en local
```bash
git clone https://github.com/MrDetan/Markdown-PDF-App.git
cd Markdown-PDF-App
npm install
npm start
```
Abre `http://localhost:3000` en tu navegador (o `http://TU_IP_LOCAL:3000` desde tu celular en la misma red Wi-Fi).

---

## Compilar para Android (Opcional)

El repositorio incluye el proyecto base de Capacitor en `android/` y una compilación lista en `SwissMD-v1.0.apk`. Si deseas sincronizar cambios y abrir Android Studio:

```bash
npm run capacitor:sync
npx cap open android
```

---

## Stack Tecnológico
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla), `marked`, `DOMPurify`, `html2pdf.js`
- **PWA:** Web App Manifest + Service Worker
- **Móvil:** Capacitor (`@capacitor/core`, `@capacitor/android`)

## Licencia
MIT
