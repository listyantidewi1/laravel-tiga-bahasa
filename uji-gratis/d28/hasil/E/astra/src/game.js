export const drinks = ['Es Teh', 'Es Jeruk', 'Kopi Susu'];
export const firstX = 563;
const spacing = 199;
const recordKey = 'esTehNgebut.rekor';

function loadRecord() {
  try { return Number(localStorage.getItem(recordKey)) || 0; }
  catch { return 0; }
}

export const game = { mode: 'title', best: loadRecord(), muted: false };
let audio;

// AudioContext hanya dibuat setelah ada interaksi pemain.
export function enableSound() {
  if (game.muted || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
}

function notes(frequencies, step = 0.075, type = 'sine') {
  if (!audio || game.muted) return;
  frequencies.forEach((hz, i) => {
    const at = audio.currentTime + step * i;
    const osc = audio.createOscillator();
    const vol = audio.createGain();
    osc.type = type;
    osc.frequency.value = hz;
    vol.gain.setValueAtTime(0, at);
    vol.gain.linearRampToValueAtTime(0.11, at + 0.009);
    vol.gain.exponentialRampToValueAtTime(0.0001, at + step * 2.7);
    osc.connect(vol).connect(audio.destination);
    osc.start(at);
    osc.stop(at + step * 2.8);
  });
}

function interval() { return Math.max(0.65, 2.5 * 0.83 ** (game.level - 1)); }

function saveRecord() {
  try { localStorage.setItem(recordKey, String(game.best)); } catch { /* Rekor sesi tetap tersedia. */ }
}

function arrive() {
  const line = game.queue;
  const id = game.nextId++;
  const base = Math.max(4.5, 12 * 0.88 ** (game.level - 1));
  // Sisakan jeda antartenggat agar dua pembeli tidak menyerah bersamaan.
  const patience = Math.max(base, (line.at(-1)?.remaining ?? 0) + Math.min(1.1, interval() * 0.8));
  line.push({
    id, order: Math.floor(Math.random() * drinks.length),
    x: Math.max(1380, (line.at(-1)?.x ?? 0) + spacing),
    patience, remaining: patience, moving: true,
  });
  game.next = interval();
}

export function start() {
  Object.assign(game, {
    mode: 'play', level: 1, served: 0, score: 0, lives: 3, selected: -1,
    queue: [], exits: [], nextId: Math.floor(Math.random() * 8),
    time: 0, made: 0, shake: 0, levelUp: 0, flash: 0, hint: '', hintTime: 0,
    newRecord: false,
  });
  arrive();
  arrive();
  // Dua pembeli pembuka datang beriringan, berikutnya menyusul.
  game.next = 1.7;
  notes([392, 523, 659, 784]);
}

export function prepare(index) {
  game.selected = index;
  game.made = game.time;
  game.hintTime = 0;
  notes([330 + index * 50, 660 + index * 100], 0.045);
}

function finish(index, reason) {
  const [person] = game.queue.splice(index, 1);
  const fast = person.remaining / person.patience >= 0.65;
  const points = reason ? 0 : fast ? 150 : 100;
  game.exits.push({ ...person, age: 0, points, reason });
  if (points) {
    game.score += points;
    if (game.score > game.best) {
      game.best = game.score;
      game.newRecord = true;
      saveRecord();
    }
    if (++game.served % 5 === 0) {
      game.level++;
      game.levelUp = 1.5;
      game.next = Math.min(game.next, interval());
      notes([523, 659, 784, 1047, 1319], 0.09, 'triangle');
    } else notes([784, 1175, 1568]);
  } else {
    game.shake = 0.32;
    notes([220, 164, 110], 0.11, 'sawtooth');
    if (--game.lives === 0) {
      game.mode = 'over';
      game.overTime = 0;
      saveRecord();
    }
  }
  // Percepat kedatangan jika pemain berhasil mengosongkan antrean.
  if (game.queue.length <= 1) game.next = Math.min(game.next, (game.queue.length + 1) * interval() * 0.23);
}

export function frontOrder() {
  // Bisa langsung dilayani begitu gelembungnya terlihat penuh, walau masih maju.
  const front = game.queue[0];
  return front && front.x <= 1200 ? front.order : -1;
}

export function serve() {
  const order = frontOrder();
  if (game.selected < 0 || order === -1) {
    game.hint = game.selected < 0 ? 'Pilih minuman dulu!' : 'Tunggu pembeli!';
    game.hintTime = 0.9;
    return;
  }
  game.flash = 0.18;
  game.hintTime = 0;
  finish(0, game.selected === order ? '' : 'Salah!');
  game.selected = -1;
}

export function update(dt) {
  if (game.mode !== 'play' && game.mode !== 'over') return;
  game.shake = Math.max(0, game.shake - dt);
  game.exits = game.exits.filter(p => (p.age += dt) < 1.25);
  if (game.mode === 'over') { game.overTime += dt; return; }

  game.time += dt;
  game.flash -= dt;
  game.levelUp -= dt;
  game.hintTime -= dt;
  game.next -= dt;
  if (game.next <= 0 && game.queue.length < 4) arrive();
  for (let i = 0; i < game.queue.length; i++) {
    const person = game.queue[i];
    const target = firstX + spacing * i;
    person.x = Math.max(target, person.x - 550 * dt);
    person.moving = person.x > target;
    if (person.x < 1280) person.remaining -= dt;
    if (person.remaining <= 0) {
      finish(i--, 'Kelamaan!');
      if (!game.lives) break;
    }
  }
}
