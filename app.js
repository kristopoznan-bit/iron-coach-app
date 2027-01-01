import { MUSCLE_GROUPS, EXERCISES, WORKOUT_PRESETS } from './exercises.js';
import { ExerciseAnimator } from './animator.js';

// Stan aplikacji
const state = {
  muscleFilter: 'all',
  equipmentFilter: 'all',
  selectedId: EXERCISES[0].id,
  viewMode: 'anim', // 'anim' | 'ai'
  workout: loadWorkout()
};

function loadWorkout() {
  try {
    const raw = localStorage.getItem('iron_coach_workout_v1');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveWorkout() {
  localStorage.setItem('iron_coach_workout_v1', JSON.stringify(state.workout));
  document.getElementById('workoutCountBadge').textContent = state.workout.length;
}

// Inicjalizacja animatora 60 FPS
const canvas = document.getElementById('exerciseCanvas');
const phaseDot = document.getElementById('phaseDot');
const phaseText = document.getElementById('phaseText');
const intensityBar = document.getElementById('intensityBar');
const liveRepCount = document.getElementById('liveRepCount');
const repScrubber = document.getElementById('repScrubber');

const animator = new ExerciseAnimator(canvas, ({ label, color, progress, intensity, repCount }) => {
  phaseDot.style.background = color;
  phaseText.textContent = label;
  intensityBar.style.width = `${Math.round(intensity * 100)}%`;
  liveRepCount.textContent = repCount;
  if (animator.playing) {
    repScrubber.value = Math.round(progress * 100);
  }
});

// ---- RENDEROWANIE MAPY MIĘŚNI I FILTRÓW ----

function renderMuscleChips() {
  const container = document.getElementById('muscleChips');
  container.innerHTML = '';
  MUSCLE_GROUPS.filter((g) => g.id !== 'all').forEach((g) => {
    const btn = document.createElement('button');
    btn.className = `muscle-chip ${state.muscleFilter === g.id ? 'active' : ''}`;
    btn.innerHTML = `<span>${g.icon}</span><span>${g.name}</span>`;
    btn.addEventListener('click', () => {
      state.muscleFilter = state.muscleFilter === g.id ? 'all' : g.id;
      syncMuscleUI();
      renderExerciseList();
    });
    container.appendChild(btn);
  });
}

function syncMuscleUI() {
  renderMuscleChips();
  document.querySelectorAll('.muscle-zone').forEach((z) => {
    const m = z.getAttribute('data-muscle');
    z.classList.toggle('active', state.muscleFilter === m);
  });
}

function getFilteredExercises() {
  return EXERCISES.filter((ex) => {
    const matchMuscle = state.muscleFilter === 'all' || ex.muscleGroup === state.muscleFilter;
    const matchEq = state.equipmentFilter === 'all' || ex.equipment === state.equipmentFilter;
    return matchMuscle && matchEq;
  });
}

function renderExerciseList() {
  const list = document.getElementById('exerciseList');
  const filtered = getFilteredExercises();

  if (filtered.length === 0) {
    list.innerHTML = `<div class="muted" style="padding: 16px; text-align:center;">Brak ćwiczeń dla wybranych filtrów.</div>`;
    return;
  }

  // Jeśli aktualnie wybrane ćwiczenie nie mieści się w filtrze, wybierz pierwsze pasujące
  if (!filtered.some((e) => e.id === state.selectedId)) {
    selectExercise(filtered[0].id);
  }

  list.innerHTML = '';
  filtered.forEach((ex) => {
    const groupColor = MUSCLE_GROUPS.find((g) => g.id === ex.muscleGroup)?.color || '#a3e635';
    const card = document.createElement('div');
    card.className = `exercise-card ${ex.id === state.selectedId ? 'active' : ''}`;
    card.innerHTML = `
      <div>
        <div class="ex-card-title">${ex.name}</div>
        <div class="ex-card-meta">
          <span><span class="ex-dot" style="background:${groupColor}"></span>${ex.muscleGroupName}</span>
          <span>• ${ex.equipment === 'dumbbells' ? '🏋️ Hantle' : '⚙️ Maszyna'}</span>
        </div>
      </div>
      <span class="pill">${ex.defaultSets}×${ex.defaultReps}</span>
    `;
    card.addEventListener('click', () => selectExercise(ex.id));
    list.appendChild(card);
  });
}

function selectExercise(id) {
  const ex = EXERCISES.find((e) => e.id === id);
  if (!ex) return;
  state.selectedId = id;

  // Nagłówek sceny
  document.getElementById('exerciseTitle').textContent = ex.name;
  document.getElementById('tempoTag').textContent = `Tempo: ${ex.tempo}`;

  const badges = document.getElementById('stageBadges');
  badges.innerHTML = `
    <span class="pill accent">${ex.muscleGroupName}</span>
    <span class="pill">${ex.equipment === 'dumbbells' ? '🏋️ Hantle' : '⚙️ Maszyna'}</span>
    <span class="pill">${ex.difficulty}</span>
    <span class="pill">${ex.defaultSets} serie × ${ex.defaultReps}</span>
  `;

  // Podgląd AI (jeśli dostępny dla tej partii)
  const aiModeBtn = document.getElementById('aiModeBtn');
  const aiImg = document.getElementById('aiPreviewImg');
  if (ex.aiImage) {
    aiModeBtn.classList.remove('hidden');
    aiImg.src = ex.aiImage;
  } else {
    aiModeBtn.classList.add('hidden');
    setViewMode('anim');
  }

  // Krok po kroku, mięśnie, oddech, błędy
  document.getElementById('stepsList').innerHTML = ex.steps.map((s) => `<li>${s}</li>`).join('');
  document.getElementById('primaryMuscles').innerHTML = ex.primaryMuscles
    .map((m) => `<span class="pill accent">${m}</span>`)
    .join('');
  document.getElementById('secondaryMuscles').innerHTML = ex.secondaryMuscles
    .map((m) => `<span class="pill">${m}</span>`)
    .join('');
  document.getElementById('breathingText').textContent = ex.breathing;
  document.getElementById('mistakesList').innerHTML = ex.mistakes.map((m) => `<li>${m}</li>`).join('');

  // Aktualizacja animatora
  animator.setExercise(ex);
  liveRepCount.textContent = '0';

  // Podświetlenie aktywnej karty na liście
  document.querySelectorAll('.exercise-card').forEach((el, idx) => {
    const filtered = getFilteredExercises();
    el.classList.toggle('active', filtered[idx]?.id === id);
  });
}

function setViewMode(mode) {
  state.viewMode = mode;
  document.querySelectorAll('.mode-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
  document.getElementById('animView').classList.toggle('hidden', mode !== 'anim');
  document.getElementById('controlsBar').classList.toggle('hidden', mode !== 'anim');
  document.getElementById('aiView').classList.toggle('hidden', mode !== 'ai');
}

// ---- MÓJ TRENING ----

function addExerciseToWorkout(exId) {
  const ex = EXERCISES.find((e) => e.id === exId);
  if (!ex) return;
  const sets = Array.from({ length: ex.defaultSets }, (_, i) => ({
    setNum: i + 1,
    weight: ex.defaultWeight,
    reps: parseInt(ex.defaultReps, 10) || 10,
    done: false
  }));
  state.workout.push({
    uid: Date.now() + Math.random(),
    exerciseId: ex.id,
    name: ex.name,
    equipmentName: ex.equipmentName,
    restSeconds: ex.restSeconds,
    sets
  });
  saveWorkout();
  renderWorkout();
}

function renderWorkout() {
  const container = document.getElementById('workoutList');
  if (state.workout.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 36px 16px;" class="muted">
        Twój plan treningowy jest pusty. Dodaj ćwiczenia z katalogu lub załaduj gotowy plan!
      </div>
    `;
    return;
  }

  container.innerHTML = '';
  state.workout.forEach((item, itemIdx) => {
    const div = document.createElement('div');
    div.className = 'workout-item';
    div.innerHTML = `
      <div class="workout-item-head">
        <div>
          <strong>${item.name}</strong>
          <span class="pill" style="margin-left:8px;">${item.equipmentName}</span>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="secondary-btn" data-action="preview" style="padding:5px 10px; font-size:0.78rem;">🎬 Animacja</button>
          <button class="danger-btn" data-action="remove" style="padding:5px 10px;">Usuń</button>
        </div>
      </div>
      <table class="sets-table">
        <thead>
          <tr><th>Seria</th><th>Ciężar (kg)</th><th>Powtórzenia</th><th>Wykonano</th></tr>
        </thead>
        <tbody>
          ${item.sets
            .map(
              (s, sIdx) => `
            <tr>
              <td>#${s.setNum}</td>
              <td><input type="number" class="set-input" data-field="weight" data-sidx="${sIdx}" value="${s.weight}" min="0" step="2.5" /></td>
              <td><input type="number" class="set-input" data-field="reps" data-sidx="${sIdx}" value="${s.reps}" min="1" /></td>
              <td><input type="checkbox" class="set-check" data-sidx="${sIdx}" ${s.done ? 'checked' : ''} /></td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    `;

    div.querySelector('[data-action="preview"]').addEventListener('click', () => {
      switchTab('catalog');
      selectExercise(item.exerciseId);
    });

    div.querySelector('[data-action="remove"]').addEventListener('click', () => {
      state.workout.splice(itemIdx, 1);
      saveWorkout();
      renderWorkout();
    });

    div.querySelectorAll('.set-input').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const sIdx = Number(e.target.dataset.sidx);
        const field = e.target.dataset.field;
        item.sets[sIdx][field] = Number(e.target.value);
        saveWorkout();
      });
    });

    div.querySelectorAll('.set-check').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        const sIdx = Number(e.target.dataset.sidx);
        item.sets[sIdx].done = e.target.checked;
        saveWorkout();
        if (e.target.checked) {
          setTimerDuration(item.restSeconds);
          startTimer();
          document.getElementById('timerModal').classList.remove('hidden');
        }
      });
    });

    container.appendChild(div);
  });
}

// ---- GOTOWE PLANY ----

function renderPresets() {
  const grid = document.getElementById('presetsGrid');
  grid.innerHTML = '';
  WORKOUT_PRESETS.forEach((preset) => {
    const card = document.createElement('div');
    card.className = 'preset-card';
    const names = preset.exerciseIds
      .map((id) => EXERCISES.find((e) => e.id === id)?.name)
      .filter(Boolean);

    card.innerHTML = `
      <div>
        <h3>${preset.name}</h3>
        <p class="muted" style="margin:4px 0 12px;">${preset.desc}</p>
        <ul>${names.map((n) => `<li>${n}</li>`).join('')}</ul>
      </div>
      <button class="primary-btn">Załaduj do "Mój trening"</button>
    `;
    card.querySelector('button').addEventListener('click', () => {
      state.workout = [];
      preset.exerciseIds.forEach((id) => addExerciseToWorkout(id));
      switchTab('workout');
    });
    grid.appendChild(card);
  });
}

// ---- NAWIGACJA ----

function switchTab(view) {
  document.querySelectorAll('.nav-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.view === view);
  });
  document.getElementById('view-catalog').classList.toggle('hidden', view !== 'catalog');
  document.getElementById('view-workout').classList.toggle('hidden', view !== 'workout');
  document.getElementById('view-presets').classList.toggle('hidden', view !== 'presets');
}

// ---- STOPER ODPOCZYNKU ----

let timerTotal = 90;
let timerLeft = 90;
let timerInterval = null;
const RING_CIRCUMFERENCE = 2 * Math.PI * 68;

function formatSec(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function updateTimerUI() {
  const text = formatSec(timerLeft);
  document.getElementById('timerDisplay').textContent = text;
  document.getElementById('headerTimerText').textContent = `Stoper ${text}`;
  const ratio = timerTotal > 0 ? timerLeft / timerTotal : 0;
  document.getElementById('timerRing').style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - ratio);
  document.getElementById('startStopTimerBtn').textContent = timerInterval ? 'Pauza' : 'Start';
}

function setTimerDuration(sec) {
  stopTimer();
  timerTotal = sec;
  timerLeft = sec;
  document.querySelectorAll('.preset-sec-btn').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.sec) === sec);
  });
  updateTimerUI();
}

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {
    // ignoruj gdy audio zablokowane
  }
}

function startTimer() {
  if (timerInterval) return;
  if (timerLeft <= 0) timerLeft = timerTotal;
  timerInterval = setInterval(() => {
    timerLeft--;
    updateTimerUI();
    if (timerLeft <= 0) {
      stopTimer();
      playBeep();
    }
  }, 1000);
  updateTimerUI();
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  updateTimerUI();
}

// ---- EVENT LISTENERS ----

document.querySelectorAll('.nav-tab').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.view));
});

document.querySelectorAll('.muscle-zone').forEach((zone) => {
  zone.addEventListener('click', () => {
    const m = zone.getAttribute('data-muscle');
    state.muscleFilter = state.muscleFilter === m ? 'all' : m;
    syncMuscleUI();
    renderExerciseList();
  });
});

document.getElementById('resetMuscleBtn').addEventListener('click', () => {
  state.muscleFilter = 'all';
  syncMuscleUI();
  renderExerciseList();
});

document.querySelectorAll('.eq-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.equipmentFilter = btn.dataset.eq;
    document.querySelectorAll('.eq-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderExerciseList();
  });
});

document.querySelectorAll('.mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => setViewMode(btn.dataset.mode));
});

document.getElementById('playPauseBtn').addEventListener('click', (e) => {
  const next = !animator.playing;
  animator.setPlaying(next);
  e.target.textContent = next ? '⏸ Pauza' : '▶ Odtwórz';
});

repScrubber.addEventListener('input', (e) => {
  animator.setPlaying(false);
  document.getElementById('playPauseBtn').textContent = '▶ Odtwórz';
  animator.setProgress(Number(e.target.value) / 100);
});

document.querySelectorAll('.speed-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.speed-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    animator.setSpeed(Number(btn.dataset.speed));
  });
});

document.getElementById('addToWorkoutBtn').addEventListener('click', (e) => {
  addExerciseToWorkout(state.selectedId);
  const btn = e.target;
  const orig = btn.textContent;
  btn.textContent = '✓ Dodano!';
  setTimeout(() => (btn.textContent = orig), 1100);
});

document.getElementById('clearWorkoutBtn').addEventListener('click', () => {
  state.workout = [];
  saveWorkout();
  renderWorkout();
});

// Timer modal events
document.getElementById('openTimerBtn').addEventListener('click', () => {
  document.getElementById('timerModal').classList.remove('hidden');
});
document.getElementById('closeTimerBtn').addEventListener('click', () => {
  document.getElementById('timerModal').classList.add('hidden');
});
document.getElementById('startStopTimerBtn').addEventListener('click', () => {
  if (timerInterval) stopTimer();
  else startTimer();
});
document.getElementById('resetTimerBtn').addEventListener('click', () => setTimerDuration(timerTotal));
document.querySelectorAll('.preset-sec-btn').forEach((b) => {
  b.addEventListener('click', () => setTimerDuration(Number(b.dataset.sec)));
});

// Start aplikacji
syncMuscleUI();
renderExerciseList();
selectExercise(state.selectedId);
renderWorkout();
renderPresets();
saveWorkout();
updateTimerUI();
animator.start();
