// ─── Настройки музыки ────────────────────────────────────────────────
// base играет с пустым хабом, остальные включаются своей флешкой

const tracks = {
  base: {
    name: 'Без флешки', bpm: 90, wave: 'sawtooth', lead: 'sine',
    bass: ['C2', 'G2', 'E2', 'F2'],
    chords: [['C4', 'E4', 'G4'], ['E4', 'G4', 'B4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4']],
    melody: ['E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'C5', 'D5'],
    kick: [0, 4], snare: [2, 6]
  },
  green: {
    name: 'Флешка «Утро»', color: '#a9d24a', edge: '#789a22', bpm: 100, wave: 'triangle', lead: 'triangle',
    bass: ['D2', 'A2', 'B1', 'G2'],
    chords: [['D4', 'F#4', 'A4'], ['C#4', 'E4', 'A4'], ['B3', 'D4', 'F#4'], ['B3', 'D4', 'G4']],
    melody: ['F#5', 'A5', 'D6', 'A5', 'B5', 'A5', 'F#5', 'E5'],
    kick: [0, 4], snare: [2, 6]
  },
  blue: {
    name: 'Флешка «Ночь»', color: '#8fc4ee', edge: '#5688b3', bpm: 68, wave: 'sine', lead: 'sine',
    bass: ['A1', 'F2', 'D2', 'E2'],
    chords: [['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['D3', 'F3', 'A3', 'C4'], ['E3', 'G3', 'B3', 'D4']],
    melody: ['E5', 'C5', 'A4', 'B4', 'C5', 'E5', 'D5', 'B4'],
    kick: [0], snare: [4]
  },
  orange: {
    name: 'Флешка «Танцы»', color: '#ff9433', edge: '#bd5c0a', bpm: 122, wave: 'square', lead: 'square',
    bass: ['F2', 'F2', 'G2', 'A2'],
    chords: [['F4', 'A4', 'C5'], ['D4', 'F4', 'A4'], ['G4', 'B4', 'D5'], ['A4', 'C5', 'E5']],
    melody: ['A5', 'C6', 'A5', 'G5', 'E5', 'G5', 'A5', 'E5'],
    kick: [0, 2, 4, 6], snare: [2, 6]
  },
  yellow: {
    name: 'Флешка «Мечта»', color: '#f5cc41', edge: '#b48c0e', bpm: 80, wave: 'triangle', lead: 'sine',
    bass: ['Eb2', 'C2', 'Ab1', 'Bb1'],
    chords: [['Eb4', 'G4', 'Bb4', 'D5'], ['C4', 'Eb4', 'G4', 'Bb4'], ['Ab3', 'C4', 'Eb4', 'G4'], ['Bb3', 'D4', 'F4', 'Ab4']],
    melody: ['G5', 'Bb5', 'F5', 'Eb5', 'D5', 'F5', 'G5', 'Bb4'],
    kick: [0, 5], snare: [4]
  }
}

const bassSynthSettings = {
  volume: -8,
  envelope: { attack: 0.05, decay: 0.2, sustain: 0.3, release: 1.2 },
  oscillator: { type: 'sawtooth' }
}

const chordSynthSettings = {
  volume: -18,
  envelope: { attack: 0.6, decay: 0.3, sustain: 0.7, release: 1.8 },
  oscillator: { type: 'triangle' }
}

const melodySynthSettings = {
  volume: -12,
  envelope: { attack: 0.005, decay: 0.4, sustain: 0, release: 0.8 },
  oscillator: { type: 'sine' }
}

// ─── Кнопки прибора: порядок как на картинке, слева направо ──────────

const icons = {
  sea: 'M2 9q3-4 5 0t5 0t5 0t5 0M2 16q3-4 5 0t5 0t5 0t5 0',
  gulls: 'M2 11q4-5 6 1q2-6 6-1M11 17q3-4 5 1q2-5 6-1',
  rain: 'M7 13h10a4 4 0 000-8a6 6 0 00-11 2a3 3 0 001 6M8 17l-1 3M13 17l-1 3M18 17l-1 3',
  thunder: 'M13 2L5 14h6l-1 8l9-13h-6z',
  wind: 'M3 8h11a3 3 0 10-3-3M3 13h16a3 3 0 11-3 3M3 18h7',
  fire: 'M12 3c1 5 7 7 6 12a6 6 0 01-12 0c0-3 2-4 3-6c1 2 2 2 2 3c2-3 0-6 1-9',
  birds: 'M5 14a6 5 0 0011 0l5-8h-8a4 4 0 00-4 4L3 8M9 19l-1 3M13 19v3',
  night: 'M19 15A8 8 0 019 4a8.5 8.5 0 1010 11M16 4v4M14 6h4',
  stream: 'M5 3q8 5 0 10t0 8M13 3q8 5 0 10t0 8',
  frogs: 'M4 15a8 6 0 0016 0a8 6 0 00-16 0M6 7a2 2 0 104 0a2 2 0 10-4 0M14 7a2 2 0 104 0a2 2 0 10-4 0M8 15q4 3 8 0',
  beat: 'M3 9a9 3 0 0018 0a9 3 0 00-18 0v8a9 3 0 0018 0V9M7 2l5 6l5-6',
  bass: 'M2 12q5-12 10 0t10 0',
  chords: 'M4 6h16M4 12h16M4 18h16',
  melody: 'M9 18V5l11-2v13M9 18a3 3 0 11-6 0a3 3 0 016 0M20 16a3 3 0 11-6 0a3 3 0 016 0',
  stop: 'M7 7h10v10H7z'
}

const keys = [
  { id: 'sea', name: 'Море', round: true, code: 'Digit1' },
  { id: 'gulls', name: 'Чайки', code: 'Digit2' },
  { id: 'rain', name: 'Дождь', code: 'Digit3' },
  { id: 'thunder', name: 'Гроза', code: 'Digit4' },
  { id: 'wind', name: 'Ветер', round: true, code: 'Digit5' },
  { id: 'fire', name: 'Костёр', code: 'KeyQ' },
  { id: 'birds', name: 'Птицы', code: 'KeyW' },
  { id: 'night', name: 'Ночь и сверчки', round: true, code: 'KeyE' },
  { id: 'stream', name: 'Ручей', code: 'KeyR' },
  { id: 'frogs', name: 'Лягушки', code: 'KeyT' },
  { id: 'beat', name: 'Бит', code: 'KeyA', music: true },
  { id: 'bass', name: 'Бас', code: 'KeyS', music: true },
  { id: 'chords', name: 'Аккорды', code: 'KeyD', music: true },
  { id: 'melody', name: 'Мелодия', code: 'KeyF', music: true },
  { id: 'stop', name: 'Выключить всё', round: true, code: 'Space' }
]

// Пэды: два верхних ряда меняют все звуки, два нижних — ударные
const pads = [
  { fx: 'echo', name: 'Эхо', code: 'KeyZ' },
  { fx: 'cave', name: 'Пещера', code: 'KeyX' },
  { fx: 'water', name: 'Под водой', code: 'KeyC' },
  { fx: 'radio', name: 'Старое радио', code: 'KeyV' },
  { fx: 'waves', name: 'Плывущий звук', code: 'KeyB' },
  { fx: 'shake', name: 'Дрожь', code: 'KeyN' },
  { drum: 'BT7A0D7', name: 'Бочка' },
  { drum: 'ST0T3S7', name: 'Малый' },
  { drum: 'HHCD6', name: 'Хэт' },
  { drum: 'HANDCLP1', name: 'Хлопок' },
  { drum: 'LT3D3', name: 'Том' },
  { drum: 'CSHD4', name: 'Крэш' }
]

const padIcons = {
  echo: 'M5 12h.1M9 8q4 4 0 8M13 5q7 7 0 14M17 2q10 10 0 20',
  cave: 'M2 21q0-18 10-18t10 18M8 21q0-9 4-9t4 9',
  water: 'M12 3q7 9 6 13a6 6 0 01-12 0q-1-4 6-13',
  radio: 'M3 9h18v11H3zM6 9l11-6M7 14.5a2 2 0 104 0a2 2 0 10-4 0M15 13h3M15 16h3',
  waves: 'M2 8q5-6 10 0t10 0M2 16q5-6 10 0t10 0',
  shake: 'M2 12l3-6l3 12l3-12l3 12l3-12l3 12l2-6'
}

// Контроллер крутит только выбранный звук
const faders = [
  { param: 'volume', name: 'Громкость' },
  { param: 'power', name: 'Сила' },
  { param: 'tone', name: 'Высота' }
]

const defaults = { volume: 0.7, power: 0.5, tone: 0.5, pan: 0.5 }

// ─── Аудио ───────────────────────────────────────────────────────────

let audio = null
let track = 'base'
let selected = null // звук, который сейчас регулирует контроллер
const playing = new Set()
const settings = {} // настройки каждого звука
const channels = {}
const natureKits = {}
const padNodes = []
const keyButtons = {}
const driveNodes = {}
const slots = [null, null, null, null]
let history = [] // порядок вставки флешек: играет последняя
let flow = {}

const isMusic = (id) => keys.find((k) => k.id === id).music
const nameOf = (id) => keys.find((k) => k.id === id).name

function settingsOf(id) {
  settings[id] ??= { ...defaults, fx: new Set() }
  return settings[id]
}

// Отдельный канал на каждый звук:
// вход → эффекты → высота → громкость → лево/право
function createChannel(id) {
  const input = new Tone.Gain(1)
  const water = new Tone.Filter({ frequency: 20000, type: 'lowpass', rolloff: -24 })
  const high = new Tone.Filter(20, 'highpass')
  const color = new Tone.Filter(20000, 'lowpass')
  const volume = new Tone.Gain(1)
  const panner = new Tone.Panner(0).connect(audio.master)
  const echo = new Tone.Gain(0).connect(audio.echo)
  const cave = new Tone.Gain(0).connect(audio.cave)
  volume.connect(panner)
  panner.connect(echo)
  panner.connect(cave)
  input.chain(water, high, color, volume)
  const inserts = {} // тяжёлые эффекты создаются только когда понадобились

  function addInsert(name) {
    const node = {
      radio: () => new Tone.Distortion({ distortion: 0.6, wet: 0 }),
      waves: () => new Tone.Chorus({ frequency: 0.7, delayTime: 12, depth: 1, feedback: 0.4, wet: 0 }).start(),
      shake: () => new Tone.Tremolo({ frequency: 9, depth: 1, wet: 0 }).start()
    }[name]()
    inserts[name] = node
    color.disconnect()
    Object.values(inserts).forEach((n) => n.disconnect())
    color.chain(...Object.values(inserts), volume)
  }

  function apply() {
    const s = settingsOf(id)
    const has = (fx) => s.fx.has(fx)
    for (const name of ['radio', 'waves', 'shake']) {
      if (has(name) && !inserts[name]) addInsert(name)
      inserts[name]?.wet.rampTo(has(name) ? (name === 'radio' ? 0.7 : 1) : 0, 0.15)
    }
    water.frequency.rampTo(has('water') ? 450 : 20000, 0.2)
    high.frequency.rampTo(has('radio') ? 800 : 20, 0.2)
    // У музыки высота — это яркость тембра, у природы она меняет сами звуки
    const bright = isMusic(id) ? 200 * Math.pow(100, s.tone) : 20000
    color.frequency.rampTo(has('radio') ? Math.min(bright, 2600) : bright, 0.1)
    volume.gain.rampTo(s.volume * s.volume * 2, 0.05)
    panner.pan.rampTo(s.pan * 2 - 1, 0.05)
    echo.gain.rampTo(has('echo') ? 0.7 : 0, 0.1)
    cave.gain.rampTo(has('cave') ? 1.1 : 0, 0.2)
    natureKits[id]?.update()
    if (id === 'beat') {
      Object.values(audio.beatDrums).forEach((p) => (p.playbackRate = Math.pow(2, s.tone - 0.5)))
    }
  }

  apply()
  return { input, apply }
}

function channelOf(id) {
  channels[id] ??= createChannel(id)
  return channels[id]
}

function initWebAudio() {
  if (audio) return Tone.start()
  Tone.start()

  const analyser = new Tone.Analyser('waveform', 512)
  const master = new Tone.Limiter(-2).toDestination()
  master.connect(analyser)

  audio = {
    analyser,
    master,
    echo: new Tone.FeedbackDelay({ delayTime: 0.33, feedback: 0.55, wet: 1 }).connect(master),
    cave: new Tone.Reverb({ wet: 1, decay: 6 }).connect(master),
    drums: {},
    beatDrums: {},
    layers: {}
  }
  for (const id of ['beat', 'bass', 'chords', 'melody']) {
    audio.layers[id] = new Tone.Gain(0)
  }
  for (const id of Object.keys(audio.layers)) {
    audio.layers[id].connect(channelOf(id).input)
  }

  // Декодируем сэмплы из base64
  Object.entries(drumSamples).forEach(async ([name, data]) => {
    const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
    const buffer = await Tone.getContext().rawContext.decodeAudioData(bytes.buffer)
    audio.drums[name] = new Tone.Player(buffer).connect(master)
    audio.beatDrums[name] = new Tone.Player(buffer).connect(audio.layers.beat)
  })

  initTransport()
  initParts()
}

function initTransport() {
  const transport = Tone.getTransport()
  transport.bpm.value = tracks[track].bpm
  knobs.tempo.set((tracks[track].bpm - 50) / 110)
  transport.start()
}

function initParts() {
  const bass = new Tone.PolySynth(Tone.Synth, bassSynthSettings).connect(audio.layers.bass)
  const chords = new Tone.PolySynth(Tone.Synth, chordSynthSettings).connect(audio.layers.chords)
  const melody = new Tone.PolySynth(Tone.Synth, melodySynthSettings).connect(audio.layers.melody)
  audio.synths = { bass, melody }
  applyTimbre()
  let step = 0

  // Один шаг = восьмая нота, круг = 4 такта
  new Tone.Loop((time) => {
    const t = tracks[track]
    const bar = Math.floor(step / 8) % 4
    const beat = step % 8

    // Сила партии: мало — редкие ноты, много — плотнее
    const power = (id) => settingsOf(id).power

    const bassSteps = power('bass') > 0.7 ? [0, 2, 4, 6] : power('bass') < 0.3 ? [0] : [0, 4]
    if (playing.has('bass') && bassSteps.includes(beat)) {
      bass.triggerAttackRelease(t.bass[bar], power('bass') > 0.7 ? '8n' : '4n', time)
    }
    const chordSteps = power('chords') > 0.7 ? [0, 3, 6] : [0]
    if (playing.has('chords') && chordSteps.includes(beat)) {
      chords.triggerAttackRelease(t.chords[bar], power('chords') > 0.7 ? '8n' : '1m', time)
    }
    const every = power('melody') > 0.7 ? 1 : power('melody') < 0.3 ? 4 : 2
    if (playing.has('melody') && beat % every === 0) {
      const note = t.melody[Math.floor(step / every) % t.melody.length]
      melody.triggerAttackRelease(note, '8n', time)
    }
    if (playing.has('beat')) {
      const p = power('beat')
      const hits = [
        t.kick.includes(beat) && 'BT7A0D7',
        p >= 0.3 && t.snare.includes(beat) && 'ST0T3S7',
        p >= 0.3 && 'HHCD6',
        p > 0.7 && beat % 2 === 1 && 'HANDCLP1'
      ]
      hits.filter(Boolean).forEach((name) => {
        const player = audio.beatDrums[name]
        if (!player?.loaded) return
        player.start(time)
        Tone.getDraw().schedule(() => flashPad(pads.findIndex((p) => p.drum === name)), time)
      })
    }
    step++
  }, '8n').start(0)
}

function applyTimbre() {
  const t = tracks[track]
  const quiet = (type) => (type === 'square' ? -8 : 0)
  audio.synths.bass.set({ oscillator: { type: t.wave }, volume: -8 + quiet(t.wave) })
  audio.synths.melody.set({ oscillator: { type: t.lead }, volume: -12 + quiet(t.lead) })
}

// ─── Действия ────────────────────────────────────────────────────────

// Нажатие на звук:
// выключен → включить и выбрать; играет, но не выбран → выбрать;
// играет и выбран → выключить
function toggle(id) {
  initWebAudio()
  if (id === 'stop') {
    ;[...playing].forEach((p) => setPlaying(p, false))
    select(null)
    return
  }
  if (!playing.has(id)) {
    setPlaying(id, true)
    select(id)
  } else if (selected !== id) {
    select(id)
  } else {
    setPlaying(id, false)
    select([...playing].at(-1) ?? null)
  }
}

function setPlaying(id, on) {
  on ? playing.add(id) : playing.delete(id)

  if (isMusic(id)) {
    audio.layers[id].gain.rampTo(on ? 1 : 0, 0.15)
  } else if (on) {
    const kit = createKit(channelOf(id).input, settingsOf(id))
    natureSounds[id](kit, () => Screen.lightning())
    natureKits[id] = kit
    Screen.state.active.add(id)
  } else {
    natureKits[id]?.stop()
    delete natureKits[id]
    Screen.state.active.delete(id)
  }

  keyButtons[id].classList.toggle('isOn', on)
  keyButtons[id].setAttribute('aria-pressed', on)
  updateCables()
}

// Переносит контроллер на выбранный звук: фейдеры встают на его значения
function select(id) {
  selected = id
  keys.forEach((k) => keyButtons[k.id]?.classList.toggle('isSelected', k.id === id))
  showSettings()
}

function showSettings() {
  const s = selected ? settingsOf(selected) : { ...defaults, fx: new Set() }
  faders.forEach((f) => f.show(s[f.param]))
  knobs.pan.set(s.pan)
  pads.forEach((pad, i) => {
    if (!pad.fx) return
    padNodes[i].classList.toggle('isOn', s.fx.has(pad.fx))
    padNodes[i].setAttribute('aria-pressed', s.fx.has(pad.fx))
  })
  Screen.state.fx = s.fx
  updateCables()
}

function setParam(param, value) {
  if (!selected) return
  initWebAudio()
  settingsOf(selected)[param] = value
  channelOf(selected).apply()
  showSettings()
}

function updateCables() {
  flow.white.classList.toggle('isOn', selected !== null)
  flow.orange.classList.toggle('isOn', history.length > 0)
}

function toggleEffect(id) {
  if (!selected) return
  initWebAudio()
  const s = settingsOf(selected)
  const on = !s.fx.has(id)
  on ? s.fx.add(id) : s.fx.delete(id)
  channelOf(selected).apply()
  showSettings()
}

// ─── Флешки ──────────────────────────────────────────────────────────
// insertDrive и ejectDrive — это и есть точка подключения физических флешек

function placeDrive(id) {
  const { node, home } = driveNodes[id]
  const slot = slots.indexOf(id)
  const inserted = slot >= 0
  node.style.transform = inserted
    ? `translate(${Art.ports[slot][0]}px, ${Art.ports[slot][1] + 4}px) rotate(0deg)`
    : `translate(${home[0]}px, ${home[1]}px) rotate(${home[2]}deg)`
  node.classList.toggle('isIn', inserted)
  node.setAttribute('aria-pressed', inserted)
}

function switchTrack() {
  track = history.at(-1) || 'base'
  Tone.getTransport().bpm.rampTo(tracks[track].bpm, 0.5)
  knobs.tempo.set((tracks[track].bpm - 50) / 110)
  applyTimbre()
  updateCables()
}

function insertDrive(id, slot = slots.indexOf(null)) {
  if (!driveNodes[id]) return
  initWebAudio()
  if (slots.includes(id)) return
  if (slots[slot] !== null) slot = slots.indexOf(null)
  slots[slot] = id
  history.push(id)
  placeDrive(id)
  switchTrack()
  // Если музыка молчит, флешка запускает все четыре партии
  const parts = ['beat', 'bass', 'chords', 'melody']
  if (!parts.some((p) => playing.has(p))) {
    parts.forEach((p) => setPlaying(p, true))
    select('melody')
  }
}

function ejectDrive(id) {
  const slot = slots.indexOf(id)
  if (slot < 0) return placeDrive(id)
  initWebAudio()
  slots[slot] = null
  history = history.filter((d) => d !== id)
  placeDrive(id)
  switchTrack()
}

const toggleDrive = (id) => (slots.includes(id) ? ejectDrive(id) : insertDrive(id))

window.island = { insertDrive, ejectDrive, toggleDrive }

function flashPad(index) {
  const pad = padNodes[index]
  if (!pad) return
  pad.classList.add('isHit')
  setTimeout(() => pad.classList.remove('isHit'), 110)
}

function hitPad(index) {
  const pad = pads[index]
  if (pad.fx) return toggleEffect(pad.fx)
  initWebAudio()
  const play = () => audio.drums[pad.drum]?.start()
  audio.drums[pad.drum] ? play() : setTimeout(play, 150)
  flashPad(index)
}

// ─── Интерфейс ───────────────────────────────────────────────────────

const knobs = {}
let ready = false // пока интерфейс строится, настройки не пишем

// Делает SVG-группу настоящей кнопкой
function asButton(node, name, onPress) {
  node.classList.add('Hot')
  node.setAttribute('role', 'button')
  node.setAttribute('tabindex', 0)
  node.setAttribute('aria-label', name)
  Art.svg('title', {}, node).textContent = name
  if (!onPress) return
  node.addEventListener('click', onPress)
  node.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    e.stopPropagation()
    onPress()
  })
}

// Точка на экране → координаты сцены
function toStage(e) {
  const box = document.getElementById('art').getBoundingClientRect()
  return [(e.clientX - box.left) / stageScale, (e.clientY - box.top) / stageScale]
}

// Перетаскивание и стрелки для крутилок и фейдеров
function draggable(node, label, get, set, fromDrag) {
  node.classList.add('Hot', 'Drag')
  node.setAttribute('role', 'slider')
  node.setAttribute('aria-label', label)
  node.setAttribute('aria-valuemin', 0)
  node.setAttribute('aria-valuemax', 100)
  node.setAttribute('tabindex', 0)
  const title = Art.svg('title', {}, node)
  const refresh = (value) => {
    node.setAttribute('aria-valuenow', Math.round(value * 100))
    title.textContent = `${label}: ${Math.round(value * 100)}`
  }
  const update = (v) => {
    const value = Math.max(0, Math.min(1, v))
    set(value)
    refresh(value)
  }
  node.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    node.setPointerCapture(e.pointerId)
    initWebAudio()
    const start = { point: toStage(e), value: get() }
    node.onpointermove = (m) => {
      const [x, y] = toStage(m)
      update(fromDrag(start, x - start.point[0], y - start.point[1]))
    }
    node.onpointerup = node.onpointercancel = () => (node.onpointermove = null)
  })
  node.addEventListener('wheel', (e) => {
    e.preventDefault()
    initWebAudio()
    update(get() - Math.sign(e.deltaY) * 0.04)
  })
  node.addEventListener('keydown', (e) => {
    const dir = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
    if (!dir) return
    e.preventDefault()
    initWebAudio()
    update(get() + dir * 0.05)
  })
  update(get())
  return refresh
}

function createKnob(knob, { label, value, onChange }) {
  const state = {
    value,
    set(v) {
      state.value = v
      knob.turn(v)
    }
  }
  draggable(
    knob.node,
    label,
    () => state.value,
    (v) => {
      state.set(v)
      onChange(v)
    },
    (start, mx, my) => start.value + (mx - my) / 180
  )
  return state
}

function createDrive(root, id, home) {
  const t = tracks[id]
  const node = Art.drive(root, t.color, t.edge)
  asButton(node, t.name)
  driveNodes[id] = { node, home }

  node.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    node.setPointerCapture(e.pointerId)
    const start = toStage(e)
    let moved = false
    node.onpointermove = (m) => {
      const [x, y] = toStage(m)
      if (Math.hypot(x - start[0], y - start[1]) > 8) moved = true
      if (!moved) return
      node.classList.add('isDragged')
      node.classList.remove('isIn')
      node.style.transform = `translate(${x}px, ${y - 30}px) rotate(0deg)`
    }
    node.onpointerup = (u) => {
      node.onpointermove = node.onpointerup = node.onpointercancel = null
      node.classList.remove('isDragged')
      if (!moved) return toggleDrive(id)
      const [x, y] = toStage(u)
      const slot = Art.ports.findIndex(([px, py]) => Math.abs(x - px) < 55 && Math.abs(y - py) < 100)
      // Бросили мимо хаба: флешка возвращается на стол
      if (slot < 0) return ejectDrive(id)
      if (slots.includes(id)) ejectDrive(id)
      insertDrive(id, slot)
    }
    node.onpointercancel = () => {
      node.onpointermove = node.onpointerup = null
      node.classList.remove('isDragged')
      placeDrive(id)
    }
  })
  node.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    e.stopPropagation()
    toggleDrive(id)
  })
  placeDrive(id)
}

const keyLooks = ['orange', 'cream', 'grey', 'cream', 'yellow', 'grey', 'cream', 'blue', 'cream', 'grey', 'cream', 'grey', 'cream', 'grey', 'orange']

function createInterface() {
  const root = document.getElementById('art')
  Art.setup(root)
  Art.device(root)
  flow = Art.cables(root)

  keys.forEach((key, i) => {
    const node = Art.key(root, i, keyLooks[i], key.round, icons[key.id])
    asButton(node, key.name, () => toggle(key.id))
    if (key.id !== 'stop') node.setAttribute('aria-pressed', false)
    keyButtons[key.id] = node
  })

  knobs.tempo = createKnob(Art.tempoKnob(root), {
    value: 0.36,
    label: 'Темп музыки',
    onChange: (v) => audio && (Tone.getTransport().bpm.value = 50 + v * 110)
  })

  Art.controller(root)
  pads.forEach((pad, i) => {
    const node = Art.pad(root, i, padIcons[pad.fx])
    if (pad.fx) node.setAttribute('aria-pressed', false)
    asButton(node, pad.name)
    node.addEventListener('pointerdown', (e) => {
      e.preventDefault()
      hitPad(i)
    })
    node.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      e.stopPropagation()
      hitPad(i)
    })
    padNodes.push(node)
  })

  faders.forEach((f, i) => {
    Art.slot(root, i)
    Object.assign(f, Art.faderLine(i))
  })
  faders.forEach((f, i) => {
    const node = Art.faderCap(root, i)
    node.classList.add('Fader')
    const dx = f.bottom[0] - f.top[0]
    const dy = f.bottom[1] - f.top[1]
    const move = (v) => {
      // 1 = верх прорези, 0 = низ
      const p = 0.9 - v * 0.8
      node.setAttribute('transform', `translate(${f.top[0] + dx * p} ${f.top[1] + dy * p})`)
    }
    f.value = defaults[f.param]
    const refresh = draggable(
      node,
      f.name,
      () => f.value,
      (v) => {
        f.value = v
        move(v)
        if (ready) setParam(f.param, v)
      },
      (start, mx, my) => start.value - (mx * dx + my * dy) / (dx * dx + dy * dy) / 0.8
    )
    f.show = (v) => {
      f.value = v
      move(v)
      refresh(v)
    }
  })

  Art.jackPlug(root)
  knobs.pan = createKnob(Art.filterKnob(root), {
    value: 0.5,
    label: 'Слева или справа',
    onChange: (v) => ready && setParam('pan', v)
  })

  Art.hub(root)
  const homes = { green: [898, 958, -80], blue: [1048, 972, -96], orange: [1200, 956, -76], yellow: [1352, 970, -100] }
  Object.entries(homes).forEach(([id, home]) => createDrive(root, id, home))

  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
    // 6–9 вставляют и вынимают флешки (сюда же может "печатать" внешняя плата)
    const driveId = { Digit6: 'green', Digit7: 'blue', Digit8: 'orange', Digit9: 'yellow' }[e.code]
    if (driveId) return toggleDrive(driveId)
    const pad = pads.find((p) => p.code === e.code)
    if (pad) return toggleEffect(pad.fx)
    if (e.code === 'Space' && e.target.closest('button')) return
    const key = keys.find((k) => k.code === e.code)
    if (!key) return
    e.preventDefault()
    toggle(key.id)
  })
}

// ─── Масштаб и перспектива экрана ────────────────────────────────────

let stageScale = 1

// Натягивает прямоугольный canvas на четыре угла экрана
function fitToQuad(node, w, h, quad) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = quad
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3
  const den = dx1 * dy2 - dx2 * dy1
  const g = (dx3 * dy2 - dx2 * dy3) / den
  const k = (dx1 * dy3 - dx3 * dy1) / den
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3
  node.style.transform = `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${k / h},0,0,1,0,${x0},${y0},0,1)`
}

// Сцена целиком вписывается в окно, стена и стол продолжаются до краёв
function resize() {
  const viewport = document.getElementById('viewport')
  const { clientWidth: width, clientHeight: height } = viewport
  // Видимая часть сцены, где стоят инструменты
  const box = { x: 40, y: 0, w: 1440, h: 1024 }
  stageScale = Math.min(width / box.w, height / box.h)
  const left = (width - box.w * stageScale) / 2 - box.x * stageScale
  const top = (height - box.h * stageScale) / 2
  document.getElementById('stage').style.transform =
    `translate(${left}px, ${top}px) scale(${stageScale})`
}

function draw(time) {
  const values = audio ? audio.analyser.getValue() : idleWave(time)
  const hasMusic = keys.some((k) => k.music && playing.has(k.id))
  Screen.render(time, playing.size ? values : idleWave(time), hasMusic)
  requestAnimationFrame(draw)
}

// Спокойная волна, пока ничего не играет
const idle = new Float32Array(512)
function idleWave(time) {
  for (let i = 0; i < idle.length; i++) {
    idle[i] = Math.sin(i * 0.9) * Math.pow(Math.sin(i * 0.031 + time / 900), 4) * 0.28
  }
  return idle
}

createInterface()
ready = true
showSettings()
fitToQuad(document.getElementById('screen'), 800, 500, Art.screenQuad)
resize()
window.addEventListener('resize', resize)
requestAnimationFrame(draw)
