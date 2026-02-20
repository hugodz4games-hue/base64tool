/* =============================================
   BASE64 TOOL — script.js
   100% client-side. No external dependencies.
   Includes: i18n (fr/en auto-detect), theme, encode, decode, history
   ============================================= */

'use strict';

// ── Translations ───────────────────────────────
const TRANSLATIONS = {
  en: {
    hero_title        : 'Encode &amp; Decode',
    hero_sub          : '100% client-side. Your data never leaves your browser.',
    tab_encode        : 'ENCODING',
    tab_decode        : 'DECODING',
    label_input       : 'Input',
    label_result      : 'Result',
    label_b64_input   : 'Base64 Input',
    src_text          : 'Text',
    src_file          : 'File',
    enc_placeholder   : 'Paste your text here…',
    enc_result_ph     : 'Base64 result will appear here…',
    dec_placeholder   : 'Paste your Base64 string here… (Data URL or raw Base64)',
    file_drop         : 'Drop a file or <u>browse</u>',
    file_ready        : 'Binary file ready to download',
    btn_copy          : 'Copy',
    btn_dl_txt        : 'Download .txt',
    btn_download      : 'Download',
    btn_clear         : 'Clear',
    history_title     : 'Recent conversions',
    history_clear     : 'Clear history',
    info_h1           : 'What is Base64?',
    info_p1           : 'Base64 is a binary-to-text encoding scheme that represents binary data using a set of 64 printable ASCII characters. It is widely used to encode binary data — such as images, audio, or documents — when that data needs to be stored and transferred over media that are designed to handle text.',
    info_p2           : 'Common use cases include embedding images in HTML or CSS, encoding email attachments via MIME, transmitting data in JSON APIs, and storing binary content in databases or configuration files.',
    info_h2           : 'How does this tool work?',
    info_p3           : 'All encoding and decoding happens entirely inside your browser using JavaScript\'s built-in btoa() and atob() functions along with the FileReader API. No data is ever uploaded to a server, ensuring full privacy and enabling the tool to work completely offline.',
    footer            : '© 2026 Base64 Tool — 100% client-side, open source.',
    toast_copied      : 'Copied!',
    err_invalid_b64   : '✕ Invalid Base64 string. Please check your input.',
    err_invalid_data  : '✕ Invalid Base64 data.',
    err_encode        : 'Encoding error: ',
    err_read_file     : 'Error reading file.',
    file_info         : 'file ready — click Download.',
    history_file      : 'File: ',
    history_image     : 'Image: ',
  },
  fr: {
    hero_title        : 'Encoder &amp; Décoder',
    hero_sub          : '100% côté client. Vos données ne quittent jamais votre navigateur.',
    tab_encode        : 'ENCODAGE',
    tab_decode        : 'DÉCODAGE',
    label_input       : 'Entrée',
    label_result      : 'Résultat',
    label_b64_input   : 'Entrée Base64',
    src_text          : 'Texte',
    src_file          : 'Fichier',
    enc_placeholder   : 'Collez votre texte ici…',
    enc_result_ph     : 'Le résultat Base64 apparaîtra ici…',
    dec_placeholder   : 'Collez votre chaîne Base64 ici… (Data URL ou Base64 brut)',
    file_drop         : 'Déposez un fichier ou <u>parcourez</u>',
    file_ready        : 'Fichier binaire prêt à télécharger',
    btn_copy          : 'Copier',
    btn_dl_txt        : 'Télécharger .txt',
    btn_download      : 'Télécharger',
    btn_clear         : 'Effacer',
    history_title     : 'Conversions récentes',
    history_clear     : 'Effacer l\'historique',
    info_h1           : 'Qu\'est-ce que le Base64 ?',
    info_p1           : 'Le Base64 est un schéma d\'encodage binaire-vers-texte qui représente des données binaires à l\'aide d\'un ensemble de 64 caractères ASCII imprimables. Il est largement utilisé pour encoder des données binaires — comme des images, de l\'audio ou des documents — lorsque ces données doivent être stockées et transmises via des médias conçus pour le texte.',
    info_p2           : 'Les cas d\'usage courants incluent l\'intégration d\'images en HTML ou CSS, l\'encodage de pièces jointes via MIME, la transmission de données dans des API JSON, et le stockage de contenu binaire dans des bases de données ou des fichiers de configuration.',
    info_h2           : 'Comment fonctionne cet outil ?',
    info_p3           : 'Tout l\'encodage et le décodage s\'effectue entièrement dans votre navigateur grâce aux fonctions natives JavaScript btoa() et atob(), ainsi qu\'à l\'API FileReader. Aucune donnée n\'est envoyée à un serveur, garantissant une confidentialité totale et permettant à l\'outil de fonctionner hors-ligne.',
    footer            : '© 2025 Base64 Tool — 100% côté client, open source.',
    toast_copied      : 'Copié !',
    err_invalid_b64   : '✕ Chaîne Base64 invalide. Vérifiez votre saisie.',
    err_invalid_data  : '✕ Données Base64 invalides.',
    err_encode        : 'Erreur d\'encodage : ',
    err_read_file     : 'Erreur lors de la lecture du fichier.',
    file_info         : 'fichier prêt — cliquez sur Télécharger.',
    history_file      : 'Fichier : ',
    history_image     : 'Image : ',
  }
};

// ── i18n State & Init ──────────────────────────
let currentLang = 'en';

function detectLang() {
  // 1. Saved preference
  const saved = localStorage.getItem('b64-lang');
  if (saved) return saved;
  // 2. Browser language
  const bl = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
  return bl.startsWith('fr') ? 'fr' : 'en';
}

function t(key) {
  return TRANSLATIONS[currentLang][key] || TRANSLATIONS['en'][key] || key;
}

function applyTranslations() {
  // text content
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.innerHTML = t(el.getAttribute('data-i18n'));
  });
  // placeholders
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    el.placeholder = t(el.getAttribute('data-i18n-ph'));
  });
  // html lang attribute
  document.documentElement.lang = currentLang;
  // language button label: show the OTHER language (what you'll switch to)
  const otherLang = currentLang === 'fr' ? 'EN' : 'FR';
  document.getElementById('langLabel').textContent = otherLang;
  // highlight button when manually overriding auto-detect
  const saved = localStorage.getItem('b64-lang');
  document.getElementById('langToggle').classList.toggle('lang-active', !!saved);
}

function toggleLang() {
  currentLang = currentLang === 'fr' ? 'en' : 'fr';
  localStorage.setItem('b64-lang', currentLang);
  applyTranslations();
  // Re-apply dynamic placeholder states
  encodeText();
}

// ── Theme ──────────────────────────────────────
(function initTheme() {
  const saved  = localStorage.getItem('b64-theme');
  const prefer = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  applyTheme(saved || prefer);
})();

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.getElementById('themeIcon').textContent = theme === 'dark' ? '☾' : '☀';
}

document.getElementById('themeToggle').addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next    = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem('b64-theme', next);
  applyTheme(next);
});

// ── App State ──────────────────────────────────
let currentMode      = 'encode';
let currentEncSource = 'text';
let decodedBlob      = null;
let decodedMime      = 'application/octet-stream';
let decodedExt       = 'bin';
let debounceTimer    = null;
let isRestoring      = false;

// ── Mode switching ─────────────────────────────
function switchMode(mode) {
  currentMode = mode;
  document.getElementById('panel-encode').classList.toggle('hidden', mode !== 'encode');
  document.getElementById('panel-decode').classList.toggle('hidden', mode !== 'decode');
  document.getElementById('tab-encode').classList.toggle('active', mode === 'encode');
  document.getElementById('tab-decode').classList.toggle('active', mode === 'decode');
  document.getElementById('tab-encode').setAttribute('aria-selected', mode === 'encode');
  document.getElementById('tab-decode').setAttribute('aria-selected', mode === 'decode');
}

// ── Encoding source switch ─────────────────────
function switchEncSource(src) {
  currentEncSource = src;
  document.getElementById('enc-text-area').classList.toggle('hidden', src !== 'text');
  document.getElementById('enc-file-area').classList.toggle('hidden', src !== 'file');
  document.getElementById('enc-text-btn').classList.toggle('active', src === 'text');
  document.getElementById('enc-file-btn').classList.toggle('active', src === 'file');
  if (src === 'text') encodeText();
  else setEncOutput('');
}

// ── ENCODING: Text ─────────────────────────────
function encodeText() {
  const input  = document.getElementById('encodeInput').value;
  const status = document.getElementById('encStatus');
  if (!input) { setEncOutput(''); status.textContent = ''; return; }
  try {
    const encoded = btoa(unescape(encodeURIComponent(input)));
    setEncOutput(encoded);
    status.textContent = '';
    saveHistory('encode', input.slice(0, 60), encoded.slice(0, 60));
  } catch (e) {
    status.textContent = t('err_encode') + e.message;
    status.className   = 'status-msg error';
  }
}

// ── ENCODING: File ─────────────────────────────
function encodeFile(input) {
  const file = input.files[0];
  if (!file) return;
  document.getElementById('encFileName').textContent = file.name;
  const reader = new FileReader();
  reader.onload = (e) => {
    setEncOutput(e.target.result);
    saveHistory('encode', t('history_file') + file.name, e.target.result.slice(0, 60));
  };
  reader.onerror = () => {
    document.getElementById('encStatus').textContent = t('err_read_file');
    document.getElementById('encStatus').className   = 'status-msg error';
  };
  reader.readAsDataURL(file);
}

function setEncOutput(value) {
  document.getElementById('encodeOutput').value = value;
  document.getElementById('encLengthBadge').textContent = value
    ? value.length.toLocaleString(currentLang) + (currentLang === 'fr' ? ' car.' : ' chars')
    : '';
}

// ── Drag & Drop ────────────────────────────────
const encFileDrop = document.getElementById('encFileDrop');
encFileDrop.addEventListener('dragover', (e) => { e.preventDefault(); encFileDrop.classList.add('drag-over'); });
encFileDrop.addEventListener('dragleave', ()  => encFileDrop.classList.remove('drag-over'));
encFileDrop.addEventListener('drop', (e) => {
  e.preventDefault();
  encFileDrop.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (!file) return;
  document.getElementById('encFileName').textContent = file.name;
  const reader = new FileReader();
  reader.onload = (ev) => {
    setEncOutput(ev.target.result);
    saveHistory('encode', t('history_file') + file.name, ev.target.result.slice(0, 60));
  };
  reader.readAsDataURL(file);
});

// ── DECODING ───────────────────────────────────
function debouncePreview() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(decodeInput, 250);
}

function decodeInput() {
  const raw    = document.getElementById('decodeInput').value.trim();
  const status = document.getElementById('decStatus');

  decodedBlob = null;
  hideAll(['decTextResult', 'decImageResult', 'decFileResult']);
  document.getElementById('decCopyBtn').style.display = 'none';
  status.textContent = '';
  status.className   = 'status-msg error';

  if (!raw) return;

  const dataUrlMatch = raw.match(/^data:([^;]+);base64,(.+)$/);

  if (dataUrlMatch) {
    handleDecodedDataUrl(dataUrlMatch[1], dataUrlMatch[2], raw);
  } else {
    try {
      const bytes   = atob(raw);
      const decoded = decodeURIComponent(escape(bytes));
      show('decTextResult');
      document.getElementById('decodeOutput').value = decoded;
      document.getElementById('decCopyBtn').style.display = '';
      saveHistory('decode', raw.slice(0, 60), decoded.slice(0, 60));
    } catch {
      status.textContent = t('err_invalid_b64');
    }
  }
}

function handleDecodedDataUrl(mime, b64, fullDataUrl) {
  const status = document.getElementById('decStatus');
  try { atob(b64); } catch {
    status.textContent = t('err_invalid_data');
    return;
  }

  if (mime.startsWith('image/')) {
    show('decImageResult');
    document.getElementById('decodeImage').src = fullDataUrl;
    decodedMime = mime;
    decodedExt  = mime.split('/')[1] || 'png';
    decodedBlob = dataUrlToBlob(fullDataUrl, mime);
    saveHistory('decode', t('history_image') + mime, '');
  } else {
    decodedMime = mime;
    decodedExt  = mime.split('/')[1] || 'bin';
    decodedBlob = dataUrlToBlob(fullDataUrl, mime);
    show('decFileResult');
    document.getElementById('decFileInfo').textContent = mime + ' ' + t('file_info');
    saveHistory('decode', t('history_file') + mime, '');
  }
}

function dataUrlToBlob(dataUrl, mime) {
  const base64 = dataUrl.split(',')[1];
  const binary  = atob(base64);
  const bytes   = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

// ── Download ───────────────────────────────────
function downloadDecoded() {
  if (decodedBlob) { triggerDownload(decodedBlob, 'decoded.' + decodedExt); return; }
  const text = document.getElementById('decodeOutput').value;
  if (text) triggerDownload(new Blob([text], { type: 'text/plain' }), 'decoded.txt');
}

function downloadTxt(outputId) {
  const text = document.getElementById(outputId).value;
  if (!text) return;
  triggerDownload(new Blob([text], { type: 'text/plain' }), 'base64-result.txt');
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a   = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ── Copy ───────────────────────────────────────
function copyResult(id) {
  const el = document.getElementById(id);
  if (!el || !el.value) return;
  navigator.clipboard.writeText(el.value)
    .then(() => showToast(t('toast_copied')))
    .catch(() => { el.select(); document.execCommand('copy'); showToast(t('toast_copied')); });
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1800);
}

// ── Clear ─────────────────────────────────────
function clearAll(mode) {
  if (mode === 'encode') {
    document.getElementById('encodeInput').value     = '';
    document.getElementById('encodeOutput').value    = '';
    document.getElementById('encStatus').textContent = '';
    document.getElementById('encLengthBadge').textContent = '';
    document.getElementById('encFileName').textContent    = '';
    document.getElementById('encFileInput').value         = '';
  } else {
    document.getElementById('decodeInput').value     = '';
    document.getElementById('decodeOutput').value    = '';
    document.getElementById('decStatus').textContent = '';
    document.getElementById('decodeImage').src       = '';
    decodedBlob = null;
    hideAll(['decTextResult', 'decImageResult', 'decFileResult']);
    document.getElementById('decCopyBtn').style.display = 'none';
  }
}

// ── Visibility helpers ────────────────────────
function show(id)     { document.getElementById(id).classList.remove('hidden'); }
function hide(id)     { document.getElementById(id).classList.add('hidden'); }
function hideAll(ids) { ids.forEach(hide); }

// ── History ───────────────────────────────────
const HISTORY_KEY = 'b64-history';
const MAX_HISTORY  = 5;

function saveHistory(mode, inputPreview, outputPreview) {
  if (isRestoring) return;
  let history = loadHistory();
  history.unshift({
    mode,
    inputPreview : inputPreview.replace(/\n/g, ' '),
    outputPreview: outputPreview.replace(/\n/g, ' '),
    date: new Date().toLocaleTimeString(currentLang, { hour: '2-digit', minute: '2-digit' }),
    full: {
      input : mode === 'encode' ? document.getElementById('encodeInput').value  : document.getElementById('decodeInput').value,
      output: mode === 'encode' ? document.getElementById('encodeOutput').value : ''
    }
  });
  if (history.length > MAX_HISTORY) history = history.slice(0, MAX_HISTORY);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  renderHistory(history);
}

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; }
  catch { return []; }
}

function renderHistory(history) {
  const section = document.getElementById('historySection');
  const list    = document.getElementById('historyList');
  list.innerHTML = '';

  if (!history.length) { section.classList.remove('visible'); return; }
  section.classList.add('visible');

  history.forEach(entry => {
    const li = document.createElement('li');
    li.className = 'history-item';
    li.innerHTML = `
      <span class="history-badge">${sanitize(entry.mode === 'encode'
        ? (currentLang === 'fr' ? 'ENC' : 'ENC')
        : (currentLang === 'fr' ? 'DÉC' : 'DEC'))}</span>
      <span class="history-preview">${sanitize(entry.inputPreview || '—')}</span>
      <span class="history-date">${sanitize(entry.date)}</span>
    `;
    li.addEventListener('click', () => restoreHistory(entry));
    list.appendChild(li);
  });
}

function restoreHistory(entry) {
  isRestoring = true;
  if (entry.mode === 'encode') {
    switchMode('encode');
    switchEncSource('text');
    document.getElementById('encodeInput').value = entry.full.input || '';
    encodeText();
  } else {
    switchMode('decode');
    document.getElementById('decodeInput').value = entry.full.input || '';
    decodeInput();
  }
  isRestoring = false;
}

function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
  renderHistory([]);
}

function sanitize(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── Bootstrap ─────────────────────────────────
currentLang = detectLang();
applyTranslations();
renderHistory(loadHistory());