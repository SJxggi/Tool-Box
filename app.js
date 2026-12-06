/* ToolBox Pro · lightweight app.js
   Vanilla JavaScript only. Compatible with the existing index.html and styles.css.
   All processing is local except the optional QR library already loaded by index.html.
*/
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const STORE = {
    favorites: 'tb_favorites',
    notes: 'tb_notes',
    recent: 'tb_recent',
    density: 'tb_density'
  };

  const tools = [
    { id: 'calculator', name: 'Scientific calculator', desc: 'Quick calculations with essential math functions.', category: 'calculations', icon: '＋', tone: 'blue' },
    { id: 'converter', name: 'Unit converter', desc: 'Convert length, mass, temperature and data.', category: 'calculations', icon: '⇄', tone: 'blue' },
    { id: 'json', name: 'JSON formatter', desc: 'Format, validate and minify JSON data.', category: 'text', icon: '{ }', tone: 'violet' },
    { id: 'text', name: 'Text toolkit', desc: 'Count words, change case and clean text.', category: 'text', icon: '¶', tone: 'violet' },
    { id: 'password', name: 'Password generator', desc: 'Create random passwords locally.', category: 'productivity', icon: '⌑', tone: 'green' },
    { id: 'qr', name: 'QR code generator', desc: 'Turn a link or message into a QR code.', category: 'creative', icon: '▦', tone: 'orange' },
    { id: 'colors', name: 'Color studio', desc: 'Explore colors and create matching palettes.', category: 'creative', icon: '◉', tone: 'pink' },
    { id: 'image', name: 'Image compressor', desc: 'Reduce image file size in your browser.', category: 'creative', icon: '▧', tone: 'orange' },
    { id: 'timer', name: 'Timer & stopwatch', desc: 'A simple timer and stopwatch for focus.', category: 'productivity', icon: '◷', tone: 'green' },
    { id: 'notes', name: 'Quick notes', desc: 'Save small notes on this device.', category: 'productivity', icon: '▤', tone: 'grey' }
  ];

  let currentTool = null;
  let calcExpression = '';
  let timerInterval = null;
  let stopwatchInterval = null;
  let timerSeconds = 300;
  let stopwatchSeconds = 0;
  let currentImageUrl = null;

  function getStore(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value == null ? fallback : value;
    } catch {
      return fallback;
    }
  }

  function setStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      toast('Storage is unavailable in this browser.');
      return false;
    }
  }

  const favorites = () => getStore(STORE.favorites, []);

  function toast(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toast.timeout);
    toast.timeout = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function iconMarkup(tool) {
    return `<span class="tool-icon tone-${tool.tone}">${tool.icon}</span>`;
  }

  function cardMarkup(tool) {
    const isFavorite = favorites().includes(tool.id);
    return `<button class="tool-card" data-tool="${tool.id}">
      <div class="tool-card-top">${iconMarkup(tool)}
        <span class="star-mini ${isFavorite ? 'on' : ''}">${isFavorite ? '★' : '☆'}</span>
      </div>
      <h3>${tool.name}</h3><p>${tool.desc}</p><span class="card-arrow">↗</span>
    </button>`;
  }

  function renderCards(target, list) {
    const container = $(target);
    if (!container) return;
    container.innerHTML = list.map(cardMarkup).join('');
    $$('[data-tool]', container).forEach(button => {
      button.addEventListener('click', () => openTool(button.dataset.tool));
    });
  }

  function renderCatalog(list) {
    renderCards('#catalogGrid', list);
    const count = $('#resultCount');
    const empty = $('#emptyState');
    if (count) count.textContent = `${list.length} ${list.length === 1 ? 'tool' : 'tools'}`;
    if (empty) empty.classList.toggle('hidden', list.length > 0);
  }

  function showView(view) {
    $$('.view').forEach(section => section.classList.remove('active'));
    const map = { home: '#homeView', all: '#catalogView', favorites: '#catalogView', settings: '#settingsView' };
    const target = $(map[view] || '#catalogView');
    if (target) target.classList.add('active');

    const labels = { home: 'Overview', all: 'All tools', favorites: 'Favorites', settings: 'Settings' };
    if ($('#breadcrumbCurrent')) $('#breadcrumbCurrent').textContent = labels[view] || 'All tools';
    $$('.nav-item[data-view]').forEach(item => item.classList.toggle('active', item.dataset.view === view));

    if (view === 'all' || view === 'favorites') {
      if ($('#catalogTitle')) $('#catalogTitle').textContent = view === 'favorites' ? 'Favorites' : 'All tools';
      renderCatalog(view === 'favorites' ? tools.filter(tool => favorites().includes(tool.id)) : tools);
      if ($('#catalogSearch')) $('#catalogSearch').value = '';
    }
    $('#sidebar')?.classList.remove('open');
  }

  function showOnlyTool() {
    $$('.view').forEach(section => section.classList.remove('active'));
    $('#toolView')?.classList.add('active');
    if ($('#breadcrumbCurrent')) $('#breadcrumbCurrent').textContent = 'Tool';
    $('#sidebar')?.classList.remove('open');
  }

  function openTool(id) {
    const tool = tools.find(item => item.id === id);
    if (!tool) return;
    currentTool = tool;
    showOnlyTool();
    $('#toolCategoryLabel').textContent = tool.category.toUpperCase();
    $('#toolTitle').textContent = tool.name;
    $('#toolDescription').textContent = tool.desc;
    const isFavorite = favorites().includes(id);
    $('#toolFavorite').classList.toggle('active', isFavorite);
    $('#toolFavorite').innerHTML = isFavorite ? '★ <span>Favorited</span>' : '☆ <span>Favorite</span>';
    $('#toolWorkspace').innerHTML = toolMarkup(id);
    wireTool(id);

    const recent = getStore(STORE.recent, []).filter(item => item !== id);
    recent.unshift(id);
    setStore(STORE.recent, recent.slice(0, 4));
  }

  function toolMarkup(id) {
    const wrap = content => `<div class="tool-panel">${content}</div>`;
    switch (id) {
      case 'calculator':
        return wrap(`<h3>Calculator</h3><p>Use your keyboard or the buttons. Supports +, −, ×, ÷, brackets and decimals.</p>
          <div class="display-screen" id="calcDisplay" aria-live="polite">0</div>
          <div class="calc-keys">${['7','8','9','÷','4','5','6','×','1','2','3','−','0','.','(',')','C','⌫','+','='].map(key =>
            `<button class="${['÷','×','−','+'].includes(key) ? 'operator' : ''} ${key === '=' ? 'equals' : ''}" data-key="${key}">${key}</button>`).join('')}</div>`);
      case 'converter':
        return wrap(`<h3>Unit converter</h3><p>Choose a conversion type, enter a value and select the units.</p>
          <label class="field-label">Category</label><select id="convType" class="field">
            <option value="length">Length</option><option value="mass">Mass</option><option value="temperature">Temperature</option><option value="data">Digital storage</option>
          </select><div class="two-col"><div><label class="field-label">From</label><select id="convFrom" class="field"></select></div>
          <div><label class="field-label">To</label><select id="convTo" class="field"></select></div></div>
          <label class="field-label">Value</label><input id="convValue" class="field" type="number" value="1" step="any">
          <div class="output-box" id="convResult">Result will appear here.</div>`);
      case 'json':
        return wrap(`<h3>JSON formatter</h3><p>Validate and format JSON, or minify it for compact storage.</p>
          <label class="field-label">JSON input</label><textarea id="jsonInput" placeholder='{"name":"ToolBox","active":true}'></textarea>
          <div class="button-row"><button class="primary-btn" id="jsonFormat">Format JSON</button><button class="secondary-btn" id="jsonMinify">Minify</button><button class="secondary-btn" id="jsonClear">Clear</button></div>
          <div class="output-box hidden" id="jsonOutput"></div>`);
      case 'text':
        return wrap(`<h3>Text toolkit</h3><p>Analyze and transform text without sending it anywhere.</p>
          <label class="field-label">Your text</label><textarea id="textInput" placeholder="Type or paste your text here..."></textarea>
          <div class="stats-row" id="textStats" style="display:flex;gap:22px;margin-top:12px;color:#858c99;font-size:11px">
            <span>Words: <b>0</b></span><span>Characters: <b>0</b></span><span>Sentences: <b>0</b></span>
          </div><div class="button-row"><button class="secondary-btn" data-transform="upper">UPPERCASE</button>
            <button class="secondary-btn" data-transform="lower">lowercase</button><button class="secondary-btn" data-transform="title">Title Case</button>
            <button class="secondary-btn" data-transform="trim">Clean spaces</button><button class="secondary-btn" id="textCopy">Copy text</button></div>`);
      case 'password':
        return wrap(`<h3>Password generator</h3><p>Generated locally using your browser's secure random number generator.</p>
          <label class="field-label">Password length: <strong id="passLengthLabel">18</strong></label>
          <input id="passLength" type="range" min="8" max="64" value="18" style="width:100%;accent-color:#6269d2">
          <div class="button-row" style="gap:17px"><label><input type="checkbox" id="passUpper" checked> Uppercase</label>
            <label><input type="checkbox" id="passLower" checked> Lowercase</label><label><input type="checkbox" id="passNumbers" checked> Numbers</label>
            <label><input type="checkbox" id="passSymbols" checked> Symbols</label></div>
          <div class="field-label">Generated password</div><input id="passOutput" class="field" type="text" readonly placeholder="Generate a password">
          <div class="button-row"><button class="primary-btn" id="passGenerate">Generate password</button><button class="secondary-btn" id="passCopy">Copy</button></div>
          <p class="muted" id="passStrength"></p>`);
      case 'qr':
        return wrap(`<h3>QR code generator</h3><p>Create a QR code from a URL or message. This tool uses the QR library loaded by the page.</p>
          <label class="field-label">Text or URL</label><input id="qrText" class="field" type="text" placeholder="https://example.com">
          <div class="button-row"><button class="primary-btn" id="qrGenerate">Generate QR code</button><button class="secondary-btn" id="qrDownload">Download PNG</button></div>
          <div id="qrCanvas" style="margin-top:20px;min-height:20px"></div>`);
      case 'colors':
        return wrap(`<h3>Color studio</h3><p>Pick a color, copy its values and generate a matching palette.</p>
          <div class="two-col"><div><label class="field-label">Choose a color</label><input id="colorPicker" type="color" value="#6269d2" style="width:100%;height:54px;border:1px solid #e5e8ee;border-radius:9px;padding:5px;background:#fff"></div>
          <div><label class="field-label">HEX value</label><input id="colorHex" class="field" type="text" value="#6269D2"></div></div>
          <div class="output-box" id="colorValues"></div><div class="button-row"><button class="primary-btn" id="colorPalette">Generate palette</button><button class="secondary-btn" id="copyHex">Copy HEX</button></div>
          <div class="swatch-row" id="swatches"></div>`);
      case 'image':
        return wrap(`<h3>Image compressor</h3><p>Choose an image and export a smaller JPEG or WebP file. Processing happens locally.</p>
          <label class="field-label">Choose image</label><input id="imageFile" type="file" accept="image/*" class="field">
          <div class="two-col"><div><label class="field-label">Output format</label><select id="imageFormat" class="field"><option value="image/webp">WebP (smaller)</option><option value="image/jpeg">JPEG</option></select></div>
          <div><label class="field-label">Quality: <strong id="qualityLabel">75%</strong></label><input id="imageQuality" type="range" min="20" max="100" value="75" style="width:100%;margin-top:12px;accent-color:#6269d2"></div></div>
          <div class="button-row"><button class="primary-btn" id="imageCompress" disabled>Compress image</button></div>
          <div id="imageResult" class="output-box hidden"></div>`);
      case 'timer':
        return wrap(`<h3>Timer & stopwatch</h3><div class="two-col"><div><label class="field-label">Countdown timer (minutes)</label>
          <input id="timerInput" type="number" min="1" max="999" value="5" class="field"><div class="timer-display" id="timerDisplay">05:00</div>
          <div class="button-row"><button class="primary-btn" id="timerStart">Start</button><button class="secondary-btn" id="timerPause">Pause</button><button class="secondary-btn" id="timerReset">Reset</button></div></div>
          <div><label class="field-label">Stopwatch</label><div class="timer-display" id="stopwatchDisplay">00:00</div>
          <div class="button-row"><button class="primary-btn" id="swStart">Start</button><button class="secondary-btn" id="swPause">Pause</button><button class="secondary-btn" id="swReset">Reset</button></div></div></div>`);
      case 'notes':
        return wrap(`<h3>Quick notes</h3><p>Notes are stored in this browser on this device. They are not synced to an account.</p>
          <label class="field-label">New note</label><textarea id="noteInput" placeholder="Write something worth remembering..."></textarea>
          <div class="button-row"><button class="primary-btn" id="noteSave">Save note</button></div><div class="note-list" id="noteList"></div>`);
      default:
        return wrap('<p>This tool is not available.</p>');
    }
  }

  function wireTool(id) {
    if (id === 'calculator') {
      $$('.calc-keys button').forEach(button => button.addEventListener('click', () => calcKey(button.dataset.key)));
    }
    if (id === 'converter') wireConverter();
    if (id === 'json') wireJson();
    if (id === 'text') wireText();
    if (id === 'password') wirePassword();
    if (id === 'qr') wireQr();
    if (id === 'colors') wireColors();
    if (id === 'image') wireImage();
    if (id === 'timer') wireTimer();
    if (id === 'notes') wireNotes();
  }

  function calculatorKeyboard(event) {
    if (!currentTool || currentTool.id !== 'calculator' || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
    const keyMap = { '*': '×', '/': '÷', '-': '−', 'Enter': '=', 'Backspace': '⌫', 'Escape': 'C' };
    if (/^[0-9.+()]$/.test(event.key) || keyMap[event.key]) {
      event.preventDefault();
      calcKey(keyMap[event.key] || event.key);
    }
  }

  // Small arithmetic parser. It avoids evaluating user-entered text as JavaScript.
  function evaluateExpression(source) {
    const tokens = source.replace(/[×]/g, '*').replace(/[÷]/g, '/').replace(/[−]/g, '-')
      .match(/\d*\.?\d+|[()+\-*/%]/g);
    if (!tokens || tokens.join('') !== source.replace(/\s+/g, '').replace(/[×]/g, '*').replace(/[÷]/g, '/').replace(/[−]/g, '-')) {
      throw new Error('Invalid expression');
    }
    let index = 0;
    const peek = () => tokens[index];
    const take = () => tokens[index++];
    function primary() {
      if (peek() === '+' || peek() === '-') {
        const sign = take();
        return (sign === '-' ? -1 : 1) * primary();
      }
      if (peek() === '(') {
        take();
        const value = addSub();
        if (take() !== ')') throw new Error('Missing closing bracket');
        return value;
      }
      const value = Number(take());
      if (!Number.isFinite(value)) throw new Error('Expected a number');
      return value;
    }
    function mulDiv() {
      let value = primary();
      while (['*', '/', '%'].includes(peek())) {
        const operator = take();
        const right = primary();
        if ((operator === '/' || operator === '%') && right === 0) throw new Error('Cannot divide by zero');
        value = operator === '*' ? value * right : operator === '/' ? value / right : value % right;
      }
      return value;
    }
    function addSub() {
      let value = mulDiv();
      while (peek() === '+' || peek() === '-') {
        const operator = take();
        const right = mulDiv();
        value = operator === '+' ? value + right : value - right;
      }
      return value;
    }
    const result = addSub();
    if (index !== tokens.length || !Number.isFinite(result)) throw new Error('Invalid expression');
    return result;
  }

  function calcKey(key) {
    const display = $('#calcDisplay');
    if (!display) return;
    if (key === 'C') calcExpression = '';
    else if (key === '⌫') calcExpression = calcExpression.slice(0, -1);
    else if (key === '=') {
      try {
        const result = evaluateExpression(calcExpression);
        calcExpression = String(Number(result.toPrecision(12)));
      } catch {
        toast('Check the expression');
        calcExpression = '';
      }
    } else {
      if (calcExpression.length >= 80) return;
      calcExpression += key;
    }
    display.textContent = calcExpression || '0';
  }

  function wireConverter() {
    const units = {
      length: { Meter: 1, Kilometer: 1000, Centimeter: .01, Mile: 1609.344, Foot: .3048, Inch: .0254 },
      mass: { Kilogram: 1, Gram: .001, Milligram: .000001, Pound: .45359237, Ounce: .0283495 },
      data: { Byte: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 }
    };
    const convert = () => {
      const type = $('#convType').value;
      const from = $('#convFrom').value;
      const to = $('#convTo').value;
      const value = Number($('#convValue').value);
      if (!Number.isFinite(value)) { $('#convResult').textContent = 'Enter a valid number.'; return; }
      let result;
      if (type === 'temperature') {
        const celsius = from === 'Celsius' ? value : from === 'Fahrenheit' ? (value - 32) * 5 / 9 : value - 273.15;
        result = to === 'Celsius' ? celsius : to === 'Fahrenheit' ? celsius * 9 / 5 + 32 : celsius + 273.15;
      } else result = value * units[type][from] / units[type][to];
      $('#convResult').textContent = `${value} ${from} = ${Number(result.toPrecision(10))} ${to}`;
    };
    const fill = () => {
      const type = $('#convType').value;
      const names = type === 'temperature' ? ['Celsius', 'Fahrenheit', 'Kelvin'] : Object.keys(units[type]);
      $('#convFrom').innerHTML = names.map(name => `<option>${name}</option>`).join('');
      $('#convTo').innerHTML = names.map(name => `<option>${name}</option>`).join('');
      if (names.length > 1) $('#convTo').selectedIndex = 1;
      convert();
    };
    $('#convType').addEventListener('change', fill);
    ['convFrom', 'convTo', 'convValue'].forEach(id => $('#' + id).addEventListener('input', convert));
    fill();
  }

  function wireJson() {
    const act = minify => {
      try {
        const parsed = JSON.parse($('#jsonInput').value);
        const output = JSON.stringify(parsed, null, minify ? 0 : 2);
        $('#jsonOutput').textContent = output;
        $('#jsonOutput').classList.remove('hidden');
        $('#jsonOutput').dataset.copy = output;
        toast('Valid JSON');
      } catch (error) {
        $('#jsonOutput').textContent = 'Invalid JSON: ' + error.message;
        $('#jsonOutput').classList.remove('hidden');
        delete $('#jsonOutput').dataset.copy;
      }
    };
    $('#jsonFormat').onclick = () => act(false);
    $('#jsonMinify').onclick = () => act(true);
    $('#jsonClear').onclick = () => { $('#jsonInput').value = ''; $('#jsonOutput').classList.add('hidden'); };
    $('#jsonOutput').addEventListener('click', () => {
      if ($('#jsonOutput').dataset.copy) copyText($('#jsonOutput').dataset.copy);
    });
  }

  function wireText() {
    const input = $('#textInput');
    const updateStats = () => {
      const value = input.value;
      $('#textStats').innerHTML = `<span>Words: <b>${(value.trim().match(/\S+/g) || []).length}</b></span>
        <span>Characters: <b>${value.length}</b></span>
        <span>Sentences: <b>${(value.match(/[.!?]+(?=\s|$)/g) || []).length}</b></span>`;
    };
    input.addEventListener('input', updateStats);
    $$('[data-transform]').forEach(button => button.onclick = () => {
      const value = input.value;
      const transforms = {
        upper: text => text.toUpperCase(),
        lower: text => text.toLowerCase(),
        title: text => text.toLowerCase().replace(/\b\w/g, char => char.toUpperCase()),
        trim: text => text.replace(/\s+/g, ' ').trim()
      };
      input.value = transforms[button.dataset.transform](value);
      updateStats();
    });
    $('#textCopy').onclick = () => copyText(input.value);
  }

  function wirePassword() {
    const length = $('#passLength');
    length.oninput = () => $('#passLengthLabel').textContent = length.value;
    $('#passGenerate').onclick = generatePassword;
    $('#passCopy').onclick = () => copyText($('#passOutput').value);
    generatePassword();
  }

  function generatePassword() {
    let characters = '';
    if ($('#passUpper').checked) characters += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if ($('#passLower').checked) characters += 'abcdefghijklmnopqrstuvwxyz';
    if ($('#passNumbers').checked) characters += '0123456789';
    if ($('#passSymbols').checked) characters += '!@#$%^&*()-_=+[]{}?';
    if (!characters) { toast('Select at least one character set'); return; }
    const length = Number($('#passLength').value);
    const random = new Uint32Array(length);
    crypto.getRandomValues(random);
    $('#passOutput').value = Array.from(random, value => characters[value % characters.length]).join('');
    $('#passStrength').textContent = `${length} characters · generated on this device`;
  }

  function wireQr() {
    $('#qrGenerate').onclick = () => {
      const value = $('#qrText').value.trim();
      const box = $('#qrCanvas');
      box.innerHTML = '';
      if (!value) { toast('Enter text or a URL first'); return; }
      if (!window.QRCode) { toast('QR library unavailable. Check your connection.'); return; }
      new QRCode(box, { text: value, width: 190, height: 190, colorDark: '#20242c', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.H });
    };
    $('#qrDownload').onclick = () => {
      const box = $('#qrCanvas');
      const image = box.querySelector('img');
      const canvas = box.querySelector('canvas');
      const url = image?.src || canvas?.toDataURL();
      if (!url) { toast('Generate a QR code first'); return; }
      const link = document.createElement('a');
      link.href = url;
      link.download = 'toolbox-qr.png';
      link.click();
    };
  }

  function hexRgb(hex) {
    const value = parseInt(hex.replace('#', ''), 16);
    return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
  }

  function rgbHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const delta = max - min;
      s = l > .5 ? delta / (2 - max - min) : delta / (max + min);
      if (max === r) h = (g - b) / delta + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / delta + 2;
      else h = (r - g) / delta + 4;
      h *= 60;
    }
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  function hslHex(h, s, l) {
    s /= 100; l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;
    let rgb = [0, 0, 0];
    if (h < 60) rgb = [c, x, 0];
    else if (h < 120) rgb = [x, c, 0];
    else if (h < 180) rgb = [0, c, x];
    else if (h < 240) rgb = [0, x, c];
    else if (h < 300) rgb = [x, 0, c];
    else rgb = [c, 0, x];
    return '#' + rgb.map(channel => Math.round((channel + m) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function wireColors() {
    const update = () => {
      const hex = $('#colorPicker').value.toUpperCase();
      $('#colorHex').value = hex;
      const { r, g, b } = hexRgb(hex);
      const hsl = rgbHsl(r, g, b);
      $('#colorValues').textContent = `RGB: ${r}, ${g}, ${b}\nHSL: ${hsl.h}°, ${hsl.s}%, ${hsl.l}%`;
    };
    $('#colorPicker').oninput = update;
    $('#colorHex').onchange = () => {
      const value = $('#colorHex').value.trim();
      if (!/^#?[0-9a-fA-F]{6}$/.test(value)) { toast('Enter a valid 6-digit HEX color'); update(); return; }
      $('#colorPicker').value = value.startsWith('#') ? value : '#' + value;
      update();
    };
    $('#copyHex').onclick = () => copyText($('#colorHex').value);
    $('#colorPalette').onclick = () => {
      const hsl = rgbHsl(...Object.values(hexRgb($('#colorPicker').value)));
      const hues = [hsl.h, (hsl.h + 30) % 360, (hsl.h + 180) % 360, (hsl.h + 210) % 360, (hsl.h + 330) % 360];
      $('#swatches').innerHTML = hues.map(hue => {
        const color = hslHex(hue, Math.max(25, hsl.s), hsl.l);
        return `<div class="swatch"><div class="swatch-color" style="background:${color}"></div><small>${color}</small></div>`;
      }).join('');
    };
    update();
  }

  function wireImage() {
    let file = null;
    $('#imageFile').onchange = event => {
      file = event.target.files?.[0] || null;
      $('#imageCompress').disabled = !file;
      $('#imageResult').classList.add('hidden');
    };
    $('#imageQuality').oninput = () => $('#qualityLabel').textContent = $('#imageQuality').value + '%';
    $('#imageCompress').onclick = () => {
      if (!file) return;
      const reader = new FileReader();
      reader.onerror = () => toast('Could not read this image');
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => toast('This image format could not be opened');
        image.onload = () => {
          const canvas = document.createElement('canvas');
          const scale = Math.min(1, 2400 / Math.max(image.width, image.height));
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          const context = canvas.getContext('2d');
          if (!context) { toast('Image processing is unavailable'); return; }
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(blob => {
            if (!blob) { toast('Could not compress this image'); return; }
            if (currentImageUrl) URL.revokeObjectURL(currentImageUrl);
            currentImageUrl = URL.createObjectURL(blob);
            const saved = file.size - blob.size;
            const percent = Math.abs(saved / file.size * 100).toFixed(1);
            const format = $('#imageFormat').value === 'image/webp' ? 'webp' : 'jpg';
            $('#imageResult').classList.remove('hidden');
            $('#imageResult').innerHTML = `Original: ${(file.size / 1024).toFixed(1)} KB<br>
              Compressed: ${(blob.size / 1024).toFixed(1)} KB<br>
              ${saved >= 0 ? `${percent}% smaller` : `${percent}% larger`}
              <div class="button-row"><a class="primary-btn" style="text-decoration:none;display:inline-block" href="${currentImageUrl}" download="compressed-image.${format}">Download image</a></div>`;
          }, $('#imageFormat').value, Number($('#imageQuality').value) / 100);
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    };
  }

  function formatTime(seconds) {
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  }

  function wireTimer() {
    const updateTimer = () => { if ($('#timerDisplay')) $('#timerDisplay').textContent = formatTime(timerSeconds); };
    const updateStopwatch = () => { if ($('#stopwatchDisplay')) $('#stopwatchDisplay').textContent = formatTime(stopwatchSeconds); };
    const resetTimerValue = () => Math.max(1, Math.min(999, Number($('#timerInput').value) || 1)) * 60;
    updateTimer(); updateStopwatch();
    $('#timerInput').onchange = () => { timerSeconds = resetTimerValue(); updateTimer(); };
    $('#timerStart').onclick = () => {
      if (timerInterval) return;
      if (timerSeconds <= 0) timerSeconds = resetTimerValue();
      timerInterval = setInterval(() => {
        timerSeconds = Math.max(0, timerSeconds - 1);
        updateTimer();
        if (timerSeconds === 0) { clearInterval(timerInterval); timerInterval = null; toast('Timer complete'); }
      }, 1000);
    };
    $('#timerPause').onclick = () => { clearInterval(timerInterval); timerInterval = null; };
    $('#timerReset').onclick = () => { clearInterval(timerInterval); timerInterval = null; timerSeconds = resetTimerValue(); updateTimer(); };
    $('#swStart').onclick = () => {
      if (!stopwatchInterval) stopwatchInterval = setInterval(() => { stopwatchSeconds++; updateStopwatch(); }, 1000);
    };
    $('#swPause').onclick = () => { clearInterval(stopwatchInterval); stopwatchInterval = null; };
    $('#swReset').onclick = () => { clearInterval(stopwatchInterval); stopwatchInterval = null; stopwatchSeconds = 0; updateStopwatch(); };
  }

  function renderNotes() {
    const notes = getStore(STORE.notes, []);
    $('#noteList').innerHTML = notes.length ? notes.map(note => `
      <div class="note-item"><span>${escapeHtml(note.text.slice(0, 90))}${note.text.length > 90 ? '…' : ''}
        <small style="display:block;color:#a0a6b0;margin-top:4px">${escapeHtml(note.date)}</small></span>
        <button data-delete-note="${Number(note.id)}">Delete</button></div>`).join('') : '<p class="muted">No notes saved yet.</p>';
    $$('[data-delete-note]').forEach(button => button.onclick = () => {
      setStore(STORE.notes, getStore(STORE.notes, []).filter(note => note.id !== Number(button.dataset.deleteNote)));
      renderNotes();
    });
  }

  function wireNotes() {
    renderNotes();
    $('#noteSave').onclick = () => {
      const value = $('#noteInput').value.trim();
      if (!value) { toast('Write a note first'); return; }
      const notes = getStore(STORE.notes, []);
      notes.unshift({ id: Date.now(), text: value, date: new Date().toLocaleString() });
      if (setStore(STORE.notes, notes)) {
        $('#noteInput').value = '';
        renderNotes();
        toast('Note saved on this device');
      }
    };
  }

  function copyText(value) {
    if (!value) { toast('Nothing to copy'); return; }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).then(() => toast('Copied to clipboard')).catch(() => fallbackCopy(value));
    } else fallbackCopy(value);
  }

  function fallbackCopy(value) {
    const field = document.createElement('textarea');
    field.value = value;
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    try { document.execCommand('copy'); toast('Copied to clipboard'); }
    catch { toast('Copy was blocked by this browser'); }
    field.remove();
  }

  function init() {
    if (!$('#homeView')) return;
    $('#todayDate').textContent = new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    $('#year').textContent = new Date().getFullYear();
    const recent = getStore(STORE.recent, []);
    const quick = tools.filter(tool => recent.includes(tool.id)).slice(0, 4);
    renderCards('#quickGrid', quick.length ? quick : tools.slice(0, 4));
    renderCatalog(tools);

    $$('[data-view]').forEach(button => button.addEventListener('click', () => showView(button.dataset.view)));
    $$('[data-category]').forEach(button => button.addEventListener('click', () => {
      showView('all');
      const category = button.dataset.category;
      $('#catalogTitle').textContent = category === 'text' ? 'Text & data' : category[0].toUpperCase() + category.slice(1);
      renderCatalog(tools.filter(tool => tool.category === category));
    }));

    $('#backToTools').onclick = () => showView('all');
    $('#toolFavorite').onclick = () => {
      if (!currentTool) return;
      let list = favorites();
      list = list.includes(currentTool.id) ? list.filter(id => id !== currentTool.id) : [...list, currentTool.id];
      setStore(STORE.favorites, list);
      openTool(currentTool.id);
    };

    $('#globalSearch').oninput = event => {
      const query = event.target.value.toLowerCase().trim();
      showView('all');
      $('#catalogTitle').textContent = query ? 'Search results' : 'All tools';
      renderCatalog(tools.filter(tool => `${tool.name} ${tool.desc} ${tool.category}`.toLowerCase().includes(query)));
    };
    $('#catalogSearch').oninput = event => {
      const query = event.target.value.toLowerCase().trim();
      renderCatalog(tools.filter(tool => `${tool.name} ${tool.desc} ${tool.category}`.toLowerCase().includes(query)));
    };

    $('#mobileMenu').onclick = () => $('#sidebar').classList.toggle('open');
    $('#densitySelect').value = getStore(STORE.density, 'comfortable');
    $('#densitySelect').onchange = event => {
      setStore(STORE.density, event.target.value);
      document.body.classList.toggle('compact', event.target.value === 'compact');
    };
    document.body.classList.toggle('compact', $('#densitySelect').value === 'compact');

    $('#clearData').onclick = () => {
      if (!confirm('Clear all ToolBox data saved in this browser?')) return;
      Object.values(STORE).forEach(key => { try { localStorage.removeItem(key); } catch {} });
      toast('Local data cleared');
      setTimeout(() => location.reload(), 700);
    };

    document.addEventListener('keydown', calculatorKeyboard);
    document.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        $('#globalSearch').focus();
      }
      if (event.key === 'Escape') $('#sidebar').classList.remove('open');
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
