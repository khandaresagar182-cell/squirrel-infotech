// The oak plates and the animal positions share a 680 × 793 coordinate system.
// Keep movement inside that system so paws stay on the bark at every screen size.
const art = '/assets/studio/';
function print(name, x, y, width, height, className = '', extra = '', base = art) {
  return `<image href="${base}${name}.webp" x="${x}" y="${y}" width="${width}" height="${height}" class="${className}"${extra}/>`;
}

function foragerPose(size, facingLeft, className = '') {
  const scale = size / 100;
  return `<g transform="scale(${facingLeft ? -scale : scale} ${scale})">
    <g class="forager ${className}">${print('squirrel-tail', -50, -100, 100, 100, 'brush')}${print('squirrel-foraging', -50, -100, 100, 100, 'nibble')}</g>
  </g>`;
}
function forager(x, ground, size, facingLeft = false, className = '') {
  return `<g transform="translate(${x} ${ground})">${foragerPose(size, facingLeft, className)}</g>`;
}

// A forager that bolts when touched. site.mjs swaps it to the bounding pose and runs it by
// `run` (plate units) along the ground, then brings it home again.
function skittish(x, ground, size, facingLeft, [runX, runY]) {
  const width = size * 1.1;
  return `<g transform="translate(${x} ${ground})"><g class="dash" data-run="${runX} ${runY}" data-face="${facingLeft ? -1 : 1}">
    <g class="dash-sit">${foragerPose(size, facingLeft, 'alt')}</g>
    <g class="dash-run" opacity="0"><g class="dash-face" transform="scale(${facingLeft ? -1 : 1} 1)"><g class="dash-body">${print('squirrel-bound', -width / 2, -width * .54, width, width * .55)}</g></g></g>
  </g></g>`;
}

// `route` sets the climb timing and strides as CSS custom properties.
function climber(x, y, mirrored, route = '') {
  // The origin is the reaching forepaw. Both poses share this contact point.
  return `<g transform="translate(${x} ${y})"><g class="climb"${route ? ` style="${route}"` : ''}><g transform="scale(${mirrored ? -1 : 1} 1)">
    ${print('squirrel-reach', -117, -30, 121, 151, 'reach')}
    ${print('squirrel-gather', -90, -30, 100, 143, 'gather')}
  </g></g></g>`;
}

function runner(x, y, width, mirrored) {
  return `<g transform="translate(${x} ${y}) scale(${mirrored ? -1 : 1} 1)"><g class="bound">
    ${print('squirrel-bound', -width / 2, -width * .54, width, width * .55)}
  </g></g>`;
}

function driftingLeaf(x, y, late = false) {
  return `<g transform="translate(${x} ${y})"><g class="drift${late ? ' late' : ''}"><g class="leaf-turn">
    <path fill="var(--orange)" d="M0 0Q-3-8 3-13Q6-10 6-8Q10-15 12-14Q14-12 12-8Q18-12 20-10Q19-5 15-2Q20-2 19 1Q13 5 4 3Z"/>
    <path fill="none" stroke="var(--ink)" stroke-width="1.2" d="M-4 5Q6 1 16-7"/>
  </g></g></g>`;
}

function nut(x, y, angle = 0, size = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})"><path fill="#7b4a22" d="M-5.5-1q0 9 5.5 11q5.5-2 5.5-11z"/><path fill="#4d3018" d="M-6.5-1q1-6 6.5-6t6.5 6q-6.5 1.6-13 0z"/></g>`;
}

// ── Home hero ────────────────────────────────────────────────────────────────────────────
// A daylight meadow in a 1920 × 1080 frame, anchored to the lower right so the tree and its
// squirrels stay in view while the open sky on the left carries the headline.
// The backdrop is drawn here and baked to hero-meadow-*.webp by bake-meadow.mjs, so its filters
// run once at build time instead of on every animation frame.
function seeded(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const round = n => Math.round(n * 10) / 10;

function cloud(x, y, size) {
  const puffs = [[0, 0, 150, 46], [-108, 16, 96, 32], [98, 12, 118, 36], [-34, -32, 96, 48], [50, -26, 78, 42]];
  return `<g transform="translate(${x} ${y}) scale(${size})"><ellipse cx="0" cy="30" rx="190" ry="22" fill="#dcd2cb" opacity=".5"/>${puffs.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')}</g>`;
}

// The footpath runs from the lower left toward the foot of the oak.
const pathCentre = y => 280 + (1080 - y) * 6.2;
const pathHalfWidth = y => 10 + (y - 888) * .6;
const onPath = (x, y) => y > 890 && Math.abs(x - pathCentre(y)) < pathHalfWidth(y) * .85;

// A clump of tapered blades rising from one root.
function tuft(random, x, y, size) {
  let d = '';
  const blades = 5 + Math.floor(random() * 4);
  for (let i = 0; i < blades; i++) {
    const height = size * (.5 + random() * .65);
    const lean = (random() - .5) * size;
    const half = size * (.035 + random() * .03);
    const root = x + (random() - .5) * size * .55;
    d += `M${round(root - half)} ${round(y)}Q${round(root - half * .3 + lean * .25)} ${round(y - height * .55)} ${round(root + lean)} ${round(y - height)}Q${round(root + half * .3 + lean * .25)} ${round(y - height * .5)} ${round(root + half)} ${round(y)}Z`;
  }
  return d;
}

// Grass in depth bands: small, hazy and pale at the horizon; tall and saturated in front.
function meadowGrass(random, near) {
  const bands = near
    ? [[985, 1095, 30, 60, 150, ['#46682f', '#5a7d3a', '#7f9c4e']]]
    : [[836, 880, 8, 13, 420, ['#8aa364', '#99b072', '#a6bb7e']], [880, 985, 13, 28, 420, ['#6b8c48', '#7d9c53', '#93ad62']]];
  return bands.map(([top, bottom, min, max, count, colors]) => {
    const layers = colors.map(() => '');
    for (let i = 0; i < count; i++) {
      const y = top + random() * (bottom - top);
      const x = random() * 1960 - 20;
      if (onPath(x, y)) continue;
      const size = min + (max - min) * ((y - top) / (bottom - top)) * (.7 + random() * .3);
      layers[i % colors.length] += tuft(random, x, y, size);
    }
    return layers.map((d, i) => `<path fill="${colors[i]}" d="${d}"/>`).join('');
  }).join('');
}

function flowers(random, count) {
  const colors = ['#fff4de', '#f5c654', '#ff8445', '#fbe8c4'];
  let dots = '';
  for (let i = 0; i < count; i++) {
    const depth = random();
    const y = 880 + depth * 190;
    const x = random() * 1300;
    if (onPath(x, y)) continue;
    const r = 1.8 + depth * 3.4;
    dots += `<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="${colors[i % colors.length]}"/><circle cx="${round(x)}" cy="${round(y + r * .9)}" r="${round(r * .5)}" fill="#557a36"/>`;
  }
  return dots;
}

// Distant tree clumps along the hill lines, softened by haze.
function grove(random, ridge) {
  let blobs = '';
  for (const [x0, x1, y, count] of ridge) {
    for (let i = 0; i < count; i++) {
      const x = x0 + random() * (x1 - x0);
      const size = 7 + random() * 9;
      blobs += `<circle cx="${round(x)}" cy="${round(y - size * .6)}" r="${round(size)}"/><circle cx="${round(x + size * .8)}" cy="${round(y - size * .3)}" r="${round(size * .75)}"/>`;
    }
  }
  return blobs;
}

// Canopy regions of the oak-east plate that take the green leaf colour.
const canopy = [[330, 38, 330, 72], [128, 150, 112, 86], [252, 132, 92, 52], [410, 222, 82, 54], [138, 292, 92, 46], [262, 402, 62, 42], [652, 292, 50, 92], [642, 62, 62, 74]];

export function meadowBackdrop(base = art) {
  const random = seeded(11);
  const tree = (filter, extra = '') => print('oak-east', 0, 0, 680, 793, '', ` filter="url(#${filter})"${extra}`, base);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
  <defs>
    <linearGradient id="m-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fbfd9"/><stop offset=".38" stop-color="#c6dfe8"/><stop offset=".62" stop-color="#eee8d8"/><stop offset=".74" stop-color="#f6dfc4"/></linearGradient>
    <radialGradient id="m-sun" cx="300" cy="640" r="860" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff6e0" stop-opacity=".95"/><stop offset=".5" stop-color="#fff6e0" stop-opacity=".35"/><stop offset="1" stop-color="#fff6e0" stop-opacity="0"/></radialGradient>
    <linearGradient id="m-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3c4c9"/><stop offset="1" stop-color="#c9d4cf"/></linearGradient>
    <linearGradient id="m-mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93ab9c"/><stop offset="1" stop-color="#a9ba9f"/></linearGradient>
    <linearGradient id="m-field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9bb78"/><stop offset=".3" stop-color="#83a056"/><stop offset="1" stop-color="#4d7034"/></linearGradient>
    <radialGradient id="m-morning" cx="380" cy="900" r="900" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff1cf" stop-opacity=".42"/><stop offset="1" stop-color="#fff1cf" stop-opacity="0"/></radialGradient>
    <linearGradient id="m-fade-ramp"><stop offset="0" stop-color="#000"/><stop offset=".2" stop-color="#fff"/></linearGradient>
    <mask id="m-fade"><rect width="680" height="793" fill="url(#m-fade-ramp)"/></mask>
    <filter id="m-blur" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="4"/></filter>
    <mask id="m-canopy" maskUnits="userSpaceOnUse" x="-80" y="-80" width="840" height="900"><g fill="#fff" filter="url(#m-blur)">${canopy.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')}</g></mask>
    <filter id="m-cloud" x="-30%" y="-80%" width="160%" height="260%"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="3" seed="3"/><feDisplacementMap in="SourceGraphic" scale="46" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="m-haze" x="-5%" y="-40%" width="110%" height="180%"><feGaussianBlur stdDeviation="2.4"/></filter>
    <filter id="m-soft" x="-5%" y="-40%" width="110%" height="180%"><feGaussianBlur stdDeviation="1.1"/></filter>
    <filter id="m-shade" x="-20%" y="-100%" width="140%" height="300%"><feGaussianBlur stdDeviation="24"/></filter>
    <filter id="m-mottle" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".004 .02" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .34 0 0 0 0 .13 2.6 0 0 0 -1.05"/><feComposite in2="SourceAlpha" operator="in"/></filter>
    <filter id="m-sunlit" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".005 .03" numOctaves="2" seed="21"/><feColorMatrix values="0 0 0 0 .84 0 0 0 0 .86 0 0 0 0 .55 2.4 0 0 0 -1.05"/><feComposite in2="SourceAlpha" operator="in"/></filter>
    <!-- The engraving becomes soft paint: blurred line density gives light and shade,
         orange leaves keep their colour and the finest lines survive as faint brush marks. -->
    <filter id="m-paint" color-interpolation-filters="sRGB" x="-3%" y="-3%" width="106%" height="106%">
      <feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 .62 .12 0 -.14" result="ink"/>
      <feGaussianBlur in="ink" stdDeviation="3" result="spread"/>
      <feComponentTransfer in="spread" result="body"><feFuncA type="table" tableValues="0 .42 .94 1 1"/></feComponentTransfer>
      <feColorMatrix in="SourceGraphic" values=".5 .62 .12 0 -.14 .5 .62 .12 0 -.14 .5 .62 .12 0 -.14 0 0 0 0 1" result="grey"/>
      <feGaussianBlur in="grey" stdDeviation="2" result="soft"/>
      <feComponentTransfer in="soft" result="tone"><feFuncR type="table" tableValues=".15 .33 .52 .69 .83 .91"/><feFuncG type="table" tableValues=".1 .23 .37 .52 .66 .78"/><feFuncB type="table" tableValues=".07 .14 .23 .33 .46 .6"/></feComponentTransfer>
      <feColorMatrix in="SourceGraphic" values="0 0 0 0 .87 0 0 0 0 .43 0 0 0 0 .17 2.6 0 -3.4 0 -.15" result="rust"/>
      <feGaussianBlur in="rust" stdDeviation="1.3"/><feComponentTransfer result="rustSoft"><feFuncA type="linear" slope="1.5"/></feComponentTransfer>
      <feColorMatrix in="SourceGraphic" values="0 0 0 0 .97 0 0 0 0 .91 0 0 0 0 .79 .4 .5 .1 0 -.3" result="marks"/>
      <feGaussianBlur in="marks" stdDeviation=".7"/><feComponentTransfer result="marksSoft"><feFuncA type="linear" slope=".42"/></feComponentTransfer>
      <feMerge result="paint"><feMergeNode in="tone"/><feMergeNode in="rustSoft"/><feMergeNode in="marksSoft"/></feMerge>
      <feComposite in="paint" in2="body" operator="in"/>
    </filter>
    <filter id="m-fill" color-interpolation-filters="sRGB" x="-3%" y="-3%" width="106%" height="106%"><feColorMatrix in="SourceGraphic" values="0 0 0 0 .25 0 0 0 0 .16 0 0 0 0 .09 .5 .62 .12 0 -.14"/><feGaussianBlur stdDeviation="6"/><feComponentTransfer><feFuncA type="table" tableValues="0 .2 .9 1 1"/></feComponentTransfer></filter>
    <filter id="m-form" color-interpolation-filters="sRGB" x="-3%" y="-3%" width="106%" height="106%"><feColorMatrix in="SourceGraphic" values="0 0 0 0 .17 0 0 0 0 .11 0 0 0 0 .07 .5 .62 .12 0 -.14"/><feGaussianBlur stdDeviation="3"/><feComponentTransfer><feFuncA type="table" tableValues="0 .42 .94 1 1"/></feComponentTransfer></filter>
    <linearGradient id="m-side-ramp" gradientUnits="userSpaceOnUse" x1="330" x2="680" y1="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#8c8c8c"/></linearGradient>
    <mask id="m-side" maskUnits="userSpaceOnUse" x="-40" y="-40" width="760" height="880"><rect x="-40" y="-40" width="760" height="880" fill="url(#m-side-ramp)"/></mask>
    <filter id="m-leaves" color-interpolation-filters="sRGB" x="-3%" y="-3%" width="106%" height="106%">
      <feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 .62 .12 0 -.14"/>
      <feGaussianBlur stdDeviation="3"/><feComponentTransfer result="body"><feFuncA type="table" tableValues="0 .42 .94 1 1"/></feComponentTransfer>
      <feColorMatrix in="SourceGraphic" values=".5 .62 .12 0 -.14 .5 .62 .12 0 -.14 .5 .62 .12 0 -.14 0 0 0 0 1"/>
      <feGaussianBlur stdDeviation="2"/>
      <feComponentTransfer result="tone"><feFuncR type="table" tableValues=".16 .27 .42 .58 .72 .82"/><feFuncG type="table" tableValues=".22 .36 .5 .63 .74 .82"/><feFuncB type="table" tableValues=".12 .18 .25 .36 .47 .58"/></feComponentTransfer>
      <feColorMatrix in="SourceGraphic" values="0 0 0 0 .87 0 0 0 0 .43 0 0 0 0 .17 2.6 0 -3.4 0 -.15"/>
      <feGaussianBlur stdDeviation="1.3"/><feComponentTransfer result="rustSoft"><feFuncA type="linear" slope="1.5"/></feComponentTransfer>
      <feMerge result="paint"><feMergeNode in="tone"/><feMergeNode in="rustSoft"/></feMerge>
      <feComposite in="paint" in2="body" operator="in"/>
    </filter>
  </defs>
  <rect width="1920" height="1080" fill="url(#m-sky)"/><rect width="1920" height="1080" fill="url(#m-sun)"/>
  <g fill="#fffaf2" filter="url(#m-cloud)" opacity=".94">${cloud(330, 220, 1.2)}${cloud(900, 140, .85)}${cloud(1250, 430, .95)}${cloud(110, 520, .72)}${cloud(720, 470, .55)}</g>
  <g filter="url(#m-haze)">
    <path fill="url(#m-far)" d="M0 772V738C120 730 210 714 300 707H430C480 709 510 724 570 731C650 740 710 731 770 717H900C960 719 995 733 1065 740C1185 750 1305 731 1425 725H1565C1645 729 1705 744 1805 746L1920 744V820H0Z"/>
    <g fill="#a6bac0" opacity=".85"><rect x="806" y="716" width="24" height="44"/><rect x="834" y="698" width="17" height="62"/><rect x="855" y="724" width="34" height="36"/><rect x="893" y="707" width="21" height="53"/><rect x="918" y="729" width="42" height="31"/></g>
    <path fill="none" stroke="#a6bac0" stroke-width="2" d="M842 698V672M1012 760V690M1004 704H1020"/>
    <path fill="url(#m-mid)" d="M0 812C160 778 300 768 420 776C560 786 640 766 760 758H880C940 762 975 778 1050 786C1210 800 1410 782 1610 788C1770 794 1850 806 1920 802V880H0Z"/>
    <g fill="#7f9a80" opacity=".75">${grove(random, [[40, 380, 790, 9], [560, 760, 776, 5], [1080, 1420, 796, 8]])}</g>
  </g>
  <path fill="url(#m-field)" d="M0 850C260 818 520 812 820 826C1120 840 1460 824 1920 832V1080H0Z"/>
  <path fill="#000" filter="url(#m-mottle)" opacity=".5" d="M0 850C260 818 520 812 820 826C1120 840 1460 824 1920 832V1080H0Z"/>
  <path fill="#000" filter="url(#m-sunlit)" opacity=".55" d="M0 850C260 818 520 812 820 826C1120 840 1460 824 1920 832V1080H0Z"/>
  <rect y="800" width="1920" height="280" fill="url(#m-morning)"/>
  <g filter="url(#m-soft)">${meadowGrass(random, false)}</g>
  <g filter="url(#m-soft)">
    <path fill="#d6c299" d="M170 1080C380 1006 570 958 830 928C1050 904 1250 900 1440 888L1500 896C1310 918 1110 934 905 960C650 994 480 1040 395 1080Z"/>
    <path fill="#e6d6b0" opacity=".8" d="M232 1080C420 1016 600 972 850 942C1060 918 1260 908 1450 893C1270 914 1080 932 880 958C640 990 470 1036 330 1080Z"/>
  </g>
  <ellipse cx="1650" cy="972" rx="400" ry="46" fill="#2a4420" opacity=".38" filter="url(#m-shade)"/>
  <g transform="translate(1010 0) scale(1.362)" mask="url(#m-fade)"><path fill="#4a3220" filter="url(#m-haze)" d="M585 0H680V793H330C390 740 425 680 440 600C452 520 452 450 458 400C466 350 490 310 520 280C540 240 552 190 560 150C568 100 576 50 585 0Z"/>${tree('m-fill')}${tree('m-paint')}<g mask="url(#m-canopy)">${tree('m-leaves')}</g><g mask="url(#m-side)">${tree('m-form')}</g></g>
  <g filter="url(#m-soft)">${meadowGrass(random, true)}${flowers(random, 60)}</g>
</svg>`;
}

// Cast positions are in oak-east plate units (the plate is scaled into the right of the frame).
const route = (time, phase, strides) => `--climb-time:${time};--phase:${phase};` +
  ['step-one', 'step-two', 'step-three', 'hide'].map((name, i) => `--${name}:${strides[i]}`).join(';');
const meadowCast = [
  driftingLeaf(178, 305), driftingLeaf(470, 250, true),
  forager(318, 314, 92, true),
  climber(399, 572, false, route('16.8s', '-10.1s', ['18px -58px', '27px -107px', '16px -160px', '36px -190px'])),
  climber(566, 640, false, route('19.4s', '-3.2s', ['6px -62px', '14px -121px', '9px -178px', '22px -214px'])),
  runner(-280, 650, 84, false),
  nut(176, 714, -20), nut(292, 731, 35, .9),
  skittish(235, 711, 132, true, [-250, 40]),
  nut(-398, 770, 15, 1.1), nut(-462, 776, -40),
  skittish(-430, 770, 106, false, [290, -48])
].join('');

const taskCards = `<ul class="task-cards">
    <li class="live"><span>Lab running</span>Full-stack project</li>
    <li><span>Build passed</span>Android app</li>
    <li><span>Deployed</span>Student portfolio</li>
  </ul>`;

// The plate and the cast use the same cover/slice fit, anchored bottom right, so they stay registered.
export const meadow = `<div class="wood-scene meadow-scene" aria-hidden="true"><img class="meadow-plate" src="${art}hero-meadow-1440.webp" srcset="${art}hero-meadow-1440.webp 1440w, ${art}hero-meadow-2880.webp 2880w" sizes="(max-width:44rem) 180vw, 100vw" alt="" width="1920" height="1080" fetchpriority="high"><svg class="meadow-art" viewBox="0 0 1920 1080" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false"><g transform="translate(1010 0) scale(1.362)">${meadowCast}</g></svg>${taskCards}</div>`;
export const motionSwitch = `<button class="scene-switch" type="button" hidden aria-label="Pause woodland animation" title="Pause woodland animation">
  <svg viewBox="0 0 20 20" aria-hidden="true"><path class="pause-icon" d="M7 5v10m6-10v10"/><path class="play-icon" d="m7 4 8 6-8 6z"/></svg></button>`;

// Reframe a particular encounter for each page, keeping these smaller plates still.
const vignettes = {
  about: ['west', '102 61 495 253', forager(338, 248, 145)],
  services: ['east', '78 143 530 268', runner(312, 312, 149, true)],
  guide: ['west', '90 300 507 255', climber(229, 405, true)],
  gallery: ['west', '105 481 555 280', runner(430, 692, 155, false)],
  contact: ['east', '78 497 548 278', forager(235, 711, 157, true)]
};
export function vignette(name) {
  const [side, crop, animal] = vignettes[name];
  return `<svg class="title-vignette" viewBox="${crop}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${print('oak-'+side,0,0,680,793)}${animal}</svg>`;
}

export const acorn = `<svg class="acorn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><g transform="rotate(24 12 12)"><path d="M5.8 10.4q.2 7.7 5.8 10.1l.4.7.5-.7q5.5-2.7 5.8-10.1M4.5 10q.4-5.4 7.5-5.4t7.5 5.4q-7.7 2-15 0ZM11.8 4.7q-.5-3 2.1-3.6M8.7 13.4q.3 2.1 1.6 3.5"/></g></svg>`;
