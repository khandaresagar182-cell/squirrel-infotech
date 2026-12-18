// The photograph, perches and shadows share one 1600 × 900 coordinate system.
const art = '/assets/studio/';
const cell = { width: 320, height: 208, footX: 160, footY: 196 };
const strips = { feed: 3, watch: 3, sniff: 3, bound: 6 };

// Each route follows the upper surface of a photographed branch. The gap between the
// two foreground territories leaves both animals room to turn and run independently.
const perches = [
  { role: 'watch', size: 185, facing: 1, home: 1116,
    track: [[806,409],[827,403],[905,426],[974,424],[1048,418],[1116,410],[1136,407],[1210,418],[1263,403],[1324,374],[1410,381]] },
  { role: 'sniff', size: 240, facing: 1, home: 805,
    track: [[510,755],[566,737],[659,715],[739,695],[805,682],[880,673],[949,662],[1000,653]] },
  { role: 'feed', size: 330, facing: -1, home: 1268,
    track: [[1006,650],[1074,636],[1141,613],[1190,603],[1268,590],[1318,582],[1384,580],[1441,567],[1475,554]] }
];

function squirrel({ role, size, facing, home, track }) {
  const row = Object.keys(strips).indexOf(role);
  const [, ground] = track.find(([x]) => x === home);
  const scale = size / cell.width;
  const path = track.map(point => point.join(',')).join(' ');
  return `<g class="wildlife" data-role="${role}" data-home="${home}" data-facing="${facing}" data-size="${size}" data-track="${path}" transform="translate(${home} ${ground})">
    <ellipse class="paw-shadow" rx="${size * .21}" ry="${size * .025}" fill="url(#paw-shade)"/>
    <g class="wildlife-body" transform="scale(${facing} 1)">
      <svg class="wildlife-frame" x="${-cell.footX * scale}" y="${-cell.footY * scale}" width="${size}" height="${cell.height * scale}" viewBox="0 ${row * cell.height} ${cell.width} ${cell.height}" overflow="hidden"><use href="#palm-atlas"/></svg>
    </g>
  </g>`;
}

const rows = Object.entries(strips).map(([action, count]) => `${action}:${count}`).join(' ');
export const studioScene = `<div class="wood-scene" aria-hidden="true"><div class="studio-frame">
  <img class="studio-photo" src="${art}studio-garden-1600.webp" srcset="${art}studio-garden-960.webp 960w, ${art}studio-garden-1600.webp 1600w" sizes="(max-width:44rem) 163vw, 100vw" width="1600" height="900" alt="" fetchpriority="high">
  <svg class="wildlife-cast" viewBox="0 0 1600 900" preserveAspectRatio="xMaxYMax slice" data-cell="${cell.width} ${cell.height}" data-strips="${rows}" focusable="false" aria-hidden="true">
    <defs>
      <radialGradient id="paw-shade"><stop stop-color="#281d12" stop-opacity=".56"/><stop offset=".46" stop-color="#37291b" stop-opacity=".3"/><stop offset="1" stop-color="#37291b" stop-opacity="0"/></radialGradient>
      <image id="palm-atlas" href="${art}palm-wildlife.webp" width="${cell.width * Math.max(...Object.values(strips))}" height="${cell.height * Object.keys(strips).length}"/>
    </defs>
    ${perches.map(squirrel).join('\n    ')}
  </svg></div></div>`;

export const motionSwitch = `<button class="scene-switch" type="button" hidden aria-label="Pause squirrel animation" title="Pause squirrel animation">
  <svg viewBox="0 0 20 20" aria-hidden="true"><path class="pause-icon" d="M7 5v10m6-10v10"/><path class="play-icon" d="m7 4 8 6-8 6z"/></svg></button>`;
