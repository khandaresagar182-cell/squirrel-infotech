// The frames contain changes in posture. The path supplies the distance travelled and
// the height of each bound, so changing the size of the hero cannot separate feet and bark.
const habits = {
  feed: { period: 4600, phase: 760, keys: [[0,0],[.12,.5],[.18,1],[.23,.5],[.28,1],[.33,.5],[.4,0],[.63,.5],[.69,1],[.76,0]] },
  watch: { period: 7900, phase: 2300, keys: [[0,0],[.24,.5],[.3,1],[.58,.5],[.65,0]] },
  sniff: { period: 3600, phase: 150, keys: [[0,0],[.17,.5],[.28,1],[.39,.5],[.49,1],[.57,.5],[.7,0]] }
};
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const randomBetween = (low, high) => low + Math.random() * (high - low);

function surfaceAt(track, x) {
  let i = 1;
  while (i < track.length - 1 && x > track[i][0]) i++;
  const [left, y1] = track[i - 1], [right, y2] = track[i];
  const slope = (y2 - y1) / (right - left);
  return { y: y1 + (x - left) * slope, angle: Math.atan(slope) * 180 / Math.PI };
}

function makeAnimal(node) {
  const { role, home, size, facing, track } = node.dataset;
  return {
    node, role, home: Number(home), size: Number(size), normalFacing: Number(facing),
    track: track.split(' ').map(point => point.split(',').map(Number)),
    body: node.querySelector('.wildlife-body'), frame: node.querySelector('.wildlife-frame'),
    shadow: node.querySelector('.paw-shadow'), x: Number(home), facing: Number(facing),
    state: 'idle', started: 0, trip: null, nextMove: randomBetween(2800,4400)
  };
}

function depart(animal, target, reason, now) {
  const distance = target - animal.x;
  const fleeing = reason === 'escape';
  const strides = Math.max(2, Math.ceil(Math.abs(distance) / (animal.size * (fleeing ? .45 : .32))));
  animal.facing = Math.sign(distance) || animal.facing;
  animal.trip = { from: animal.x, target, reason, strides,
    beat: (fleeing ? 166 : 218) + (animal.size - 200) * .09 };
  animal.started = now;
  animal.state = 'bound';
}

function startle(animal, pointer, now) {
  const first = animal.track[0][0], last = animal.track.at(-1)[0];
  const dx = animal.x - pointer.x;
  const direction = Math.abs(dx) > animal.size * .04 ? Math.sign(dx) : animal.facing;
  const target = clamp(animal.x + direction * animal.size * randomBetween(.9,1.35), first, last);
  animal.trip = null;
  // At the end of a branch, wait for a clear way back instead of running into the pointer.
  if (Math.abs(target - animal.x) < animal.size * .15) {
    animal.state = 'shelter';
    animal.started = now;
    animal.nextMove = now + 1700;
    return;
  }
  animal.state = 'alert';
  animal.started = now;
  animal.escapeTo = target;
}

// Test the space around the animal's body, including the air just in front of its nose.
function near(animal, pointer, x = animal.x, margin = 1) {
  if (!pointer) return false;
  const { y } = surfaceAt(animal.track, x);
  const dx = (pointer.x - x) / (animal.size * .49 * margin);
  const dy = (pointer.y - y + animal.size * .18) / (animal.size * .29 * margin);
  return dx * dx + dy * dy < 1;
}

function idleFrame(action, elapsed, count) {
  const { period, phase, keys } = habits[action];
  const t = ((elapsed + phase) % period) / period;
  let index = 0;
  for (const [at, position] of keys) {
    if (t < at) break;
    index = Math.round(position * (count - 1));
  }
  return index;
}

function advance(animal, now, pointer, strips) {
  let age = now - animal.started;
  if (animal.state === 'bound' && animal.trip.reason !== 'escape' && near(animal, pointer)) {
    startle(animal, pointer, now);
    age = 0;
  }
  if (animal.state === 'alert' && age >= 115) {
    depart(animal, animal.escapeTo, 'escape', now);
  } else if (animal.state === 'shelter' && now >= animal.nextMove) {
    const crossing = pointer && clamp(pointer.x, Math.min(animal.x, animal.home), Math.max(animal.x, animal.home));
    if (!pointer || !near(animal, pointer, crossing, 1.3)) depart(animal, animal.home, 'return', now);
  } else if (animal.state === 'idle' && animal.role === 'sniff' && now >= animal.nextMove) {
    // A forager works along the same patch in short searches, with time to inspect each spot.
    const target = animal.x === animal.home ? animal.home + animal.size * .32 : animal.home;
    depart(animal, target, 'forage', now);
  }

  age = now - animal.started;
  if (animal.state === 'bound') {
    const trip = animal.trip;
    const beat = age / trip.beat;
    if (beat < trip.strides) {
      const t = beat / trip.strides, phase = beat % 1;
      const distance = t * .55 + (t * t * (3 - 2 * t)) * .45;
      animal.x = trip.from + (trip.target - trip.from) * distance;
      // Hind feet push off, the animal is airborne, then the front feet take its weight.
      const flight = clamp((phase - .13) / .76, 0, 1);
      const arc = 4 * flight * (1 - flight);
      const height = animal.size * (trip.reason === 'escape' ? .074 : .045) * arc;
      const frame = Math.min(strips.bound.count - 1, Math.floor(phase * strips.bound.count));
      return { action: 'bound', frame, height, tilt: (2 * flight - 1) * arc * 4 };
    }
    animal.x = trip.target;
    animal.state = trip.reason === 'escape' ? 'shelter' : 'idle';
    if (animal.state === 'idle' && animal.x === animal.home) animal.facing = animal.normalFacing;
    animal.started = now;
    animal.nextMove = now + (animal.state === 'shelter' ? randomBetween(1700,2600) : randomBetween(4700,8400));
    animal.trip = null;
    age = 0;
  }

  const action = animal.state === 'idle' ? animal.role : 'watch';
  const frame = animal.state === 'alert' ? strips.watch.count - 1 : idleFrame(action, age, strips[action].count);
  return { action, frame, height: 0, tilt: 0 };
}

function set(node, attribute, value) {
  if (node.getAttribute(attribute) !== value) node.setAttribute(attribute, value);
}

export function animateWildlife(scene, reduced) {
  const hero = scene.closest('.hero'), control = hero.querySelector('.scene-switch');
  const stage = scene.querySelector('.wildlife-cast');
  const animals = [...stage.querySelectorAll('.wildlife')].map(makeAnimal);
  const [width, height] = stage.dataset.cell.split(' ').map(Number);
  const strips = Object.fromEntries(stage.dataset.strips.split(' ').map((entry, row) => {
    const [action, count] = entry.split(':');
    return [action, { row, count: Number(count) }];
  }));

  let pointer = null, clock = 0, previous = null, frameId = 0, timer = 0;
  let paused = false, visible = true;
  const running = () => visible && !document.hidden && !paused && !reduced.matches;

  function paint(animal, pose) {
    const ground = surfaceAt(animal.track, animal.x);
    const tilt = ground.angle * (pose.action === 'sniff' || pose.action === 'bound' ? .74 : .38);
    set(animal.node, 'transform', `translate(${animal.x.toFixed(2)} ${ground.y.toFixed(2)})`);
    set(animal.frame, 'viewBox', `${pose.frame * width} ${strips[pose.action].row * height} ${width} ${height}`);
    set(animal.body, 'transform', `translate(0 ${(-pose.height).toFixed(2)}) rotate(${(tilt + pose.tilt * animal.facing).toFixed(2)}) scale(${animal.facing} 1)`);
    set(animal.shadow, 'transform', `rotate(${ground.angle.toFixed(2)}) scale(${(1 - pose.height / animal.size * 2).toFixed(2)} 1)`);
    set(animal.shadow, 'opacity', (1 - pose.height / animal.size * 5).toFixed(2));
  }

  function queueFrame() {
    if (!frameId && running()) frameId = requestAnimationFrame(draw);
  }
  function draw(stamp) {
    frameId = 0;
    if (!running()) return;
    if (previous !== null) clock += Math.min(stamp - previous, 180);
    previous = stamp;
    for (const animal of animals) paint(animal, advance(animal, clock, pointer, strips));
    // A sleeping animal needs only an occasional pose update. Run at display refresh during a bound.
    if (animals.some(animal => animal.state === 'bound' || animal.state === 'alert')) queueFrame();
    else timer = setTimeout(queueFrame, 80);
  }

  function point(event) {
    if (!running()) return;
    if (event.target.closest('a, button')) {
      pointer = null;
      return;
    }
    const matrix = stage.getScreenCTM();
    if (!matrix) return;
    pointer = new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    for (const animal of animals) {
      if (animal.state === 'alert' || animal.trip?.reason === 'escape') continue;
      if (near(animal, pointer)) startle(animal, pointer, clock);
    }
    clearTimeout(timer);
    queueFrame();
  }
  hero.addEventListener('pointermove', event => { if (event.pointerType !== 'touch') point(event); }, { passive: true });
  hero.addEventListener('pointerdown', point, { passive: true });
  const forgetPointer = () => { pointer = null; };
  hero.addEventListener('pointerleave', forgetPointer);
  hero.addEventListener('pointercancel', forgetPointer);
  hero.addEventListener('pointerup', event => { if (event.pointerType === 'touch') forgetPointer(); });
  window.addEventListener('blur', forgetPointer);
  window.addEventListener('resize', forgetPointer);
  window.addEventListener('scroll', forgetPointer, { passive: true });

  function sync() {
    cancelAnimationFrame(frameId);
    clearTimeout(timer);
    frameId = 0;
    previous = null;
    pointer = null;
    control.hidden = reduced.matches;
    control.toggleAttribute('data-paused', paused);
    const label = paused ? 'Play squirrel animation' : 'Pause squirrel animation';
    control.setAttribute('aria-label', label);
    control.title = label;
    if (reduced.matches) {
      for (const animal of animals) {
        animal.x = animal.home;
        animal.facing = animal.normalFacing;
        animal.state = 'idle';
        animal.trip = null;
        animal.started = clock;
        animal.nextMove = clock + 4000;
        paint(animal, { action: animal.role, frame: 0, height: 0, tilt: 0 });
      }
    }
    queueFrame();
  }
  control.addEventListener('click', () => { paused = !paused; sync(); });
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(scene);
  }
  sync();
}
