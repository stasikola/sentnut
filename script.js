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
    scene: ['stream', 'wind', 'sea', 'birds'],
    name: 'Флешка «Утро»', color: '#a9d24a', edge: '#789a22', bpm: 100, wave: 'triangle', lead: 'triangle',
    bass: ['D2', 'A2', 'B1', 'G2'],
    chords: [['D4', 'F#4', 'A4'], ['C#4', 'E4', 'A4'], ['B3', 'D4', 'F#4'], ['B3', 'D4', 'G4']],
    melody: ['F#5', 'A5', 'D6', 'A5', 'B5', 'A5', 'F#5', 'E5'],
    kick: [0, 4], snare: [2, 6]
  },
  blue: {
    scene: ['stream', 'frogs', 'fire', 'night'],
    name: 'Флешка «Ночь»', color: '#8fc4ee', edge: '#5688b3', bpm: 68, wave: 'sine', lead: 'sine',
    bass: ['A1', 'F2', 'D2', 'E2'],
    chords: [['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['D3', 'F3', 'A3', 'C4'], ['E3', 'G3', 'B3', 'D4']],
    melody: ['E5', 'C5', 'A4', 'B4', 'C5', 'E5', 'D5', 'B4'],
    kick: [0], snare: [4]
  },
  orange: {
    scene: ['sea', 'wind', 'rain', 'thunder'],
    name: 'Флешка «Шторм»', color: '#ff9433', edge: '#bd5c0a', bpm: 122, wave: 'square', lead: 'square',
    bass: ['F2', 'F2', 'G2', 'A2'],
    chords: [['F4', 'A4', 'C5'], ['D4', 'F4', 'A4'], ['G4', 'B4', 'D5'], ['A4', 'C5', 'E5']],
    melody: ['A5', 'C6', 'A5', 'G5', 'E5', 'G5', 'A5', 'E5'],
    kick: [0, 2, 4, 6], snare: [2, 6]
  },
  yellow: {
    scene: ['chords', 'bells', 'sparkle', 'fireworks', 'box'],
    name: 'Флешка «Новый год»', color: '#f5cc41', edge: '#b48c0e', bpm: 116, wave: 'triangle', lead: 'sine',
    bass: ['C2', 'F2', 'D2', 'G2'],
    chords: [['C4', 'E4', 'G4'], ['F4', 'A4', 'C5'], ['D4', 'F4', 'A4'], ['G3', 'B3', 'D4']],
    melody: ['E5', 'C5', 'A5', 'F5', 'D5', 'A5', 'B4', 'D5'],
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

const winterKeys = [
  ['bells', 'Бубенцы', 'yellow', 'M5 15l2-3V9a5 5 0 0110 0v3l2 3v2H5zM10 20q2 3 4 0M12 2v2'],
  ['blizzard', 'Метель', 'blue', 'M12 2v20M3 7l18 10M3 17L21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l3-1-1-4M18 19l-1-4 3-1'],
  ['steps', 'Хруст снега', 'cream', 'M4 13Q1 2 7 3q4 1 2 10zM5 16h4v3H6zM15 16Q12 6 18 6q5 1 2 10zM15 19h4l-1 3h-3z'],
  ['fireworks', 'Фейерверк', 'orange', 'M12 2v5M3 11h5M16 11h5M5 4l4 4M19 4l-4 4M5 18l4-4M19 18l-4-4M12 14q0 6-3 8'],
  ['chimes', 'Куранты', 'grey', 'M3 12a9 9 0 1018 0 9 9 0 10-18 0M12 6v6l4 2'],
  ['gifts', 'Шорох подарков', 'cream', 'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8Q3 6 7 3q3-2 5 5Q15 0 18 4q2 3-6 4'],
  ['glasses', 'Звон бокалов', 'cream', 'M4 3l7 2-2 6q-5 3-6-2zM6 12l-2 7M2 19l5 1M13 5l7-2 1 6q-1 5-6 2zM18 12l2 7M17 20l5-1'],
  ['sleigh', 'Сани', 'blue', 'M2 18h16q5 0 3-5M4 6l2 7h12l-2-4H5M8 13v5M15 13v5'],
  ['box', 'Музыкальная шкатулка', 'grey', 'M3 14h18v7H3zM3 14L1 8l6 1M14 9a3 2 0 11-6 0 3 2 0 116 0V2l6 2M11 17h2'],
  ['sparkle', 'Волшебный перелив', 'yellow', 'M9 4l2 7 6 2-6 2-2 7-2-7-6-2 6-2zM18 1l1 4 4 1-4 1-1 4-1-4-4-1 4-1z']
].map(([id, name, color, icon], index) => ({ id, name, color, icon, index, winter: true }))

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
  { id: 'stop', name: 'Выключить всё', round: true, code: 'Space' },
  ...winterKeys
]

// Пэды: верхние два ряда меняют выбранный звук, нижние — весь микс
const pads = [
  { fx: 'echo', name: 'Эхо', code: 'KeyZ' },
  { fx: 'cave', name: 'Пещера', code: 'KeyX' },
  { fx: 'water', name: 'Под водой', code: 'KeyC' },
  { fx: 'radio', name: 'Старое радио', code: 'KeyV' },
  { fx: 'waves', name: 'Плывущий звук', code: 'KeyB' },
  { fx: 'shake', name: 'Дрожь', code: 'KeyN' },
  { mix: 'dub', name: 'Даб-эхо', code: 'KeyY' },
  { mix: 'lp', name: 'Фильтр низких частот', code: 'KeyU' },
  { mix: 'wow', name: 'Детонация плёнки', code: 'KeyI' },
  { mix: 'comp', name: 'Компрессия', code: 'KeyH' },
  { mix: 'swing', name: 'Свинг', code: 'KeyJ' },
  { mix: 'half', name: 'Половинный темп', code: 'KeyK' }
]

const padIcons = {
  dub: 'M3 8h13a5 5 0 010 10H9M7 4L3 8l4 4M12 15l-3 3 3 3',
  lp: 'M2 6h7c6 0 5 12 13 12M3 12v6M7 12v6M11 15v3',
  wow: 'M2 12a5 5 0 1010 0 5 5 0 10-10 0M12 12a5 5 0 1010 0 5 5 0 10-10 0M7 12h.2M17 12h.2M7 17h10',
  comp: 'M3 10h18M3 14h18M12 2v5M9 4l3 3 3-3M12 22v-5M9 20l3-3 3 3',
  swing: 'M5 19L9 5h6l4 14zM4 19h16M12 16l7-12M15 7l4 2',
  half: 'M3 6l3-2v8M3 12h6M5 21L19 3M15 14c0-5 9-3 5 1l-5 5h6',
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

let powered = true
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
const sceneLayers = new Set()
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
  const master = new Tone.Gain(1)
  const limiter = new Tone.Limiter(-2).toDestination()
  const wow = new Tone.Vibrato({ frequency: 0.55, depth: 0.2, wet: 0 })
  const lp = new Tone.Filter(18000, 'lowpass')
  const comp = new Tone.Compressor(-14, 3)
  const makeup = new Tone.Gain(1)
  const dub = new Tone.Gain(0)
  const delay = new Tone.FeedbackDelay({ delayTime: '8n.', feedback: 0.42, wet: 1, maxDelay: 2 })
  master.chain(dub, delay, new Tone.Filter(2600, 'lowpass'), wow)
  master.chain(wow, lp, comp, makeup, limiter)
  limiter.connect(analyser)

  audio = {
    analyser,
    master,
    echo: new Tone.FeedbackDelay({ delayTime: 0.33, feedback: 0.55, wet: 1 }).connect(master),
    cave: new Tone.Reverb({ wet: 1, decay: 6 }).connect(master),
    mix: { wow, lp, comp, makeup, dub, delay },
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
    audio.beatDrums[name] = new Tone.Player(buffer).connect(audio.layers.beat)
  })

  initTransport()
  initParts()
}

function initTransport() {
  const transport = Tone.getTransport()
  transport.swingSubdivision = '8n'
  setTempo(tracks[track].bpm, 0)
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
  audio.restartPhrase = () => { step = 0 }

  // Один шаг = восьмая нота, круг = 4 такта
  new Tone.Loop((time) => {
    const t = tracks[track]
    const bar = Math.floor(step / 8) % 4
    const beat = step % 8

    if (track === 'yellow') {
      for (const kit of Object.values(natureKits)) kit.pulse?.(step % 32, time)
    }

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
    stopAll()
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

function stopAll() {
  for (const id of playing) setPlaying(id, false)
  select(null)
}

function togglePower() {
  powered = !powered
  const power = document.getElementById('power')
  power.setAttribute('aria-checked', powered)
  document.getElementById('stage').classList.toggle('isOff', !powered)
  document.querySelectorAll('#art .Hot').forEach(node => {
    if (node !== power) node.setAttribute('tabindex', powered ? 0 : -1)
  })
  if (audio) Tone.getDestination().mute = !powered
  if (!powered) {
    stopAll()
    pads.forEach((pad, i) => {
      if (mixEffects.has(pad.mix)) hitPad(i)
    })
  }
}

function setPlaying(id, on) {
  on ? playing.add(id) : playing.delete(id)
  if (!on) sceneLayers.delete(id)
  else if (tracks[track].scene?.includes(id)) sceneLayers.add(id)

  if (isMusic(id)) {
    audio.layers[id].gain.rampTo(on ? 1 : 0, 0.15)
  } else if (on) {
    const kit = createKit(channelOf(id).input, settingsOf(id))
    if (track === 'yellow' && festiveSounds[id]) festiveSounds[id](kit)
    else natureSounds[id](kit, () => Screen.lightning())
    natureKits[id] = kit
    Screen.state.active.add(id)
  } else {
    natureKits[id]?.stop()
    delete natureKits[id]
    Screen.state.active.delete(id)
  }

  const winter = winterKeys.find(k => k.id === id)
  if (winter) document.querySelectorAll('.WinterBar')[winter.index].classList.toggle('isLit', on)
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
  flow.winter.classList.toggle('isOn', winterKeys.some(k => playing.has(k.id)))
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
  // Снимаем только те слои, которые включила предыдущая флешка.
  for (const id of sceneLayers) setPlaying(id, false)
  track = history.at(-1) || 'base'
  setTempo(tracks[track].bpm, 0.5)
  knobs.tempo.set((tracks[track].bpm - 50) / 110)
  applyTimbre()
  if (track === 'yellow') audio.restartPhrase()
  const scene = tracks[track].scene || []
  for (const id of scene) {
    if (playing.has(id)) continue
    setPlaying(id, true)
  }
  select(scene.at(-1) ?? [...playing].at(-1) ?? null)
}

function insertDrive(id, slot = slots.indexOf(null)) {
  if (!powered || !driveNodes[id]) return
  initWebAudio()
  if (slots.includes(id)) return
  if (slots[slot] !== null) slot = slots.indexOf(null)
  slots[slot] = id
  history.push(id)
  placeDrive(id)
  switchTrack()
}

function ejectDrive(id) {
  if (!powered) return
  const slot = slots.indexOf(id)
  if (slot < 0) return placeDrive(id)
  initWebAudio()
  slots[slot] = null
  history = history.filter((d) => d !== id)
  placeDrive(id)
  if (track !== id) return
  switchTrack()
}

const toggleDrive = (id) => (slots.includes(id) ? ejectDrive(id) : insertDrive(id))

window.island = { insertDrive, ejectDrive, toggleDrive }

const mixEffects = new Set()
let baseTempo

function setTempo(bpm, fade = 0.08) {
  baseTempo = bpm
  const actual = mixEffects.has('half') ? bpm / 2 : bpm
  if (!fade) {
    Tone.getTransport().bpm.value = actual
    audio.mix.delay.delayTime.value = 45 / actual
    return
  }
  Tone.getTransport().bpm.rampTo(actual, fade)
  // Восьмая с точкой при фактическом темпе.
  audio.mix.delay.delayTime.rampTo(45 / actual, fade)
}

function hitPad(index) {
  const { fx, mix } = pads[index]
  if (fx) return toggleEffect(fx)
  initWebAudio()
  const on = !mixEffects.has(mix)
  on ? mixEffects.add(mix) : mixEffects.delete(mix)
  const { dub, delay, lp, wow, comp, makeup } = audio.mix
  switch (mix) {
    case 'dub':
      dub.gain.rampTo(on ? 0.85 : 0, 0.02)
      delay.feedback.rampTo(on ? 0.7 : 0.42, 0.05)
      break
    case 'lp':
      lp.frequency.rampTo(on ? 450 : 18000, on ? 0.18 : 0.25)
      break
    case 'wow':
      wow.wet.rampTo(on ? 1 : 0, 0.05)
      break
    case 'comp':
      comp.threshold.rampTo(on ? -30 : -14, 0.05)
      comp.ratio.rampTo(on ? 6 : 3, 0.05)
      makeup.gain.rampTo(on ? 1.7 : 1, 0.05)
      break
    case 'swing':
      Tone.getTransport().swing = on ? 0.3 : 0
      break
    case 'half':
      setTempo(baseTempo)
      break
  }
  padNodes[index].classList.toggle('isOn', on)
  padNodes[index].setAttribute('aria-pressed', on)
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
    if (!e.repeat) onPress()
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
  let refresh
  const state = {
    value,
    set(v) {
      state.value = v
      knob.turn(v)
      refresh?.(v)
    }
  }
  refresh = draggable(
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
  let moved = false
  asButton(node, t.name, event => {
    if (!moved || !event?.detail) toggleDrive(id)
  })
  driveNodes[id] = { node, home }

  node.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    node.setPointerCapture(e.pointerId)
    moved = false
    node.onpointermove = (m) => {
      const [x, y] = toStage(m)
      if (Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) > 10) moved = true
      if (!moved) return
      node.classList.add('isDragged')
      node.classList.remove('isIn')
      node.style.transform = `translate(${x}px, ${y - 30}px) rotate(0deg)`
    }
    node.onpointerup = (u) => {
      node.onpointermove = node.onpointerup = node.onpointercancel = null
      node.classList.remove('isDragged')
      if (!moved) return
      const [x, y] = toStage(u)
      const slot = Art.ports.findIndex(([px, py]) => Math.abs(x - px) < 55 && Math.abs(y - py) < 100)
      // Бросили мимо хаба: флешка возвращается на стол
      if (slot < 0) return ejectDrive(id)
      const current = slots.indexOf(id)
      if (current >= 0) {
        if (slots[slot] === null) {
          slots[current] = null
          slots[slot] = id
        }
        return placeDrive(id)
      }
      insertDrive(id, slot)
    }
    node.onpointercancel = () => {
      node.onpointermove = node.onpointerup = null
      node.classList.remove('isDragged')
      placeDrive(id)
    }
  })
  placeDrive(id)
}

const keyLooks = ['orange', 'cream', 'grey', 'cream', 'yellow', 'grey', 'cream', 'blue', 'cream', 'grey', 'cream', 'grey', 'cream', 'grey', 'orange']

function createInterface() {
  const root = document.getElementById('art')
  Art.setup(root)
  Art.device(root)
  const power = document.getElementById('power')
  asButton(power, 'Питание', togglePower)
  power.setAttribute('role', 'switch')
  power.setAttribute('aria-checked', powered)
  flow = Art.cables(root)
  Art.winterDevice(root)

  keys.forEach((key, i) => {
    const node = key.winter
      ? Art.key(root, key.index, key.color, key.index === 9, key.icon, true)
      : Art.key(root, i, keyLooks[i], key.round, icons[key.id])
    asButton(node, key.name, () => toggle(key.id))
    if (key.id !== 'stop') node.setAttribute('aria-pressed', false)
    keyButtons[key.id] = node
  })

  knobs.tempo = createKnob(Art.tempoKnob(root), {
    value: 0.36,
    label: 'Темп музыки',
    onChange: (v) => audio && setTempo(50 + v * 110)
  })

  Art.controller(root)
  pads.forEach((pad, i) => {
    const node = Art.pad(root, i, padIcons[pad.fx || pad.mix])
    node.setAttribute('aria-pressed', false)
    asButton(node, pad.name, () => hitPad(i))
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
    if (!document.getElementById('about').hidden || e.target.closest('select, summary')) return
    if (e.code === 'Space' && e.target.closest('.Guide button')) return
    if (!powered || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
    // 6–9 вставляют и вынимают флешки (сюда же может "печатать" внешняя плата)
    const driveId = { Digit6: 'green', Digit7: 'blue', Digit8: 'orange', Digit9: 'yellow' }[e.code]
    if (driveId) return toggleDrive(driveId)
    const index = pads.findIndex((p) => p.code === e.code)
    if (index >= 0) return hitPad(index)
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
  const box = { x: 40, y: 0, w: 1440, h: 1270 }
  stageScale = Math.min(width / box.w, height / box.h)
  const left = (width - box.w * stageScale) / 2 - box.x * stageScale
  const top = (height - box.h * stageScale) / 2
  document.getElementById('stage').style.transform =
    `translate(${left}px, ${top}px) scale(${stageScale})`
}

function draw(time) {
  if (!powered) return requestAnimationFrame(draw)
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

// Вкладки используют общий аудиограф и текущее состояние приборов.
function setupGuide() {
  const byId = id => document.getElementById(id)
  const controls = []
  const scenes = new Map()
  if (!document.querySelector('script[src="usb-demo.js"]')) {
    const bar = document.createElement('div')
    bar.className = 'Scenes'
    bar.setAttribute('role', 'group')
    bar.setAttribute('aria-label', 'Запустить сцену. Повторное нажатие отключает её')
    for (const id of Object.keys(driveNodes)) {
      const button = document.createElement('button')
      button.style.setProperty('--color', tracks[id].color)
      button.onclick = () => {
        if (!powered) return
        const stop = track === id
        // Убираем неактивные флешки первыми, чтобы не запускать их заново.
        for (const other of [...history]) ejectDrive(other)
        if (!stop) insertDrive(id)
      }
      scenes.set(id, button)
      bar.append(button)
    }
    byId('viewport').before(bar)
  }
  const shortKey = code => code === 'Space' ? 'Пробел' : code?.replace(/^(Digit|Key)/, '')
  function control(group, name, icon, code, node, action, color, needsSelection = false) {
    const button = document.createElement('button')
    const symbol = Art.svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': true }, button)
    Art.svg('path', { d: icon }, symbol)
    button.style.setProperty('--key', color)
    const label = document.createElement('span')
    label.textContent = name
    button.append(label)
    if (code) {
      const shortcut = document.createElement('kbd')
      shortcut.textContent = shortKey(code)
      button.append(shortcut)
    }
    button.onclick = action
    byId(group).append(button)
    controls.push({ button, node, needsSelection })
  }
  const palette = { cream: '#f5ead6', grey: '#d9d5ce', blue: '#bad9f2', yellow: '#ffda73', orange: '#ffa359' }
  keys.forEach((key, i) => control(key.winter ? 'winterKeys' : 'mainKeys', key.name,
    key.icon || icons[key.id], key.code, keyButtons[key.id], () => toggle(key.id), palette[key.color || keyLooks[i]]))
  pads.forEach((pad, i) => control(pad.mix ? 'masterPads' : 'channelPads', pad.name,
    padIcons[pad.fx || pad.mix], pad.code, padNodes[i], () => hitPad(i), palette.cream, !!pad.fx))
  Object.entries(driveNodes).forEach(([id, drive], i) => {
    const t = tracks[id]
    const name = t.name.slice(8, -1)
    control('driveKeys', name, 'M3 8h6v8H3zM9 5h12v14H9zM17 10v4', String(6 + i),
      drive.node, () => toggleDrive(id), t.color)
    const row = document.createElement('div')
    row.style.setProperty('--key', t.color)
    const title = document.createElement('strong')
    title.textContent = name
    const text = document.createElement('span')
    text.textContent = t.scene.map(nameOf).join(' · ')
    row.append(title, text)
    byId('sceneList').append(row)
  })
  for (let i = 0; i < 21; i++) {
    const x = 181 + i * 14
    const h = (35 + 65 * Math.sin(i * 1.71) ** 2) * Math.sin(i * Math.PI / 21)
    Art.svg('path', { d: `M${x} 156l15 -${h} 15 ${h}Z` }, byId('islandPines'))
  }
  for (let i = 0; i < 155; i++) {
    const h = 2 + 30 * Math.sin(i * 0.14) ** 4 * Math.sin(i * 0.041) ** 2
    Art.svg('path', { d: `M${18 + i * 6} ${212 - h}v${2*h}` }, byId('islandWave'))
  }
  const power = byId('guidePower')
  power.onclick = togglePower
  function reflect() {
    for (const [id, button] of scenes) {
      button.disabled = !powered
      button.setAttribute('aria-pressed', track === id)
      button.textContent = (track === id ? '■ ' : '▶ ') + tracks[id].name.slice(8, -1)
    }
    if (byId('map').hidden) return
    power.textContent = powered ? 'Выключить питание' : 'Включить питание'
    byId('guideSelection').textContent = selected ? 'Выбран звук «' + nameOf(selected) + '»' : 'Звук не выбран'
    for (const { button, node, needsSelection } of controls) {
      button.disabled = !powered || (needsSelection && !selected)
      if (node.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed', node.getAttribute('aria-pressed'))
      button.classList.toggle('Chosen', node.classList.contains('isSelected'))
    }
  }
  const observer = new MutationObserver(reflect)
  for (const { node } of controls) observer.observe(node, { attributes: true, attributeFilter: ['class', 'aria-pressed'] })
  observer.observe(byId('power'), { attributes: true, attributeFilter: ['aria-checked'] })
  function navigate() {
    const page = ['#about', '#map'].includes(location.hash) ? location.hash : '#instrument'
    for (const id of ['map', 'about']) byId(id).hidden = page !== '#' + id
    const visible = page === '#instrument'
    byId('viewport').inert = !visible
    document.body.classList.toggle('Reading', !visible)
    for (const link of document.querySelectorAll('.Mast nav a')) {
      if (link.hash === page) {
        link.setAttribute('aria-current', 'page')
        document.title = visible ? 'Звуковой остров' : link.textContent + ' — Звуковой остров'
      } else link.removeAttribute('aria-current')
    }
    if (!visible) byId(page.slice(1)).scrollTop = 0
    reflect()
    resize()
  }
  window.addEventListener('hashchange', navigate)
  navigate()
}
setupGuide()
