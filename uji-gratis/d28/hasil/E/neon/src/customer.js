import { DRINK_KEYS, LAYOUT } from './constants.js';

const SKIN_TONES = ['#f6d5b8', '#eac096', '#d8a273', '#be8455', '#9c6644'];
const SHIRT_COLORS = [
  '#2563eb', // biru cerah
  '#e11d48', // merah muda tua
  '#16a34a', // hijau segar
  '#9333ea', // ungu
  '#0891b2', // toska
  '#ea580c', // oranye
  '#4f46e5', // nila
  '#ca8a04', // kuning mustard
  '#db2777', // magenta
  '#0f766e', // teal
];
const PANTS_COLORS = ['#1e293b', '#334155', '#3f3f46', '#1e3a5f', '#44403c', '#365314'];
const HAIR_COLORS = ['#1c1917', '#3b2414', '#5c3a21', '#27272a', '#6b4423'];
const HEAD_STYLES = [
  'short',
  'spiky',
  'bob',
  'ponytail',
  'curly',
  'cap',
  'hijab',
  'peci',
  'bandana',
];
const SHIRT_PATTERNS = ['solid', 'stripes', 'collar', 'vest'];

let nextCustomerId = 1;
let lastShirtColor = null;
let lastHeadStyle = null;

function pickDifferent(arr, lastValue) {
  let choice = arr[Math.floor(Math.random() * arr.length)];
  if (arr.length > 1 && choice === lastValue) {
    choice = arr[(arr.indexOf(choice) + 1 + Math.floor(Math.random() * (arr.length - 1))) % arr.length];
  }
  return choice;
}

export function createAppearance() {
  const shirtColor = pickDifferent(SHIRT_COLORS, lastShirtColor);
  const headStyle = pickDifferent(HEAD_STYLES, lastHeadStyle);
  lastShirtColor = shirtColor;
  lastHeadStyle = headStyle;

  const skinColor = SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)];
  const pantsColor = PANTS_COLORS[Math.floor(Math.random() * PANTS_COLORS.length)];
  const hairColor = HAIR_COLORS[Math.floor(Math.random() * HAIR_COLORS.length)];
  const pattern = SHIRT_PATTERNS[Math.floor(Math.random() * SHIRT_PATTERNS.length)];
  const accentColor = SHIRT_COLORS[Math.floor(Math.random() * SHIRT_COLORS.length)];
  const hasGlasses = Math.random() < 0.28;
  const hasBag = Math.random() < 0.35;
  const heightScale = 0.93 + Math.random() * 0.14;
  const bodyWidth = 0.94 + Math.random() * 0.12;

  return {
    skinColor,
    shirtColor,
    pantsColor,
    hairColor,
    headStyle,
    pattern,
    accentColor,
    hasGlasses,
    hasBag,
    heightScale,
    bodyWidth,
  };
}

export class Customer {
  constructor(slotIndex, patienceSeconds, walkSpeed, forcedOrder = null) {
    this.id = nextCustomerId++;
    this.slotIndex = slotIndex;
    this.x = LAYOUT.spawnX + Math.random() * 25;
    this.y = LAYOUT.queueY + (Math.random() * 8 - 4);
    this.targetX = LAYOUT.queueSlotsX[slotIndex];
    this.walkSpeed = walkSpeed * (0.94 + Math.random() * 0.12);

    this.order = forcedOrder ?? DRINK_KEYS[Math.floor(Math.random() * DRINK_KEYS.length)];
    this.maxPatience = patienceSeconds;
    this.patience = patienceSeconds;

    this.state = 'queue'; // 'queue' | 'leaving_happy' | 'leaving_angry'
    this.arrivedAtSlot = false;
    this.facing = -1; // -1 menghadap warung (kiri), 1 menghadap kanan
    this.walkCycle = Math.random() * Math.PI * 2;
    this.isMoving = true;
    this.stateTimer = 0;
    this.heldDrink = null;
    this.bubblePop = 0; // animasi muncul gelembung 0..1
    this.appearance = createAppearance();
    this.leaveDirection = 1; // 1 = keluar kanan, -1 = keluar kiri
  }

  setSlot(slotIndex) {
    this.slotIndex = slotIndex;
    this.targetX = LAYOUT.queueSlotsX[slotIndex];
  }

  isFrontReady() {
    // Pembeli di slot 0 sudah cukup dekat dengan warung untuk dilayani
    return this.state === 'queue' && this.slotIndex === 0 && Math.abs(this.x - this.targetX) < 75;
  }

  getPatienceRatio() {
    return Math.max(0, Math.min(1, this.patience / this.maxPatience));
  }

  serveSuccess(drinkKey) {
    this.state = 'leaving_happy';
    this.heldDrink = drinkKey;
    this.stateTimer = 0;
    this.facing = 1;
    this.leaveDirection = 1;
    this.walkSpeed *= 1.15;
  }

  leaveAngry() {
    this.state = 'leaving_angry';
    this.stateTimer = 0;
    this.facing = 1;
    this.leaveDirection = 1;
    this.walkSpeed *= 1.38;
  }

  update(dt) {
    this.stateTimer += dt;

    if (this.state === 'queue') {
      const dx = this.targetX - this.x;
      if (Math.abs(dx) > 2) {
        const step = Math.sign(dx) * Math.min(Math.abs(dx), this.walkSpeed * dt);
        this.x += step;
        this.facing = -1;
        this.isMoving = true;
        this.walkCycle += dt * 10.5;
      } else {
        this.x = this.targetX;
        this.facing = -1;
        this.isMoving = false;
        this.arrivedAtSlot = true;
      }

      // Gelembung pesanan muncul begitu masuk area layar
      if (this.x < 1230) {
        this.bubblePop = Math.min(1, this.bubblePop + dt * 5.5);
      }

      // Kesabaran berkurang saat pembeli sudah berada di dalam layar (lebih lambat sedikit sebelum sampai slot)
      if (this.x < 1220) {
        const rate = this.arrivedAtSlot || Math.abs(dx) < 30 ? 1.0 : 0.45;
        this.patience = Math.max(0, this.patience - dt * rate);
      }

      if (this.patience <= 0) {
        return 'timeout';
      }
      return 'active';
    }

    // Pergi (senang atau marah)
    this.isMoving = true;
    const speed = this.state === 'leaving_angry' ? this.walkSpeed * 1.1 : this.walkSpeed;
    this.x += this.leaveDirection * speed * dt;
    this.walkCycle += dt * (this.state === 'leaving_angry' ? 14 : 11);

    if (this.x > LAYOUT.exitRightX || this.x < LAYOUT.exitLeftX) {
      return 'gone';
    }
    return 'leaving';
  }
}
