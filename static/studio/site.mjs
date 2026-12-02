document.documentElement.classList.add('js');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scene = document.querySelector('.wood-scene');
if (scene) {
  const control = document.querySelector('.scene-switch');
  let paused = false;
  let visible = true;
  function syncScene() {
    scene.classList.toggle('ready', !reduced.matches);
    scene.toggleAttribute('data-still', paused || !visible || document.hidden);
    control.hidden = reduced.matches;
    control.toggleAttribute('data-paused', paused);
    const label = paused ? 'Play woodland animation' : 'Pause woodland animation';
    control.setAttribute('aria-label', label);
    control.title = label;
  }
  control.addEventListener('click', () => {
    paused = !paused;
    syncScene();
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncScene();
    });
    observer.observe(scene);
  }
  reduced.addEventListener('change', syncScene);
  document.addEventListener('visibilitychange', syncScene);
  syncScene();

  // Skittish squirrels: a passing cursor or a tap sends one bounding off along the path. It
  // settles for a moment, then scampers home. Distances are in the scene's plate units.
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const fade = (element, opacity, duration) =>
    element.animate({opacity}, {duration, fill: 'forwards', easing: 'ease-out'}).finished;
  function leap(dash, body, from, to, hops, duration, lift) {
    const frames = [];
    const steps = hops * 12;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const along = 1 - (1 - t) ** 1.8; // a fast getaway that eases into the landing
      const height = Math.sin(Math.PI * (t * hops % 1)) * lift * (1 - .4 * t);
      const x = from[0] + (to[0] - from[0]) * along;
      const y = from[1] + (to[1] - from[1]) * along - height;
      frames.push({offset: t, transform: `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`});
    }
    // One gait cycle per hop: crouch, push off nose-up, stretch, reach down, land.
    body.animate([
      {transform: 'rotate(0deg) scale(1.05,.9)'},
      {transform: 'rotate(-8deg) scale(.95,1.06)', offset: .2},
      {transform: 'rotate(-1deg) scale(1.03,.98)', offset: .55},
      {transform: 'rotate(7deg) scale(.98,1.03)', offset: .85},
      {transform: 'rotate(0deg) scale(1.05,.9)'}
    ], {duration: duration / hops, iterations: hops, easing: 'ease-in-out'});
    return dash.animate(frames, {duration, fill: 'forwards'}).finished;
  }
  async function startle(dash) {
    if ('busy' in dash.dataset || reduced.matches || scene.hasAttribute('data-still')) return;
    dash.dataset.busy = '';
    const [runX, runY] = dash.dataset.run.split(' ').map(Number);
    const [sit, run, face, body] = ['.dash-sit', '.dash-run', '.dash-face', '.dash-body'].map(s => dash.querySelector(s));
    await sit.animate([{transform: 'translate(0px,0px)'}, {transform: 'translate(0px,-7px)'}, {transform: 'translate(0px,0px)'}],
      {duration: 240, easing: 'ease-out'}).finished;
    fade(sit, 0, 90); fade(run, 1, 90);
    await leap(dash, body, [0, 0], [runX, runY], 5, 1150, 24);
    fade(run, 0, 120); fade(sit, 1, 120);
    await wait(2600 + Math.random() * 2000);
    face.style.transform = `scale(${-dash.dataset.face},1)`;
    fade(sit, 0, 90); fade(run, 1, 90);
    await leap(dash, body, [runX, runY], [0, 0], 6, 1700, 16);
    fade(run, 0, 140);
    await fade(sit, 1, 140);
    for (const animation of dash.getAnimations({subtree: true})) {
      if (!(animation instanceof CSSAnimation)) animation.cancel();
    }
    face.style.removeProperty('transform');
    delete dash.dataset.busy;
  }
  for (const dash of scene.querySelectorAll('.dash')) {
    dash.addEventListener('pointerenter', () => startle(dash));
    dash.addEventListener('pointerdown', () => startle(dash));
  }
}
// The callout squirrel sits nibbling until a cursor or finger closes in. Then it freezes, rears,
// crouches and bolts off the nearer edge of the band, away from the pointer. Once the pointer has
// wandered off it comes back in two cautious bursts, stopping once to listen, lands on its spot,
// hops round to its usual heading and picks up the idle loop where it left off.
const nook = document.querySelector('.callout-squirrel');
if (nook && 'IntersectionObserver' in window) {
  const band = nook.closest('.callout');
  const [mover, face, gait] = ['.cs-mover', '.cs-face', '.cs-gait'].map(s => nook.querySelector(s));
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  // One gait cycle per hop: hind feet planted, push off nose-up, full stretch, forepaws reach down.
  const stride = [
    [0, 'rotate(3deg) scale(.9,1.07)'],
    [.2, 'rotate(-9deg) scale(1.02,.98)'],
    [.55, 'rotate(-1deg) scale(1.07,.95)'],
    [.85, 'rotate(7deg) scale(1,1)'],
    [1, 'rotate(3deg) scale(.9,1.07)']
  ];
  let token = 0;          // bumped whenever a sequence is interrupted; stale sequences then stop
  let state = 'sit';      // sit | flee | away | return
  let facing = 1;         // 1 is the drawing's own heading (right), -1 is mirrored
  let side = 1;           // which edge it fled through
  let pointer = null;
  let visible = true;
  let queued = 0, poll = 0, clearSince = 0, patience = 0;

  const size = () => nook.offsetWidth;
  const at = (x, y = 0, sx = 1, sy = 1) =>
    ({transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sx},${sy})`});
  const liveX = () => new DOMMatrixReadOnly(getComputedStyle(mover).transform).m41;
  const turn = direction => {
    facing = direction;
    face.style.transform = direction < 0 ? 'scaleX(-1)' : '';
  };
  const pose = name => { nook.dataset.pose = name; };
  const hold = (t, ms) => wait(ms).then(() => t === token);
  const play = (t, frames, duration, easing = 'ease-out') =>
    mover.animate(frames, {duration, easing, fill: 'forwards'}).finished.then(() => t === token, () => false);
  // Drop the script animations and pin where they ended as the base style.
  function pin(x) {
    for (const animation of nook.getAnimations({subtree: true})) {
      if (!(animation instanceof CSSAnimation)) animation.cancel();
    }
    mover.style.transform = x ? `translate(${x.toFixed(1)}px,0px)` : '';
    gait.style.transform = '';
  }
  function centre(x = liveX()) {
    const box = nook.getBoundingClientRect();
    return {x: box.left + box.width * .57 + x, y: box.top + box.height * .62};
  }
  const beyond = (point, from, radius) => !point || Math.hypot(point.x - from.x, point.y - from.y) > radius;
  // Offset that puts the whole running drawing just past an edge of the band.
  function offstage(direction) {
    const box = nook.getBoundingClientRect(), edge = band.getBoundingClientRect(), w = box.width;
    return direction > 0 ? edge.right - box.left + w * .15 : edge.left - box.left - w * 1.25;
  }
  // A place to stop and listen on the way back: inside the band and not tucked behind the copy
  // or the button. Tries the farthest spot first.
  function lookout(direction) {
    const box = nook.getBoundingClientRect(), edge = band.getBoundingClientRect(), w = box.width;
    const others = [...nook.parentElement.children].filter(el => el !== nook).map(el => el.getBoundingClientRect());
    for (const distance of [1.75, 1.35, 1.05, .8]) {
      // Covers the drawing facing either way, plus a little air around it.
      const x = direction * w * distance, left = box.left + x - w * .1, right = box.left + x + w * 1.24;
      const clear = others.every(r => r.right < left || r.left > right || r.bottom < box.top || r.top > box.bottom);
      if (left >= edge.left && right <= edge.right && clear) return x;
    }
    return null;
  }

  // Bound along the ground from one offset to another: parabolic hops at a steady horizontal speed,
  // with a short ground contact before each take-off. A launch starts with short, slower hops and an
  // arrival ends with them, so the squirrel accelerates away and brakes into its stop.
  function bound(t, from, to, {reach, lift, beat, launch = false, arrive = false}) {
    const direction = Math.sign(to - from) || facing, distance = Math.abs(to - from);
    const hops = Math.max(2, Math.round(distance / reach));
    const span = Array(hops).fill(1), time = Array(hops).fill(1);
    if (launch) [span[0], time[0], span[1], time[1]] = [.55, 1.2, .85, 1.06];
    if (arrive) [span[hops - 2], time[hops - 2], span[hops - 1], time[hops - 1]] = [.8, 1.1, .5, 1.25];
    const unit = distance / span.reduce((a, b) => a + b);
    const total = time.reduce((a, b) => a + b) * beat;
    const path = [], body = [];
    let x = from, clock = 0;
    span.forEach((share, i) => {
      const length = share * unit * direction, duration = time[i] * beat, height = lift * Math.sqrt(share);
      const last = i === hops - 1, offset = u => Math.min(1, (clock + duration * u) / total);
      for (let s = 0; s <= 10; s++) {
        if (s === 10 && !last) break;
        const u = s / 10, flight = Math.max(0, (u - .2) / .8);
        path.push({offset: offset(u), ...at(x + length * u, -4 * height * flight * (1 - flight))});
      }
      for (const [u, transform] of stride) if (u < 1 || last) body.push({offset: offset(u), transform});
      x += length;
      clock += duration;
    });
    path.at(-1).offset = body.at(-1).offset = 1;
    gait.animate(body, {duration: total, fill: 'forwards'});
    return mover.animate(path, {duration: total, fill: 'forwards'}).finished.then(() => t === token, () => false);
  }

  async function flee(from) {
    if (reduced.matches || !visible) return;
    const t = ++token;
    clearTimeout(poll);
    const sitting = nook.dataset.pose === 'sit';
    // A tap leaves no cursor to keep watch on, so after one it hides a little longer.
    patience = (from.touch ? 1500 : 650) + Math.random() * 700;
    const start = liveX();
    pin(start);
    state = 'flee';
    const w = size(), here = centre(start), edge = band.getBoundingClientRect();
    // Away from the pointer; a tap dead on top sends it out through the nearer edge.
    const direction = Math.abs(from.x - here.x) > w * .1 ? Math.sign(here.x - from.x)
      : here.x - edge.left < edge.right - here.x ? -1 : 1;
    if (sitting) {
      nook.toggleAttribute('data-frozen', true);            // a held beat: it has seen you
      if (!await hold(t, 70)) return;
      if (!await play(t, [at(start), at(start, -w * .05, .96, 1.07)], 90)) return;   // rears up
      turn(direction);                                         // turns on the crouch
      if (!await play(t, [at(start, -w * .05, .96, 1.07), at(start, 0, 1.08, .88)], 85, 'ease-in')) return;
      nook.removeAttribute('data-frozen');
    } else turn(direction);
    pose('run');
    side = direction;
    const exit = offstage(direction);
    if (!await bound(t, start, exit, {reach: w * 1.6, lift: w * .2, beat: 170, launch: true})) return;
    pin(exit);
    state = 'away';
    clearSince = 0;
    watch(t);
  }

  // While it hides, wait for the pointer to stay well clear of its spot before coming back.
  function watch(t) {
    if (t !== token) return;
    const now = performance.now();
    if (beyond(pointer, centre(0), size() * 2.1)) {
      clearSince ||= now;
      if (now - clearSince > patience) return void comeBack();
    } else clearSince = 0;
    poll = setTimeout(watch, 120, t);
  }

  async function comeBack() {
    const t = ++token;
    state = 'return';
    const w = size();
    let from = offstage(side);              // re-measured in case the band has been resized
    pin(from);
    turn(-side);
    pose('run');
    const stop = lookout(side);
    if (stop !== null && Math.abs(from - stop) > w) {
      if (!await bound(t, from, stop, {reach: w * 1.3, lift: w * .17, beat: 215, arrive: true})) return;
      pin(stop);
      pose('sit');
      if (!await play(t, [at(stop, 0, 1.1, .88), at(stop, 0, .97, 1.04), at(stop)], 280)) return;   // lands
      if (!await play(t, [at(stop), at(stop, -w * .035, .98, 1.05)], 170)) return;                  // sits up, listens
      if (!await hold(t, 380 + Math.random() * 380)) return;
      if (!await play(t, [at(stop, -w * .035, .98, 1.05), at(stop, 0, 1.07, .9)], 110, 'ease-in')) return;
      pose('run');
      from = stop;
    }
    if (!await bound(t, from, 0, {reach: w * 1.1, lift: w * .15, beat: 230, arrive: true})) return;
    pin(0);
    pose('sit');
    state = 'sit';
    if (!await play(t, [at(0, 0, 1.1, .88), at(0, 0, .97, 1.04), at(0)], 300)) return;
    pin(0);
    if (facing > 0 || !await hold(t, 900 + Math.random() * 700)) return;
    // Hop round to face its usual way: crouch, rise, flip at the top, land, settle.
    if (!await play(t, [at(0), at(0, 0, 1.06, .92)], 70, 'ease-in')) return;
    if (!await play(t, [at(0, 0, 1.06, .92), at(0, -w * .09, .97, 1.04)], 130)) return;
    turn(1);
    if (!await play(t, [at(0, -w * .09, .97, 1.04), at(0, 0, 1.07, .92)], 120, 'ease-in')) return;
    if (!await play(t, [at(0, 0, 1.07, .92), at(0)], 170)) return;
    pin(0);
  }

  // Off screen, in a background tab or with reduced motion: put it quietly back on its spot.
  function reset() {
    ++token;
    clearTimeout(poll);
    pin(0);
    turn(1);
    pose('sit');
    nook.removeAttribute('data-frozen');
    state = 'sit';
  }
  function check() {
    queued = 0;
    if (!visible || !pointer || (state !== 'sit' && state !== 'return')) return;
    if (!beyond(pointer, centre(), size() * .85)) flee(pointer);
  }
  const schedule = () => { queued ||= requestAnimationFrame(check); };
  const track = event => { pointer = {x: event.clientX, y: event.clientY, touch: event.pointerType !== 'mouse'}; };
  addEventListener('pointermove', event => { track(event); schedule(); }, {passive: true});
  addEventListener('pointerdown', event => { track(event); check(); }, {passive: true});
  addEventListener('pointerout', event => { if (!event.relatedTarget) pointer = null; });
  addEventListener('pointercancel', () => { pointer = null; });
  addEventListener('blur', () => { pointer = null; });
  addEventListener('scroll', schedule, {passive: true});
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    nook.toggleAttribute('data-still', !visible);
    if (!visible) reset();
  }).observe(band);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  reduced.addEventListener('change', reset);
}
const navigation = document.querySelector('.nav');
const menu = document.querySelector('.menu-button');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  navigation.classList.toggle('open', open);
}
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('.mast')) toggleMenu(false);
});
navigation.addEventListener('focusout', event => {
  if (!event.relatedTarget?.closest('.mast')) toggleMenu(false);
});
matchMedia('(max-width:58rem)').addEventListener('change', () => toggleMenu(false));
window.addEventListener('pageshow', () => toggleMenu(false));

const rail = document.querySelector('.logo-rail');
if (rail) {
  document.querySelector('.rail-next').addEventListener('click', () => {
    const end = rail.scrollWidth - rail.clientWidth;
    rail.scrollTo({left: rail.scrollLeft >= end-2 ? 0 : Math.min(end, rail.scrollLeft+rail.clientWidth),
      behavior: reduced.matches ? 'instant' : 'smooth'});
  });
}
if ('IntersectionObserver' in window && !reduced.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('entered');
        reveal.unobserve(entry.target);
      }
    }
  }, {threshold:.08});
  document.querySelectorAll('.reveal').forEach(el => reveal.observe(el));
}
const map = document.querySelector('details.map');
map?.addEventListener('toggle', () => {
  const frame = map.querySelector('iframe');
  if (map.open && !frame.hasAttribute('src')) frame.src = frame.dataset.src;
});
document.querySelector('#enquiry')?.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const fields = new FormData(form);
  const body = [fields.get('message'), '', fields.get('name'), fields.get('email'), fields.get('phone')].join('\n');
  const target = form.action + '?subject=' + encodeURIComponent('Enquiry from '+fields.get('name')) + '&body=' + encodeURIComponent(body);
  location.href = target;
  document.querySelector('#form-status').textContent = 'Send the draft from your email app. If it did not open, email squirrelsinfotechsatara@gmail.com.';
});
