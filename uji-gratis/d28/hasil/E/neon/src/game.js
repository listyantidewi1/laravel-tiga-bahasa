import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  CUSTOMERS_PER_LEVEL,
  DRINKS,
  LAYOUT,
  MAX_LIVES,
  MAX_QUEUE_SIZE,
  STORAGE_KEY_HIGH_SCORE,
  getLevelConfig,
} from './constants.js';
import { sound } from './audio.js';
import { Customer } from './customer.js';
import { EffectsManager } from './effects.js';
import { GameRenderer } from './renderer.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.renderer = new GameRenderer();
    this.effects = new EffectsManager();

    this.mode = 'title'; // 'title' | 'playing' | 'gameover'
    this.time = 0;
    this.lastFrameTime = 0;
    this.running = false;

    this.score = 0;
    this.highScore = this._loadHighScore();
    this.isNewRecord = false;
    this.lives = MAX_LIVES;
    this.level = 1;
    this.servedCount = 0;

    this.currentDrink = null; // 1 | 2 | 3 | null
    this.drinkPopAnim = 1;
    this.vendorMood = 'normal'; // 'normal' | 'happy' | 'sad'
    this.vendorMoodTimer = 0;
    this.vendorActionTimer = 0;

    this.queue = [];
    this.leavingCustomers = [];
    this.spawnTimer = 0;

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._loop = this._loop.bind(this);
  }

  start() {
    window.addEventListener('keydown', this._onKeyDown);
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.running = true;
    this.lastFrameTime = performance.now();
    requestAnimationFrame(this._loop);
  }

  _loadHighScore() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_HIGH_SCORE);
      const parsed = Number.parseInt(raw, 10);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    } catch {
      return 0;
    }
  }

  _saveHighScore() {
    try {
      window.localStorage.setItem(STORAGE_KEY_HIGH_SCORE, String(this.highScore));
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
  }

  startGame() {
    this.mode = 'playing';
    this.score = 0;
    this.isNewRecord = false;
    this.lives = MAX_LIVES;
    this.level = 1;
    this.servedCount = 0;
    this.currentDrink = null;
    this.drinkPopAnim = 1;
    this.vendorMood = 'normal';
    this.vendorMoodTimer = 0;
    this.vendorActionTimer = 0;

    this.queue = [];
    this.leavingCustomers = [];
    this.effects.reset();

    // Pembeli pertama langsung datang berjalan dari sisi kanan agar cepat siap dilayani
    const cfg = getLevelConfig(this.level);
    const firstCustomer = new Customer(0, cfg.patience, cfg.walkSpeed);
    firstCustomer.x = 1040;
    this.queue.push(firstCustomer);
    this.spawnTimer = 1.65;

    sound.playStart();
  }

  _onPointerDown() {
    // Membuka kunci Web Audio API saat layar diklik tanpa mengubah state layar judul
    sound.unlock();
  }

  _onKeyDown(e) {
    sound.unlock();

    if (e.code === 'Space') {
      e.preventDefault();
    }

    if (this.mode === 'title' || this.mode === 'gameover') {
      if (e.code === 'Enter' || e.key === 'Enter') {
        e.preventDefault();
        this.startGame();
      }
      return;
    }

    if (this.mode !== 'playing') return;

    if (e.key === '1' || e.code === 'Digit1' || e.code === 'Numpad1') {
      this._makeDrink(1);
    } else if (e.key === '2' || e.code === 'Digit2' || e.code === 'Numpad2') {
      this._makeDrink(2);
    } else if (e.key === '3' || e.code === 'Digit3' || e.code === 'Numpad3') {
      this._makeDrink(3);
    } else if (e.code === 'Space' || e.key === ' ') {
      this._serveFrontCustomer();
    }
  }

  _makeDrink(drinkKey) {
    const drink = DRINKS[drinkKey];
    if (!drink) return;
    this.currentDrink = drinkKey;
    this.drinkPopAnim = 0;
    this.vendorActionTimer = 0.28;
    sound.playMakeDrink(drinkKey);
    this.effects.spawnDrinkSplash(LAYOUT.counterServeX, LAYOUT.counterServeY - 18, drink.liquidColor);
  }

  _serveFrontCustomer() {
    if (this.currentDrink === null) {
      sound.playEmptyServe();
      this.effects.spawnFloatingText(
        LAYOUT.counterServeX,
        LAYOUT.counterServeY - 58,
        'Pilih 1 / 2 / 3 dulu!',
        '#fde68a',
        20
      );
      return;
    }

    const front = this.queue[0];
    if (!front || front.x > LAYOUT.queueSlotsX[0] + 120) {
      sound.playEmptyServe();
      this.effects.spawnFloatingText(
        LAYOUT.counterServeX + 60,
        LAYOUT.counterServeY - 60,
        'Tunggu pembeli mendekat!',
        '#e2e8f0',
        19
      );
      return;
    }

    const servedDrinkKey = this.currentDrink;
    this.currentDrink = null;
    this.vendorActionTimer = 0.3;

    if (servedDrinkKey === front.order) {
      // Benar!
      const ratio = front.getPatienceRatio();
      const basePoints = DRINKS[servedDrinkKey].price;
      let speedBonus = 0;
      let bonusLabel = null;
      if (ratio >= 0.65) {
        speedBonus = 60;
        bonusLabel = 'CEPAT! +60';
      } else if (ratio >= 0.4) {
        speedBonus = 30;
        bonusLabel = 'SIGAP! +30';
      }
      const levelBonus = (this.level - 1) * 10;
      const gained = basePoints + speedBonus + levelBonus;

      this.score += gained;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.isNewRecord = true;
        this._saveHighScore();
      }

      this.servedCount += 1;
      const leveledUp = this.servedCount % CUSTOMERS_PER_LEVEL === 0;
      if (leveledUp) {
        this.level += 1;
        sound.playLevelUp();
        this.effects.showLevelUp(this.level);
      } else {
        sound.playSuccess(speedBonus >= 60);
      }

      this.vendorMood = 'happy';
      this.vendorMoodTimer = 0.85;

      this.effects.spawnCoins(front.x - 20, front.y - 120, speedBonus >= 60 ? 7 : 5);
      this.effects.spawnFloatingText(
        front.x,
        front.y - 175,
        `+${gained}`,
        speedBonus >= 60 ? '#4ade80' : '#facc15',
        30,
        bonusLabel
      );

      front.serveSuccess(servedDrinkKey);
      this.queue.shift();
      this.leavingCustomers.push(front);
      this._realignQueue();
    } else {
      // Salah minuman!
      this.vendorMood = 'sad';
      this.vendorMoodTimer = 1.0;

      this.effects.spawnAngryPuff(front.x, front.y - 135);
      this.effects.spawnFloatingText(front.x, front.y - 170, 'Salah Minuman!', '#f87171', 26, '-1 Nyawa');
      this.effects.triggerShake(14, 0.38);
      sound.playError();

      front.leaveAngry();
      this.queue.shift();
      this.leavingCustomers.push(front);
      this._realignQueue();

      this._loseLife();
    }
  }

  _realignQueue() {
    this.queue.forEach((cust, idx) => {
      cust.setSlot(idx);
    });
  }

  _loseLife() {
    this.lives = Math.max(0, this.lives - 1);
    if (this.lives <= 0) {
      this._triggerGameOver();
    }
  }

  _triggerGameOver() {
    this.mode = 'gameover';
    if (this.score >= this.highScore) {
      this.highScore = this.score;
    }
    this._saveHighScore();
    sound.playGameOver();
  }

  _spawnCustomer() {
    if (this.queue.length >= MAX_QUEUE_SIZE) return;
    const cfg = getLevelConfig(this.level);
    const slotIndex = this.queue.length;
    const customer = new Customer(slotIndex, cfg.patience, cfg.walkSpeed);
    this.queue.push(customer);
  }

  _update(dt) {
    this.time += dt;
    this.renderer.updateAmbient(dt);
    this.effects.update(dt);

    if (this.drinkPopAnim < 1) {
      this.drinkPopAnim = Math.min(1, this.drinkPopAnim + dt * 6.5);
    }

    if (this.vendorActionTimer > 0) {
      this.vendorActionTimer = Math.max(0, this.vendorActionTimer - dt);
    }

    if (this.vendorMoodTimer > 0) {
      this.vendorMoodTimer = Math.max(0, this.vendorMoodTimer - dt);
      if (this.vendorMoodTimer === 0) {
        this.vendorMood = 'normal';
      }
    }

    // Uap / embun dingin pada minuman yang siap di meja saji
    if (this.currentDrink) {
      const drink = DRINKS[this.currentDrink];
      this.effects.emitDrinkVapor(LAYOUT.counterServeX, LAYOUT.counterServeY - 12, drink.hasSteam);
    } else if (this.mode === 'title') {
      this.effects.emitDrinkVapor(LAYOUT.counterServeX, LAYOUT.counterServeY - 12, false);
    }

    // Update pembeli yang sudah pergi (berjalan keluar layar)
    for (let i = this.leavingCustomers.length - 1; i >= 0; i--) {
      const res = this.leavingCustomers[i].update(dt);
      if (res === 'gone') {
        this.leavingCustomers.splice(i, 1);
      }
    }

    if (this.mode !== 'playing') return;

    // Timer kedatangan pembeli
    const cfg = getLevelConfig(this.level);
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      if (this.queue.length < MAX_QUEUE_SIZE) {
        this._spawnCustomer();
        this.spawnTimer = cfg.spawnInterval * (0.85 + Math.random() * 0.3);
      } else {
        this.spawnTimer = 0.5;
      }
    }

    // Jika antrean kosong total, percepat kedatangan pembeli berikutnya
    if (this.queue.length === 0 && this.spawnTimer > 0.6) {
      this.spawnTimer = 0.55;
    }

    // Update antrean pembeli & cek kesabaran habis
    for (let i = 0; i < this.queue.length; i++) {
      const cust = this.queue[i];
      const status = cust.update(dt);
      if (status === 'timeout') {
        this.queue.splice(i, 1);
        i--;

        cust.leaveAngry();
        this.leavingCustomers.push(cust);
        this._realignQueue();

        this.vendorMood = 'sad';
        this.vendorMoodTimer = 1.0;
        this.effects.spawnAngryPuff(cust.x, cust.y - 135);
        this.effects.spawnFloatingText(cust.x, cust.y - 170, 'Kelamaan!', '#f87171', 26, '-1 Nyawa');
        this.effects.triggerShake(13, 0.36);
        sound.playError();

        this._loseLife();
        if (this.mode !== 'playing') break;
      }
    }
  }

  _loop(now) {
    if (!this.running) return;
    const rawDt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    const dt = Math.min(0.05, Math.max(0, rawDt));

    this._update(dt);
    this.renderer.render(this.ctx, this);

    requestAnimationFrame(this._loop);
  }
}
