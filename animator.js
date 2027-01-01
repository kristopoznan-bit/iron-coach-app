// Silnik animacji 60 FPS z biomechanicznym modelem postaci i portretem osoby ze zdjęcia

const SKIN_LIGHT = '#eab38c';
const SKIN_MID = '#d6976c';
const SKIN_DARK = '#b8784e';
const SHIRT_DARK = '#161b26';
const SHIRT_MID = '#232a3b';
const SHIRT_ACCENT = '#a3e635';
const SHORTS_MAIN = '#5c6947';
const SHORTS_DARK = '#444f34';
const SHOE_MAIN = '#1e2430';
const METAL_DARK = '#2a3345';
const METAL_MID = '#475569';
const METAL_LIGHT = '#94a3b8';
const PAD_DARK = '#1e293b';

/**
 * Usuwa jednolite białe tło z zewnątrz obrazu metodą BFS (flood-fill od krawędzi),
 * zachowując nietknięte białka oczu i detale twarzy.
 */
function createTransparentPortrait(img) {
  const c = document.createElement('canvas');
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isBg = (idx) => {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    // Pure or near-white background
    return r > 236 && g > 236 && b > 236;
  };

  const enqueue = (x, y) => {
    const pos = y * w + x;
    if (visited[pos]) return;
    if (isBg(pos * 4)) {
      visited[pos] = 1;
      queue[tail++] = pos;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    enqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enqueue(0, y);
    enqueue(w - 1, y);
  }

  while (head < tail) {
    const pos = queue[head++];
    const idx = pos * 4;
    data[idx + 3] = 0;

    const x = pos % w;
    const y = (pos - x) / w;
    if (x > 0) enqueue(x - 1, y);
    if (x < w - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < h - 1) enqueue(x, y + 1);
  }

  // Delikatne wygładzenie krawędzi (anti-aliasing border)
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const pos = y * w + x;
      if (!visited[pos]) {
        const idx = pos * 4;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2];
        const lum = (r + g + b) / 3;
        if (lum > 218) {
          let bgNeighbors = 0;
          if (visited[pos - 1]) bgNeighbors++;
          if (visited[pos + 1]) bgNeighbors++;
          if (visited[pos - w]) bgNeighbors++;
          if (visited[pos + w]) bgNeighbors++;
          if (bgNeighbors > 0) {
            data[idx + 3] = Math.max(0, Math.round((245 - lum) * 7));
          }
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Przytnij do bounding boxa nieprzezroczystych pikseli
  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cw = Math.max(1, maxX - minX + 1);
  const ch = Math.max(1, maxY - minY + 1);
  const cropped = document.createElement('canvas');
  cropped.width = cw;
  cropped.height = ch;
  cropped.getContext('2d').drawImage(c, minX, minY, cw, ch, 0, 0, cw, ch);
  return cropped;
}

export class ExerciseAnimator {
  constructor(canvas, onPhaseChange) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onPhaseChange = onPhaseChange;
    this.exercise = null;
    this.playing = true;
    this.speed = 1.0;
    this.progress = 0; // 0..1 pełny cykl powtórzenia
    this.lastTime = 0;
    this.rafId = null;
    this.repCount = 0;
    this.lastHalf = false;

    this.portraits = { front: null, side: null };
    this.loadPortraits();
  }

  loadPortraits() {
    const loadOne = (src, key) => {
      const img = new Image();
      img.onload = () => {
        try {
          this.portraits[key] = createTransparentPortrait(img);
        } catch (e) {
          this.portraits[key] = img;
        }
        this.render();
      };
      img.src = src;
    };
    loadOne('assets/coach-head-front.jpg', 'front');
    loadOne('assets/coach-head-side.jpg', 'side');
  }

  setExercise(ex) {
    this.exercise = ex;
    this.progress = 0;
    this.repCount = 0;
    this.lastHalf = false;
    this.render();
  }

  setPlaying(p) {
    this.playing = p;
    if (p) {
      this.lastTime = performance.now();
    }
  }

  setSpeed(s) {
    this.speed = s;
  }

  setProgress(val) {
    this.progress = Math.max(0, Math.min(1, val));
    this.emitPhase();
    this.render();
  }

  resetReps() {
    this.repCount = 0;
    this.progress = 0;
    this.lastHalf = false;
  }

  start() {
    this.lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;

      if (this.playing && this.exercise) {
        // Pełne powtórzenie trwa ok. 3.2s przy 1x
        this.progress += (dt * this.speed) / 3.2;
        if (this.progress >= 1) {
          this.progress -= 1;
          this.repCount++;
        }
        this.emitPhase();
        this.render();
      }
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  // Zwraca ukształtowaną krzywą napięcia 0 -> 1 -> 0 z krótkim zatrzymaniem w szczycie
  getRepFactor() {
    const p = this.progress;
    if (p < 0.42) {
      // Faza koncentryczna (0 -> 1)
      const t = p / 0.42;
      return 0.5 - 0.5 * Math.cos(t * Math.PI);
    } else if (p < 0.54) {
      // Szczyt napięcia (1)
      return 1;
    } else {
      // Faza ekscentryczna (1 -> 0)
      const t = (p - 0.54) / 0.46;
      return 0.5 + 0.5 * Math.cos(t * Math.PI);
    }
  }

  emitPhase() {
    if (!this.onPhaseChange) return;
    const p = this.progress;
    let phase = 'EKSCENTRYCZNA';
    let label = 'Kontrolowany powrót (Wdech)';
    let color = '#38bdf8';

    if (p < 0.42) {
      phase = 'KONCENTRYCZNA';
      label = 'Praca mięśnia (Wydech)';
      color = '#a3e635';
    } else if (p < 0.54) {
      phase = 'SZCZYT';
      label = 'Szczytowe napięcie!';
      color = '#f59e0b';
    }

    this.onPhaseChange({
      phase,
      label,
      color,
      progress: this.progress,
      intensity: this.getRepFactor(),
      repCount: this.repCount
    });
  }

  render() {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    ctx.clearRect(0, 0, W, H);

    this.drawStudioBackdrop(ctx, W, H);

    if (!this.exercise) return;
    const f = this.getRepFactor();

    ctx.save();
    switch (this.exercise.animType) {
      case 'db-bench-press':
        this.drawDbBenchPress(ctx, W, H, f);
        break;
      case 'machine-pec-deck':
        this.drawMachinePecDeck(ctx, W, H, f);
        break;
      case 'machine-lat-pulldown':
        this.drawMachineLatPulldown(ctx, W, H, f);
        break;
      case 'db-row':
        this.drawDbRow(ctx, W, H, f);
        break;
      case 'db-shoulder-press':
        this.drawDbShoulderPress(ctx, W, H, f);
        break;
      case 'db-lateral-raise':
        this.drawDbLateralRaise(ctx, W, H, f);
        break;
      case 'db-bicep-curl':
        this.drawDbBicepCurl(ctx, W, H, f);
        break;
      case 'machine-tricep-pushdown':
        this.drawMachineTricepPushdown(ctx, W, H, f);
        break;
      case 'db-goblet-squat':
        this.drawDbGobletSquat(ctx, W, H, f);
        break;
      case 'machine-leg-press':
        this.drawMachineLegPress(ctx, W, H, f);
        break;
      case 'machine-cable-crunch':
        this.drawMachineCableCrunch(ctx, W, H, f);
        break;
      case 'db-russian-twist':
        this.drawDbRussianTwist(ctx, W, H, f);
        break;
      default:
        this.drawDbBicepCurl(ctx, W, H, f);
    }
    ctx.restore();
  }

  drawStudioBackdrop(ctx, W, H) {
    // Tło studia
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 30, W * 0.5, H * 0.5, W * 0.72);
    bg.addColorStop(0, '#161f32');
    bg.addColorStop(1, '#090d16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtelna siatka techniczna
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)';
    ctx.lineWidth = 1;
    const step = 40;
    for (let x = 0; x < W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H - 72);
      ctx.stroke();
    }
    for (let y = 0; y < H - 72; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Podłoga siłowni
    const floorY = H - 72;
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
    floorGrad.addColorStop(0, '#131b2c');
    floorGrad.addColorStop(1, '#080b12');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, W, 72);

    ctx.strokeStyle = 'rgba(163, 230, 53, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(W, floorY);
    ctx.stroke();

    // Cień pod postacią
    const shadow = ctx.createRadialGradient(W * 0.5, floorY + 12, 10, W * 0.5, floorY + 12, 180);
    shadow.addColorStop(0, 'rgba(0,0,0,0.55)');
    shadow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shadow;
    ctx.fillRect(W * 0.5 - 190, floorY - 5, 380, 36);
  }

  // ---- PRYMITYWY RYSOWANIA ----

  drawLimb(ctx, x1, y1, x2, y2, width, color, cap = 'round') {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = cap;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  drawMuscleGlow(ctx, x, y, rx, ry, intensity, color = '#a3e635', rotation = 0) {
    if (intensity <= 0.05) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    const alpha = 0.18 + intensity * 0.52;
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, Math.max(rx, ry));
    grad.addColorStop(0, color);
    grad.addColorStop(0.55, color + '88');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * (1 + intensity * 0.18), ry * (1 + intensity * 0.18), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawDumbbell(ctx, x, y, angle = 0, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    // Gryf
    ctx.fillStyle = METAL_LIGHT;
    ctx.fillRect(-18, -3.5, 36, 7);

    // Talerze heksagonalne (lewy i prawy)
    const drawPlate = (px) => {
      const g = ctx.createLinearGradient(px - 8, -16, px + 8, 16);
      g.addColorStop(0, '#334155');
      g.addColorStop(0.5, '#1e293b');
      g.addColorStop(1, '#0f172a');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(px - 7, -16, 14, 32, 3);
      ctx.fill();
      ctx.stroke();

      // Zielony pasek sportowy
      ctx.fillStyle = SHIRT_ACCENT;
      ctx.fillRect(px - 1.5, -10, 3, 20);
    };
    drawPlate(-16);
    drawPlate(16);

    ctx.restore();
  }

  drawHead(ctx, x, y, size, view = 'front', angle = 0, flipX = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (flipX) ctx.scale(-1, 1);

    const portrait = this.portraits[view] || this.portraits.front;
    if (portrait) {
      const aspect = portrait.width / portrait.height;
      const drawH = size;
      const drawW = drawH * aspect;
      ctx.drawImage(portrait, -drawW / 2, -drawH * 0.56, drawW, drawH);
    } else {
      // Fallback zanim załaduje się portret
      ctx.fillStyle = SKIN_LIGHT;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.36, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawSneaker(ctx, x, y, dir = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = SHOE_MAIN;
    ctx.beginPath();
    ctx.roundRect(-12, -8, 30, 14, [6, 10, 3, 3]);
    ctx.fill();
    // Limonkowa podeszwa
    ctx.fillStyle = SHIRT_ACCENT;
    ctx.fillRect(-11, 4, 28, 3.5);
    ctx.restore();
  }

  drawMotionGuide(ctx, x1, y1, x2, y2, f) {
    ctx.save();
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = 'rgba(163, 230, 53, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Kropka wskaźnikowa
    const px = x1 + (x2 - x1) * f;
    const py = y1 + (y2 - y1) * f;
    ctx.setLineDash([]);
    ctx.fillStyle = '#a3e635';
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawWeightStack(ctx, x, y, width, height, liftOffset) {
    // Rama wieży
    ctx.fillStyle = '#141a26';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 6);
    ctx.fill();
    ctx.stroke();

    // Prowadnice
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 8);
    ctx.lineTo(x + 12, y + height - 8);
    ctx.moveTo(x + width - 12, y + 8);
    ctx.lineTo(x + width - 12, y + height - 8);
    ctx.stroke();

    // Sztabki nieruchome (dolne)
    const plates = 9;
    const plateH = 11;
    const startY = y + height - 22;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#334155';
      ctx.fillRect(x + 7, startY - i * (plateH + 3), width - 14, plateH);
      ctx.strokeRect(x + 7, startY - i * (plateH + 3), width - 14, plateH);
    }

    // Sztabki ruchome (podnoszone)
    for (let i = 4; i < plates; i++) {
      const py = startY - i * (plateH + 3) - liftOffset;
      ctx.fillStyle = i === 4 ? '#334155' : '#263245';
      ctx.strokeStyle = '#64748b';
      ctx.fillRect(x + 7, py, width - 14, plateH);
      ctx.strokeRect(x + 7, py, width - 14, plateH);
      if (i === 4) {
        // Czerwony/limonkowy pin wyboru obciążenia
        ctx.fillStyle = '#a3e635';
        ctx.beginPath();
        ctx.arc(x + width / 2, py + plateH / 2, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // ---- 12 ANIMACJI ĆWICZEŃ ----

  // 1. Wyciskanie hantli na ławce płaskiej (widok z boku)
  drawDbBenchPress(ctx, W, H, f) {
    const floorY = H - 72;
    const benchY = floorY - 76;
    const cx = W * 0.5;

    // Ławka płaska
    ctx.fillStyle = METAL_DARK;
    ctx.fillRect(cx - 120, benchY + 12, 14, 64);
    ctx.fillRect(cx + 85, benchY + 12, 14, 64);
    ctx.fillRect(cx - 135, floorY - 8, 44, 8);
    ctx.fillRect(cx + 70, floorY - 8, 44, 8);
    // Tapicerka ławki
    ctx.fillStyle = PAD_DARK;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - 145, benchY, 265, 20, 6);
    ctx.fill();
    ctx.stroke();

    // Nogi oparte na ziemi
    this.drawLimb(ctx, cx + 80, benchY - 12, cx + 135, benchY + 10, 26, SHORTS_MAIN);
    this.drawLimb(ctx, cx + 135, benchY + 10, cx + 142, floorY - 12, 18, SKIN_MID);
    this.drawSneaker(ctx, cx + 146, floorY - 6, 1);

    // Tułów leżący na ławce
    this.drawLimb(ctx, cx - 72, benchY - 14, cx + 78, benchY - 12, 38, SHIRT_DARK);
    // Pasek spodenek
    this.drawLimb(ctx, cx + 52, benchY - 12, cx + 86, benchY - 12, 34, SHORTS_MAIN);

    // Głowa leżąca na końcu ławki (profil)
    this.drawHead(ctx, cx - 108, benchY - 22, 68, 'side', -Math.PI / 2 + 0.15, false);

    // Pozycja barku, łokcia i dłoni
    const shX = cx - 42;
    const shY = benchY - 18;
    const handX = shX + 6;
    const handY = benchY - 46 - f * 96;
    const elbowX = shX - 18 + f * 22;
    const elbowY = benchY + 16 - f * 68;

    // Podświetlenie klatki piersiowej
    this.drawMuscleGlow(ctx, shX + 14, shY - 6, 30, 20, f, '#f43f5e');

    // Linia prowadzenia ruchu
    this.drawMotionGuide(ctx, handX + 42, benchY - 46, handX + 42, benchY - 142, f);

    // Ramię dalsze (lekko przyciemnione dla głębi)
    this.drawLimb(ctx, shX + 4, shY - 4, elbowX + 6, elbowY - 4, 17, SKIN_DARK);
    this.drawLimb(ctx, elbowX + 6, elbowY - 4, handX + 6, handY - 4, 14, SKIN_DARK);

    // Ramię bliższe
    this.drawLimb(ctx, shX, shY, elbowX, elbowY, 19, SKIN_LIGHT);
    this.drawLimb(ctx, elbowX, elbowY, handX, handY, 16, SKIN_LIGHT);
    // Rękaw koszulki
    this.drawLimb(ctx, shX, shY, shX + (elbowX - shX) * 0.4, shY + (elbowY - shY) * 0.4, 23, SHIRT_MID);

    // Hantel
    this.drawDumbbell(ctx, handX, handY, 0, 1.05);
  }

  // 2. Rozpiętki na maszynie Butterfly / Pec Deck (widok z przodu)
  drawMachinePecDeck(ctx, W, H, f) {
    const floorY = H - 72;
    const cx = W * 0.5;

    // Rama maszyny Butterfly
    ctx.fillStyle = '#182030';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.fillRect(cx - 22, 65, 44, floorY - 65);
    ctx.strokeRect(cx - 22, 65, 44, floorY - 65);
    // Górna belka poprzeczna
    ctx.fillStyle = METAL_DARK;
    ctx.beginPath();
    ctx.roundRect(cx - 145, 72, 290, 18, 6);
    ctx.fill();

    // Oparcie pionowe i siedzisko
    ctx.fillStyle = PAD_DARK;
    ctx.beginPath();
    ctx.roundRect(cx - 34, 160, 68, 130, 10);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(cx - 46, 298, 92, 18, 6);
    ctx.fill();

    // Ruchome ramiona maszyny (od szeroko do złączenia przed klatką)
    const spread = 128 - f * 96;
    const drawArmMech = (dir) => {
      ctx.strokeStyle = METAL_LIGHT;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + dir * 115, 90);
      ctx.lineTo(cx + dir * spread, 210);
      ctx.stroke();
      // Uchwyt
      ctx.fillStyle = '#a3e635';
      ctx.beginPath();
      ctx.roundRect(cx + dir * spread - 6, 188, 12, 42, 4);
      ctx.fill();
    };
    drawArmMech(-1);
    drawArmMech(1);

    // Nogi siedzącego zawodnika
    this.drawLimb(ctx, cx - 22, 304, cx - 54, 340, 26, SHORTS_MAIN);
    this.drawLimb(ctx, cx + 22, 304, cx + 54, 340, 26, SHORTS_MAIN);
    this.drawLimb(ctx, cx - 54, 340, cx - 56, floorY - 12, 18, SKIN_MID);
    this.drawLimb(ctx, cx + 54, 340, cx + 56, floorY - 12, 18, SKIN_MID);
    this.drawSneaker(ctx, cx - 60, floorY - 6, -1);
    this.drawSneaker(ctx, cx + 60, floorY - 6, 1);

    // Tułów (czarna koszulka + oliwkowe spodenki)
    ctx.fillStyle = SHORTS_MAIN;
    ctx.beginPath();
    ctx.roundRect(cx - 34, 272, 68, 36, 10);
    ctx.fill();

    ctx.fillStyle = SHIRT_DARK;
    ctx.beginPath();
    ctx.moveTo(cx - 46, 180);
    ctx.lineTo(cx + 46, 180);
    ctx.lineTo(cx + 34, 280);
    ctx.lineTo(cx - 34, 280);
    ctx.closePath();
    ctx.fill();

    // Podświetlenie klatki piersiowej
    this.drawMuscleGlow(ctx, cx - 18, 206, 24, 18, f, '#f43f5e');
    this.drawMuscleGlow(ctx, cx + 18, 206, 24, 18, f, '#f43f5e');

    // Głowa (front)
    this.drawHead(ctx, cx, 134, 72, 'front', 0, false);

    // Ramiona zawodnika
    const drawFrontArm = (dir) => {
      const shX = cx + dir * 44;
      const shY = 192;
      const handX = cx + dir * spread;
      const handY = 208;
      const elX = cx + dir * (spread + 18 - f * 8);
      const elY = 224;
      this.drawLimb(ctx, shX, shY, elX, elY, 19, SKIN_LIGHT);
      this.drawLimb(ctx, elX, elY, handX, handY, 15, SKIN_LIGHT);
      this.drawLimb(ctx, shX, shY, shX + (elX - shX) * 0.42, shY + (elY - shY) * 0.42, 23, SHIRT_MID);
    };
    drawFrontArm(-1);
    drawFrontArm(1);
  }

  // 3. Ściąganie drążka wyciągu górnego (widok z przodu)
  drawMachineLatPulldown(ctx, W, H, f) {
    const floorY = H - 72;
    const cx = W * 0.5;

    // Wieża wyciągu z tyłu i stos obciążenia po prawej
    this.drawWeightStack(ctx, W - 115, 120, 68, floorY - 120, f * 58);

    // Górna rama wyciągu
    ctx.strokeStyle = METAL_MID;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(W - 81, 120);
    ctx.lineTo(W - 81, 48);
    ctx.lineTo(cx, 48);
    ctx.lineTo(cx, 62);
    ctx.stroke();

    // Kółko bloczka
    ctx.fillStyle = METAL_LIGHT;
    ctx.beginPath();
    ctx.arc(cx, 62, 10, 0, Math.PI * 2);
    ctx.fill();

    // Siedzisko i wałki na kolana
    ctx.fillStyle = METAL_DARK;
    ctx.fillRect(cx - 10, 315, 20, floorY - 315);
    ctx.fillStyle = PAD_DARK;
    ctx.beginPath();
    ctx.roundRect(cx - 42, 304, 84, 16, 6);
    ctx.fill();

    // Linka i drążek
    const barY = 92 + f * 108;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, 68);
    ctx.lineTo(cx, barY);
    ctx.stroke();

    // Nogi pod wałkami
    this.drawLimb(ctx, cx - 22, 308, cx - 44, 342, 25, SHORTS_MAIN);
    this.drawLimb(ctx, cx + 22, 308, cx + 44, 342, 25, SHORTS_MAIN);
    this.drawLimb(ctx, cx - 44, 342, cx - 46, floorY - 12, 18, SKIN_MID);
    this.drawLimb(ctx, cx + 44, 342, cx + 46, floorY - 12, 18, SKIN_MID);
    this.drawSneaker(ctx, cx - 50, floorY - 6, -1);
    this.drawSneaker(ctx, cx + 50, floorY - 6, 1);

    // Wałki stabilizujące uda
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(cx - 64, 312, 34, 16, 8);
    ctx.roundRect(cx + 30, 312, 34, 16, 8);
    ctx.fill();

    // Tułów
    ctx.fillStyle = SHORTS_MAIN;
    ctx.beginPath();
    ctx.roundRect(cx - 32, 276, 64, 34, 10);
    ctx.fill();
    ctx.fillStyle = SHIRT_DARK;
    ctx.beginPath();
    ctx.moveTo(cx - 46, 186);
    ctx.lineTo(cx + 46, 186);
    ctx.lineTo(cx + 32, 284);
    ctx.lineTo(cx - 32, 284);
    ctx.closePath();
    ctx.fill();

    // Podświetlenie mięśni najszerszych grzbietu (po bokach tułowia)
    this.drawMuscleGlow(ctx, cx - 36, 232, 18, 34, f, '#38bdf8');
    this.drawMuscleGlow(ctx, cx + 36, 232, 18, 34, f, '#38bdf8');

    // Głowa
    this.drawHead(ctx, cx, 144 + f * 4, 70, 'front', 0, false);

    // Drążek szeroki
    ctx.strokeStyle = METAL_LIGHT;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 115, barY + 12);
    ctx.lineTo(cx - 88, barY);
    ctx.lineTo(cx + 88, barY);
    ctx.lineTo(cx + 115, barY + 12);
    ctx.stroke();

    // Ramiona
    const drawLatArm = (dir) => {
      const shX = cx + dir * 44;
      const shY = 196;
      const handX = cx + dir * 98;
      const handY = barY + 6;
      const elX = cx + dir * (78 + f * 18);
      const elY = 148 + f * 102;
      this.drawLimb(ctx, shX, shY, elX, elY, 18, SKIN_LIGHT);
      this.drawLimb(ctx, elX, elY, handX, handY, 15, SKIN_LIGHT);
      this.drawLimb(ctx, shX, shY, shX + (elX - shX) * 0.4, shY + (elY - shY) * 0.4, 22, SHIRT_MID);
    };
    drawLatArm(-1);
    drawLatArm(1);

    this.drawMotionGuide(ctx, cx - 135, 96, cx - 135, 204, f);
  }

  // 4. Wiosłowanie hantlem w opadzie o ławkę (widok z boku)
  drawDbRow(ctx, W, H, f) {
    const floorY = H - 72;
    const benchY = floorY - 76;
    const cx = W * 0.5;

    // Ławka
    ctx.fillStyle = METAL_DARK;
    ctx.fillRect(cx - 110, benchY + 12, 14, 64);
    ctx.fillRect(cx + 75, benchY + 12, 14, 64);
    ctx.fillStyle = PAD_DARK;
    ctx.beginPath();
    ctx.roundRect(cx - 130, benchY, 235, 18, 6);
    ctx.fill();

    // Noga dalsza klęcząca na ławce
    this.drawLimb(ctx, cx - 64, benchY - 78, cx - 44, benchY - 6, 24, SHORTS_DARK);
    this.drawLimb(ctx, cx - 44, benchY - 6, cx - 108, benchY - 6, 17, SKIN_DARK);

    // Noga bliższa stojąca na podłodze
    this.drawLimb(ctx, cx - 60, benchY - 74, cx - 88, floorY - 66, 26, SHORTS_MAIN);
    this.drawLimb(ctx, cx - 88, floorY - 66, cx - 102, floorY - 12, 18, SKIN_LIGHT);
    this.drawSneaker(ctx, cx - 96, floorY - 6, 1);

    // Ramię podporowe oparte na ławce
    this.drawLimb(ctx, cx + 52, benchY - 88, cx + 68, benchY - 4, 17, SKIN_DARK);

    // Pochylony prosty tułów
    this.drawLimb(ctx, cx - 64, benchY - 76, cx + 52, benchY - 88, 38, SHIRT_DARK);
    this.drawLimb(ctx, cx - 72, benchY - 75, cx - 38, benchY - 78, 34, SHORTS_MAIN);

    // Podświetlenie pleców
    this.drawMuscleGlow(ctx, cx - 4, benchY - 92, 42, 20, f, '#38bdf8', -0.1);

    // Głowa (profil patrzący w dół-przód)
    this.drawHead(ctx, cx + 88, benchY - 96, 68, 'side', 0.35, false);

    // Ramię pracujące z hantlem
    const shX = cx + 38;
    const shY = benchY - 82;
    const handX = shX - 6 - f * 32;
    const handY = benchY + 26 - f * 86;
    const elX = shX - 8 - f * 38;
    const elY = benchY - 30 - f * 88;

    this.drawMotionGuide(ctx, shX + 35, benchY + 26, shX + 35, benchY - 60, f);

    this.drawLimb(ctx, shX, shY, elX, elY, 19, SKIN_LIGHT);
    this.drawLimb(ctx, elX, elY, handX, handY, 16, SKIN_LIGHT);
    this.drawLimb(ctx, shX, shY, shX + (elX - shX) * 0.4, shY + (elY - shY) * 0.4, 23, SHIRT_MID);

    this.drawDumbbell(ctx, handX, handY, 0, 1.05);
  }

  // 5. Wyciskanie hantli nad głowę siedząc (widok z przodu)
  drawDbShoulderPress(ctx, W, H, f) {
    const floorY = H - 72;
    const cx = W * 0.5;

    // Ławka pionowa
    ctx.fillStyle = METAL_DARK;
    ctx.fillRect(cx - 10, 310, 20, floorY - 310);
    ctx.fillStyle = PAD_DARK;
    ctx.beginPath();
    ctx.roundRect(cx - 32, 165, 64, 130, 10);
    ctx.roundRect(cx - 44, 298, 88, 16, 6);
    ctx.fill();

    // Nogi
    this.drawLimb(ctx, cx - 22, 304, cx - 56, 340, 25, SHORTS_MAIN);
    this.drawLimb(ctx, cx + 22, 304, cx + 56, 340, 25, SHORTS_MAIN);
    this.drawLimb(ctx, cx - 56, 340, cx - 58, floorY - 12, 18, SKIN_MID);
    this.drawLimb(ctx, cx + 56, 340, cx + 58, floorY - 12, 18, SKIN_MID);
    this.drawSneaker(ctx, cx - 62, floorY - 6, -1);
    this.drawSneaker(ctx, cx + 62, floorY - 6, 1);

    // Tułów
    ctx.fillStyle = SHORTS_MAIN;
    ctx.beginPath();
    ctx.roundRect(cx - 32, 272, 64, 34, 10);
    ctx.fill();
    ctx.fillStyle = SHIRT_DARK;
    ctx.beginPath();
    ctx.moveTo(cx - 45, 186);
    ctx.lineTo(cx + 45, 186);
    ctx.lineTo(cx + 32, 282);
    ctx.lineTo(cx - 32, 282);
    ctx.closePath();
    ctx.fill();

    // Podświetlenie barków
    this.drawMuscleGlow(ctx, cx - 44, 192, 22, 20, f, '#f59e0b');
    this.drawMuscleGlow(ctx, cx + 44, 192, 22, 20, f, '#f59e0b');

    // Głowa
    this.drawHead(ctx, cx, 142, 70, 'front', 0, false);

    // Ramiona wyciskające w górę
    const drawPressArm = (dir) => {
      const shX = cx + dir * 44;
      const shY = 194;
      const handX = cx + dir * (92 - f * 44);
      const handY = 152 - f * 86;
      const elX = cx + dir * (92 - f * 30);
      const elY = 204 - f * 72;
      this.drawLimb(ctx, shX, shY, elX, elY, 19, SKIN_LIGHT);
      this.drawLimb(ctx, elX, elY, handX, handY, 16, SKIN_LIGHT);
      this.drawLimb(ctx, shX, shY, shX + (elX - shX) * 0.4, shY + (elY - shY) * 0.4, 23, SHIRT_MID);
      this.drawDumbbell(ctx, handX, handY, dir * (0.08 - f * 0.08), 0.92);
    };
    drawPressArm(-1);
    drawPressArm(1);

    this.drawMotionGuide(ctx, cx - 125, 152, cx - 125, 66, f);
  }

  // 6. Wznosy bokiem z hantlami (stojąc, widok z przodu)
  drawDbLateralRaise(ctx, W, H, f) {
    const floorY = H - 72;
    const cx = W * 0.5;

    // Nogi stojące
    this.drawLimb(ctx, cx - 18, 255, cx - 26, 330, 26, SHORTS_MAIN);
    this.drawLimb(ctx, cx + 18, 255, cx + 26, 330, 26, SHORTS_MAIN);
    this.drawLimb(ctx, cx - 26, 330, cx - 28, floorY - 12, 18, SKIN_MID);
    this.drawLimb(ctx, cx + 26, 330, cx + 28, floorY - 12, 18, SKIN_MID);
    this.drawSneaker(ctx, cx - 32, floorY - 6, -1);
    this.drawSneaker(ctx, cx + 32, floorY - 6, 1);

    // Tułów
    ctx.fillStyle = SHORTS_MAIN;
    ctx.beginPath();
    ctx.roundRect(cx - 32, 240, 64, 34, 10);
    ctx.fill();
    ctx.fillStyle = SHIRT_DARK;
    ctx.beginPath();
    ctx.moveTo(cx - 46, 148);
    ctx.lineTo(cx + 46, 148);
    ctx.lineTo(cx + 32, 248);
    ctx.lineTo(cx - 32, 248);
    ctx.closePath();
    ctx.fill();

    // Podświetlenie bocznych barków
    this.drawMuscleGlow(ctx, cx - 46, 156, 22, 18, f, '#f59e0b');
    this.drawMuscleGlow(ctx, cx + 46, 156, 22, 18, f, '#f59e0b');

    // Głowa
    this.drawHead(ctx, cx, 104, 70, 'front', 0, false);

    // Ramiona unoszące się na boki
    const angle = 0.14 + f * 1.38; // od wzdłuż ciała do poziomu
    const drawSideArm = (dir) => {
      const shX = cx + dir * 44;
      const shY = 158;
      const elX = shX + dir * Math.sin(angle) * 58;
      const elY = shY + Math.cos(angle) * 58;
      const handX = elX + dir * Math.sin(angle + 0.15) * 54;
      const handY = elY + Math.cos(angle + 0.15) * 54;

      this.drawLimb(ctx, shX, shY, elX, elY, 18, SKIN_LIGHT);
      this.drawLimb(ctx, elX, elY, handX, handY, 15, SKIN_LIGHT);
      this.drawLimb(ctx, shX, shY, shX + (elX - shX) * 0.4, shY + (elY - shY) * 0.4, 22, SHIRT_MID);
      this.drawDumbbell(ctx, handX, handY, dir * (Math.PI / 2 - angle), 0.85);
    };
    drawSideArm(-1);
    drawSideArm(1);
  }

  // 7. Uginanie ramion z hantlami stojąc (Biceps, widok z przodu)
  drawDbBicepCurl(ctx, W, H, f) {
    const floorY = H - 72;
    const cx = W * 0.5;

    // Nogi
    this.drawLimb(ctx, cx - 18, 255, cx - 26, 330, 26, SHORTS_MAIN);
    this.drawLimb(ctx, cx + 18, 255, cx + 26, 330, 26, SHORTS_MAIN);
    this.drawLimb(ctx, cx - 26, 330, cx - 28, floorY - 12, 18, SKIN_MID);
    this.drawLimb(ctx, cx + 26, 330, cx + 28, floorY - 12, 18, SKIN_MID);
    this.drawSneaker(ctx, cx - 32, floorY - 6, -1);
    this.drawSneaker(ctx, cx + 32, floorY - 6, 1);

    // Tułów
    ctx.fillStyle = SHORTS_MAIN;
    ctx.beginPath();
    ctx.roundRect(cx - 32, 240, 64, 34, 10);
    ctx.fill();
    ctx.fillStyle = SHIRT_DARK;
    ctx.beginPath();
    ctx.moveTo(cx - 46, 148);
    ctx.lineTo(cx + 46, 148);
    ctx.lineTo(cx + 32, 248);
    ctx.lineTo(cx - 32, 248);
    ctx.closePath();
    ctx.fill();

    // Głowa
    this.drawHead(ctx, cx, 104, 70, 'front', 0, false);

    // Ramiona ze stałym łokciem
    const drawCurlArm = (dir) => {
      const shX = cx + dir * 45;
      const shY = 158;
      const elX = cx + dir * 52;
      const elY = 224;
      const handX = cx + dir * (56 - f * 12);
      const handY = 282 - f * 110;

      // Podświetlenie bicepsa
      this.drawMuscleGlow(ctx, (shX + elX) / 2, (shY + elY) / 2 + 4, 16, 24, f, '#a855f7');

      this.drawLimb(ctx, shX, shY, elX, elY, 20, SKIN_LIGHT);
      this.drawLimb(ctx, shX, shY, shX + (elX - shX) * 0.42, shY + (elY - shY) * 0.42, 24, SHIRT_MID);
      this.drawLimb(ctx, elX, elY, handX, handY, 16, SKIN_LIGHT);
      this.drawDumbbell(ctx, handX, handY, 0, 0.92);
    };
    drawCurlArm(-1);
    drawCurlArm(1);

    this.drawMotionGuide(ctx, cx + 102, 282, cx + 102, 172, f);
  }

  // 8. Prostowanie ramion na wyciągu górnym (Triceps, widok z boku)
  drawMachineTricepPushdown(ctx, W, H, f) {
    const floorY = H - 72;
    const cx = W * 0.42;
    const towerX = W - 125;

    // Wieża wyciągu po prawej
    this.drawWeightStack(ctx, towerX, 95, 68, floorY - 95, f * 52);

    // Górny wysięgnik
    const pulleyX = towerX - 42;
    const pulleyY = 78;
    ctx.strokeStyle = METAL_MID;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(towerX + 34, 95);
    ctx.lineTo(towerX + 34, pulleyY);
    ctx.lineTo(pulleyX, pulleyY);
    ctx.stroke();

    // Postać stojąca przodem do wyciągu (patrzy w prawo)
    this.drawLimb(ctx, cx - 10, 250, cx - 18, 330, 26, SHORTS_MAIN);
    this.drawLimb(ctx, cx - 18, 330, cx - 22, floorY - 12, 18, SKIN_MID);
    this.drawSneaker(ctx, cx - 18, floorY - 6, 1);

    this.drawLimb(ctx, cx + 4, 250, cx + 10, 330, 26, SHORTS_MAIN);
    this.drawLimb(ctx, cx + 10, 330, cx + 8, floorY - 12, 18, SKIN_LIGHT);
    this.drawSneaker(ctx, cx + 12, floorY - 6, 1);

    // Tułów lekko pochylony w przód
    this.drawLimb(ctx, cx - 2, 244, cx + 14, 152, 38, SHIRT_DARK);
    this.drawLimb(ctx, cx - 6, 258, cx + 2, 232, 34, SHORTS_MAIN);

    // Głowa (profil w prawo)
    this.drawHead(ctx, cx + 26, 106, 68, 'side', 0.1, false);

    // Ramię z nieruchomym łokciem
    const shX = cx + 14;
    const shY = 160;
    const elX = cx + 18;
    const elY = 224;
    const handAngle = -0.35 + f * 1.65; // od poziomu w dół
    const handX = elX + Math.cos(handAngle) * 58;
    const handY = elY + Math.sin(handAngle) * 58;

    // Linka wyciągu
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(pulleyX, pulleyY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Podświetlenie tricepsa (tył ramienia)
    this.drawMuscleGlow(ctx, shX - 6, (shY + elY) / 2, 16, 26, f, '#a855f7');

    this.drawLimb(ctx, shX, shY, elX, elY, 20, SKIN_LIGHT);
    this.drawLimb(ctx, shX, shY, shX + (elX - shX) * 0.42, shY + (elY - shY) * 0.42, 24, SHIRT_MID);
    this.drawLimb(ctx, elX, elY, handX, handY, 16, SKIN_LIGHT);

    // Uchwyt linki
    ctx.strokeStyle = '#a3e635';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(handX - 8, handY);
    ctx.lineTo(handX + 8, handY);
    ctx.stroke();
  }

  // 9. Przysiad Goblet z hantlem (widok z boku)
  drawDbGobletSquat(ctx, W, H, f) {
    const floorY = H - 72;
    const cx = W * 0.5;

    // f=0: stoi prosto, f=1: głęboki przysiad
    const hipX = cx - f * 52;
    const hipY = 232 + f * 78;
    const kneeX = cx + 10 + f * 38;
    const kneeY = 314 + f * 6;
    const ankleX = cx + 2;
    const ankleY = floorY - 12;

    const shX = hipX + 12 + f * 24;
    const shY = hipY - 94 + f * 10;

    // Podświetlenie czworogłowych i pośladków
    this.drawMuscleGlow(ctx, (hipX + kneeX) / 2 + 8, (hipY + kneeY) / 2 - 4, 28, 18, f, '#10b981', 0.5);
    this.drawMuscleGlow(ctx, hipX - 10, hipY + 4, 22, 22, f, '#10b981');

    // Noga dalsza
    this.drawLimb(ctx, hipX + 6, hipY, kneeX + 6, kneeY, 26, SHORTS_DARK);
    this.drawLimb(ctx, kneeX + 6, kneeY, ankleX + 6, ankleY, 18, SKIN_DARK);

    // Noga bliższa
    this.drawLimb(ctx, hipX, hipY, kneeX, kneeY, 28, SHORTS_MAIN);
    this.drawLimb(ctx, kneeX, kneeY, ankleX, ankleY, 19, SKIN_LIGHT);
    this.drawSneaker(ctx, ankleX + 4, floorY - 6, 1);

    // Tułów
    this.drawLimb(ctx, hipX, hipY, shX, shY, 38, SHIRT_DARK);
    this.drawLimb(ctx, hipX - 2, hipY + 4, hipX + 4, hipY - 22, 34, SHORTS_MAIN);

    // Głowa
    this.drawHead(ctx, shX + 12, shY - 42, 68, 'side', 0.08 + f * 0.12, false);

    // Ręce trzymające pionowy hantel przy klatce
    const elX = shX + 12;
    const elY = shY + 48;
    const handX = shX + 38;
    const handY = shY + 24;

    this.drawLimb(ctx, shX, shY + 6, elX, elY, 18, SKIN_LIGHT);
    this.drawLimb(ctx, elX, elY, handX, handY, 15, SKIN_LIGHT);
    this.drawLimb(ctx, shX, shY + 6, shX + 5, shY + 26, 22, SHIRT_MID);

    // Pionowy hantel (Goblet)
    this.drawDumbbell(ctx, handX + 6, handY, Math.PI / 2, 1.0);

    this.drawMotionGuide(ctx, cx - 105, 232, cx - 105, 310, f);
  }

  // 10. Wypychanie nóg na suwnicy 45° (widok z boku)
  drawMachineLegPress(ctx, W, H, f) {
    const floorY = H - 72;
    const baseX = W * 0.28;
    const seatY = floorY - 64;

    // Podstawa i rama suwnicy 45°
    ctx.strokeStyle = METAL_DARK;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(baseX - 60, floorY - 6);
    ctx.lineTo(baseX + 270, floorY - 6);
    ctx.moveTo(baseX + 20, floorY - 6);
    ctx.lineTo(baseX + 235, 92);
    ctx.stroke();

    // Prowadnica stalowa pod kątem 45°
    ctx.strokeStyle = METAL_LIGHT;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(baseX + 65, floorY - 38);
    ctx.lineTo(baseX + 265, 112);
    ctx.stroke();

    // Oparcie skośne
    ctx.strokeStyle = PAD_DARK;
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(baseX - 50, seatY - 76);
    ctx.lineTo(baseX + 24, seatY);
    ctx.lineTo(baseX + 68, seatY);
    ctx.stroke();

    // Tułów oparty pod kątem
    const hipX = baseX + 36;
    const hipY = seatY - 16;
    const shX = baseX - 28;
    const shY = seatY - 78;

    this.drawLimb(ctx, hipX, hipY, shX, shY, 38, SHIRT_DARK);
    this.drawLimb(ctx, hipX, hipY, hipX - 18, hipY - 18, 34, SHORTS_MAIN);

    // Ręce trzymające uchwyty przy siedzisku
    this.drawLimb(ctx, shX + 6, shY + 8, baseX + 18, seatY - 6, 17, SKIN_LIGHT);

    // Głowa
    this.drawHead(ctx, shX - 26, shY - 28, 66, 'side', -0.45, false);

    // Platforma suwnicy (porusza się po linii 45°)
    // f=0: ugięte kolana (blisko), f=1: wypchnięte (daleko)
    const slide = f * 78;
    const footX = baseX + 140 + slide * 0.72;
    const footY = seatY - 94 - slide * 0.68;

    const kneeX = baseX + 74 + slide * 0.36;
    const kneeY = seatY - 92 - slide * 0.14;

    // Podświetlenie czworogłowych uda
    this.drawMuscleGlow(ctx, (hipX + kneeX) / 2, (hipY + kneeY) / 2, 28, 18, f, '#10b981', -0.6);

    // Nogi
    this.drawLimb(ctx, hipX, hipY, kneeX, kneeY, 28, SHORTS_MAIN);
    this.drawLimb(ctx, kneeX, kneeY, footX, footY, 19, SKIN_LIGHT);

    // But na platformie
    ctx.save();
    ctx.translate(footX, footY);
    ctx.rotate(-0.78);
    this.drawSneaker(ctx, 0, -4, 1);
    ctx.restore();

    // Platforma i talerze obciążeniowe
    ctx.save();
    ctx.translate(footX + 16, footY - 12);
    ctx.rotate(-0.78);
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-8, -56, 18, 112, 4);
    ctx.fill();
    ctx.stroke();

    // Okrągłe talerze 20kg
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#a3e635';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(36, 0, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(36, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 11. Allachy / Skłony na wyciągu górnym (Brzuch, widok z boku)
  drawMachineCableCrunch(ctx, W, H, f) {
    const floorY = H - 72;
    const cx = W * 0.44;
    const towerX = W - 125;

    // Mata na podłodze
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(cx - 125, floorY - 8, 210, 8, 4);
    ctx.fill();

    // Wieża wyciągu
    this.drawWeightStack(ctx, towerX, 95, 68, floorY - 95, f * 50);
    const pulleyX = towerX - 38;
    const pulleyY = 78;
    ctx.strokeStyle = METAL_MID;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(towerX + 34, 95);
    ctx.lineTo(towerX + 34, pulleyY);
    ctx.lineTo(pulleyX, pulleyY);
    ctx.stroke();

    // Klęczące nogi (nieruchome biodra!)
    const kneeX = cx + 10;
    const kneeY = floorY - 16;
    const hipX = cx - 12;
    const hipY = floorY - 94;

    this.drawLimb(ctx, kneeX, kneeY, cx - 72, floorY - 16, 18, SKIN_LIGHT);
    this.drawLimb(ctx, hipX, hipY, kneeX, kneeY, 27, SHORTS_MAIN);

    // Zginający się tułów (kręgosłup roluje się w dół)
    const torsoAngle = -1.35 + f * 1.15; // od pionu do głębokiego skłonu
    const shX = hipX + Math.cos(torsoAngle) * 86;
    const shY = hipY + Math.sin(torsoAngle) * 86;

    // Podświetlenie mięśni brzucha
    this.drawMuscleGlow(ctx, (hipX + shX) / 2 + 10, (hipY + shY) / 2 + 10, 24, 28, f, '#ec4899');

    // Tułów wygięty po łuku (quadratic curve)
    ctx.save();
    ctx.strokeStyle = SHIRT_DARK;
    ctx.lineWidth = 38;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.quadraticCurveTo(hipX - 18 * f, (hipY + shY) / 2 - 14 * f, shX, shY);
    ctx.stroke();
    ctx.restore();

    // Głowa
    this.drawHead(ctx, shX + Math.cos(torsoAngle) * 34, shY + Math.sin(torsoAngle) * 34, 64, 'side', torsoAngle + Math.PI / 2, false);

    // Dłonie trzymające sznur przy skroniach
    const handX = shX + Math.cos(torsoAngle + 0.35) * 30;
    const handY = shY + Math.sin(torsoAngle + 0.35) * 30;
    const elX = shX + Math.cos(torsoAngle + 1.0) * 36;
    const elY = shY + Math.sin(torsoAngle + 1.0) * 36;

    // Linka i sznur
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(pulleyX, pulleyY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    this.drawLimb(ctx, shX, shY, elX, elY, 17, SKIN_LIGHT);
    this.drawLimb(ctx, elX, elY, handX, handY, 15, SKIN_LIGHT);
  }

  // 12. Rosyjskie skręty z hantlem (Brzuch / Skośne, widok z przodu)
  drawDbRussianTwist(ctx, W, H, f) {
    const floorY = H - 72;
    const cx = W * 0.5;
    // Skręt płynnie od lewej (-1) do prawej (+1)
    const twist = Math.sin(this.progress * Math.PI * 2);

    // Mata
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(cx - 150, floorY - 8, 300, 8, 4);
    ctx.fill();

    // Nogi ugięte lekko uniesione
    this.drawLimb(ctx, cx - 22, floorY - 26, cx - 38, floorY - 82, 24, SHORTS_MAIN);
    this.drawLimb(ctx, cx + 22, floorY - 26, cx + 38, floorY - 82, 24, SHORTS_MAIN);
    this.drawLimb(ctx, cx - 38, floorY - 82, cx - 26, floorY - 34, 17, SKIN_MID);
    this.drawLimb(ctx, cx + 38, floorY - 82, cx + 26, floorY - 34, 17, SKIN_MID);
    this.drawSneaker(ctx, cx - 28, floorY - 24, -1);
    this.drawSneaker(ctx, cx + 28, floorY - 24, 1);

    // Tułów lekko skręcany
    ctx.fillStyle = SHIRT_DARK;
    ctx.beginPath();
    ctx.moveTo(cx - 42 + twist * 10, 212);
    ctx.lineTo(cx + 42 + twist * 10, 212);
    ctx.lineTo(cx + 30, floorY - 24);
    ctx.lineTo(cx - 30, floorY - 24);
    ctx.closePath();
    ctx.fill();

    // Podświetlenie skośnych brzucha
    this.drawMuscleGlow(ctx, cx + twist * 22, 275, 26, 30, Math.abs(twist), '#ec4899');

    // Głowa podążająca lekko za skrętem
    this.drawHead(ctx, cx + twist * 14, 168, 68, 'front', twist * 0.12, false);

    // Ramiona i hantel przenoszone z boku na bok
    const handX = cx + twist * 84;
    const handY = 278 + Math.abs(twist) * 14;
    this.drawLimb(ctx, cx - 38 + twist * 10, 224, handX - 10, handY, 16, SKIN_LIGHT);
    this.drawLimb(ctx, cx + 38 + twist * 10, 224, handX + 10, handY, 16, SKIN_LIGHT);

    this.drawDumbbell(ctx, handX, handY, twist * 0.3, 0.92);
  }
}
