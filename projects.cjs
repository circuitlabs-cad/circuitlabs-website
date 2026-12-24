// Makes the project pages (projects/index.html and one page per project). The code on them is read from firmware/, so it is
// always the code that ships with the app. Run it after changing an example:  .tools\node\node.exe website\projects.cjs
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'projects');
const SITE = 'https://circuitlabs.ca', MAIL = 'circuitlabs.support@gmail.com';
const partList = new Map(JSON.parse(fs.readFileSync(path.join(__dirname, 'img', 'parts', 'list.json'), 'utf8')).map((p) => [p.file.replace('.webp', ''), p]));

const PROJECTS = [
  {
    slug: 'lcd-menu', example: 'uno-lcd-menu', name: 'LCD menu with a knob', title: 'Arduino Uno LCD menu with a potentiometer',
    about: 'Build an LCD menu for the Arduino Uno and control it with one knob. Wiring, full code and a free simulator to try it in.',
    lead: 'One knob, one 16x2 display and five ways to drive an LED. A small menu you can reuse in your own projects.',
    pic: 'The display showing the menu entry Fade, 4 of 5, with the LED lit behind it',
    how: [['Turn to browse', 'The knob gives A0 a voltage between 0 and 5 V. The sketch splits that range into five menu entries.'],
      ['Wait to select', 'Leave the knob alone for half a second and the entry is selected. A star appears next to its number.'],
      ['Watch the LED', 'Pin 9 uses PWM, so the LED can stay on, blink, fade or beat like a heart.']],
    names: { 'freenove-lcd1602-i2c': '16x2 LCD with I2C', resistor: 'Resistor, 220 Ω', potentiometer: 'Potentiometer, 10 kΩ', led: 'Red LED, 5 mm' },
    wiring: [['LCD', 'VCC', '5V'], ['LCD', 'GND', 'GND'], ['LCD', 'SDA', 'A4'], ['LCD', 'SCL', 'A5'], ['Potentiometer', 'Left pin', 'GND'], ['Potentiometer', 'Middle pin', 'A0'], ['Potentiometer', 'Right pin', '5V'], ['LED', 'Long leg', 'D9, through 220 Ω'], ['LED', 'Short leg', 'GND']],
    prints: 'Menu ready\nMode: Fade', tryIt: 'Add a sixth mode: put its name in MODES and give it a case in updateLed().',
  },
  {
    slug: 'led-matrix', example: 'uno-led-matrix', name: '8x8 LED matrix animations', title: 'Arduino Uno 8x8 RGB LED matrix with FastLED',
    about: 'Animate 64 RGB LEDs from one Arduino Uno pin with FastLED. Wiring, full code and a free simulator to try it in.',
    lead: 'Pulsing rings, falling rain and a bouncing dot on 64 RGB LEDs, all from a single data pin.',
    pic: 'The 8x8 LED matrix showing coloured rings in the dark',
    how: [['One wire for 64 LEDs', 'Each LED keeps the first colour it receives and passes the rest on to the next one.'],
      ['Rows run in a zigzag', 'Every second row is wired backwards. ledAt() turns an x and y position into the right LED number.'],
      ['Safe on USB power', 'FastLED dims the picture whenever it would draw more than 400 mA.']],
    names: { 'sk6812-ec20-matrix': '8x8 RGB LED matrix, SK6812' },
    wiring: [['Matrix', '5V', '5V'], ['Matrix', 'GND', 'GND'], ['Matrix', 'DIN', 'D6']],
    prints: 'LED matrix ready\nRings\nRain\nBounce', tryIt: 'Write your own animation: set colours with leds[ledAt(x, y)], then call FastLED.show().',
  },
  {
    slug: 'security-alarm', example: 'uno-security-alarm', name: 'Night-time security alarm', title: 'Arduino Uno security alarm with a PIR motion sensor',
    about: 'Build a night-time alarm with an Arduino Uno, a PIR motion sensor, a door switch and a buzzer. Wiring, full code and a free simulator.',
    lead: 'It arms itself when the lights go out, then sounds a buzzer if something moves or the door opens.',
    pic: 'The alarm on a breadboard with its motion sensor, light sensor, buzzer and Arduino Uno',
    how: [['Darkness arms it', 'The light sensor module tells the Uno when the room is dark. In daylight the alarm stays off.'],
      ['Two ways to set it off', 'The motion sensor reports movement. The magnet switch opens when the door does.'],
      ['A transistor drives the buzzer', 'The Uno pin only switches the transistor. The buzzer takes its current from 5V.']],
    names: { resistor: 'Resistor, 1 kΩ', 'pir-hc-sr501': 'PIR motion sensor, HC-SR501', 'reed-switch': 'Reed switch', 'ldr-module-lm393': 'Light sensor module, LM393', 'buzzer-active-5v': 'Active buzzer, 5 V', 'npn-pn2222a': 'NPN transistor, PN2222A' },
    wiring: [['Motion sensor', 'VCC', '5V'], ['Motion sensor', 'GND', 'GND'], ['Motion sensor', 'OUT', 'D2'], ['Reed switch', 'Either side', 'D3'], ['Reed switch', 'Other side', 'GND'], ['Light sensor', 'VCC', '5V'], ['Light sensor', 'GND', 'GND'], ['Light sensor', 'DO', 'D4'], ['Light sensor', 'AO', 'A0'], ['Buzzer', '+', '5V'], ['Buzzer', '-', 'Transistor collector'], ['Transistor', 'Base', 'D8, through 1 kΩ'], ['Transistor', 'Emitter', 'GND']],
    prints: 'Armed  Light: 722  Motion: yes  Door: closed  ALARM', tryIt: 'Select the light sensor and turn the light down. Then trigger the motion sensor.',
  },
  {
    slug: 'plant-watering', example: 'uno-plant-watering', name: 'Automatic plant watering', title: 'Arduino Uno automatic plant watering system',
    about: 'Water a plant automatically with an Arduino Uno, a soil moisture sensor and a relay. Wiring, full code and a free simulator.',
    lead: 'A soil sensor checks the plant every second and switches on a pump when the soil gets too dry.',
    pic: 'The relay module and the pump motor, with the Arduino Uno behind them',
    how: [['Measure the soil', 'The drier the soil, the higher the reading on A0: about 250 when wet, 1023 when bone dry.'],
      ['Set the limit by hand', 'Four small switches raise the limit in 16 steps, so you can tune it without changing the code.'],
      ['Switch the pump', 'A relay keeps the pump on its own battery pack, away from the Uno. In the app, a small motor stands in for the pump.']],
    names: { 'battery-4xaa': '4x AA battery pack', 'battery-9v': '9 V battery', 'dc-motor-130': 'DC motor (the pump)', 'soil-moisture-module': 'Soil moisture sensor', 'dip-switch-4': 'DIP switch, 4 positions', 'relay-module-5v': 'Relay module, 5 V' },
    wiring: [['Soil sensor', 'VCC', '5V'], ['Soil sensor', 'GND', 'GND'], ['Soil sensor', 'AO', 'A0'], ['Relay', 'VCC', '5V'], ['Relay', 'GND', 'GND'], ['Relay', 'IN', 'D7'], ['Relay', 'COM', 'AA pack +'], ['Relay', 'NO', 'Pump +'], ['Pump', '-', 'AA pack -'], ['DIP switch', '1, 2, 3, 4', 'D2, D3, D5, D6'], ['DIP switch', 'Other side', 'GND'], ['9 V battery', '+', 'VIN'], ['9 V battery', '-', 'GND']],
    prints: 'Soil: 925  Limit: 500  Watering', tryIt: 'Select the soil sensor and change its moisture. Flip a DIP switch to water later.',
  },
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const KEY = /^(?:const|void|int|bool|byte|char|float|long|unsigned|static|struct|return|if|else|for|while|switch|case|break|true|false|uint8_t|uint16_t|uint32_t|int8_t|HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP)$/;
const colour = (code) => code.replace(/(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|<[\w.]+\.h>)|(#\w+)|\b(0b[01]+|0x[\da-fA-F]+|\d[\d.]*)\b|([A-Za-z_]\w*)(?=(\s*\()?)|[&<>]/g, (m, com, str, pre, num, word, call) => {
  const c = com ? 'c' : str ? 's' : pre ? 'k' : num ? 'n' : word && KEY.test(word) ? 'k' : word && call ? 'f' : '';
  return c ? `<span class="${c}">${esc(m)}</span>` : esc(m);
});
const stamp = (f) => require('crypto').createHash('sha256').update(fs.readFileSync(path.join(__dirname, f))).digest('hex').slice(0, 10);

const page = ({ url, title, about, image, ld, body }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} - CircuitLabs</title>
<meta name="description" content="${esc(about)}">
<meta name="theme-color" content="#0c0e11">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="article"><meta property="og:site_name" content="CircuitLabs"><meta property="og:url" content="${SITE}${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(about)}"><meta property="og:image" content="${SITE}${image}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/brand/app-icon-256.png" type="image/png" sizes="256x256">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<link rel="stylesheet" href="/styles.css?v=${stamp('styles.css')}"><link rel="stylesheet" href="/projects.css?v=${stamp('projects.css')}">
<script>document.documentElement.classList.add('js')</script>
</head>
<body class="pj">
<canvas id="traces" aria-hidden="true"></canvas>
<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  <a class="logo" href="/" aria-label="CircuitLabs, main page"><img src="/brand/logo-mark.svg" alt="" width="26" height="26"><span><b>Circuit</b>Labs</span></a>
  <nav aria-label="Page"><a class="nav-link" href="/#app">The app</a><a class="nav-link" href="/projects/">Projects</a><a class="nav-link" href="/#parts">Parts</a><a class="nav-link" href="/#questions">Q&amp;A</a></nav>
  <a class="btn small" href="/download">Download</a>
</header>
<main id="main" class="wrap">
${body}
</main>
<footer><div class="wrap">
  <span class="logo"><img src="/brand/logo-mark.svg" alt="" width="22" height="22"><span><b>Circuit</b>Labs</span></span>
  <nav aria-label="Footer"><a href="/projects/">Projects</a><a href="/terms.html">Terms</a><a href="/privacy.html">Privacy</a><a href="mailto:${MAIL}">${MAIL}</a></nav>
  <p>Arduino and ESP32 are trademarks of their owners. CircuitLabs is not affiliated with them. Pictures on this page are renders from the app.<br>&copy; 2026 CircuitLabs. All rights reserved.</p>
</div></footer>
<script src="/traces.js?v=${stamp('traces.js')}" defer></script>
<script src="/projects.js?v=${stamp('projects.js')}" defer></script>
</body>
</html>
`;
const card = (p) => `<a class="pj-card" href="/projects/${p.slug}"><div class="ph"><img src="/img/projects/${p.slug}.webp" alt="" width="1920" height="1080" loading="lazy"></div><b>${esc(p.name)}</b><span>${esc(p.lead)}</span></a>`;
const ORG = { '@type': 'Organization', name: 'CircuitLabs', url: SITE + '/', email: MAIL };

fs.mkdirSync(out, { recursive: true });
for (const p of PROJECTS) {
  const dir = path.join(root, 'firmware', p.example), code = fs.readFileSync(path.join(dir, 'src', 'main.cpp'), 'utf8').replace(/\r\n/g, '\n').trimEnd();
  const { circuit, title: menuName } = JSON.parse(fs.readFileSync(path.join(dir, 'circuit.json'), 'utf8'));
  const parts = circuit.parts.map((q) => { const l = partList.get(q.spec); if (!l) throw new Error(`no picture for ${q.spec}`); return { file: l.file, name: p.names[q.spec] ?? l.name }; });
  // the page names the example the way the app's Examples menu does
  const inApp = menuName.split(' · ')[1], url = `/projects/${p.slug}`, img = `/img/projects/${p.slug}.webp`;
  const lib = (fs.readFileSync(path.join(dir, 'platformio.ini'), 'utf8').match(/lib_deps\s*=\s*([\s\S]*)/)?.[1] ?? '').match(/\/\s*([\w ]+?)\s*@/)?.[1];
  let last = '';
  const rows = p.wiring.map(([part, pin, to]) => { const first = part !== last; last = part; return `<tr${first ? ' class="first"' : ''}><th scope="row">${first ? esc(part) : `<span class="again">${esc(part)}</span>`}</th><td>${esc(pin)}</td><td>${esc(to)}</td></tr>`; }).join('\n');
  fs.writeFileSync(path.join(out, p.slug + '.html'), page({
    url, title: p.title, about: p.about, image: img,
    ld: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'TechArticle', headline: p.title, description: p.about, image: SITE + img, url: SITE + url, author: ORG, publisher: ORG },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Projects', item: SITE + '/projects/' }, { '@type': 'ListItem', position: 2, name: p.name, item: SITE + url }] }] },
    body: `<div class="pj-top">
  <div><p class="crumb"><a href="/projects/">Projects</a></p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.lead)}</p>
    <div class="actions"><a class="btn" href="/download">Try it in CircuitLabs</a><a class="btn ghost" href="#code">See the code</a></div></div>
  <div class="pj-hero ph"><img src="${img}" alt="${esc(p.pic)}" width="1920" height="1080" fetchpriority="high"></div>
</div>

<section><h2>How it works</h2>
<div class="pj-how">${p.how.map(([h, t]) => `<div><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join('')}</div></section>

<section><h2>Parts</h2>
<ul class="pj-parts">${parts.map((q) => `<li><img src="/img/parts/${q.file}" alt="" width="420" height="420" loading="lazy"><span>${esc(q.name)}</span></li>`).join('')}</ul></section>

<section><h2>Wiring</h2>
<div class="pj-wire"><div class="ph"><img src="/img/projects/${p.slug}-circuit.webp" alt="The whole circuit: ${esc(p.name)}" width="1920" height="1080" loading="lazy"></div>
<table><thead><tr><th scope="col">Part</th><th scope="col">Pin</th><th scope="col">Connect to</th></tr></thead><tbody>
${rows}
</tbody></table></div></section>

<section id="code"><h2>Code</h2>
<div class="pj-code"><div class="pj-bar"><span>main.cpp</span>${lib ? `<span class="lib">Library: ${esc(lib)}</span>` : ''}<button type="button" id="copy">Copy</button></div>
<pre id="src" tabindex="0"><code>${colour(code)}</code></pre><button type="button" class="more-code" id="more" hidden>Show all the code</button></div>
<p class="pj-prints">In the serial monitor:</p><pre class="pj-serial"><code>${esc(p.prints)}</code></pre></section>

<section class="pj-try"><div><h2>Try it yourself</h2><p>Open CircuitLabs, choose <b>Examples</b>, then <b>${esc(inApp)}</b>, and press Build &amp; Run. ${esc(p.tryIt)}</p></div><a class="btn" href="/download">Download the free beta</a></section>

<section><h2>More projects</h2>
<div class="pj-cards three">${PROJECTS.filter((q) => q !== p).map(card).join('\n')}</div></section>`,
  }));
}
fs.writeFileSync(path.join(out, 'index.html'), page({
  url: '/projects/', title: 'Arduino projects you can build and simulate', about: 'Arduino Uno projects with wiring, clean code and pictures. Build them in the free CircuitLabs simulator before you buy the parts.', image: `/img/projects/${PROJECTS[0].slug}.webp`,
  ld: { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: PROJECTS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: `${SITE}/projects/${p.slug}` })) },
  body: `<div class="pj-list"><h1>Projects</h1><p class="lead">Complete circuits with wiring and code. Each one comes with CircuitLabs, ready to run.</p></div>
<div class="pj-cards">${PROJECTS.map(card).join('\n')}</div>`,
}));
console.log(`project pages ready: ${PROJECTS.length}`);
