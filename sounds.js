// Звуки природы: всё синтезируется на лету в Tone.js, без аудиофайлов.
// Каждый конструктор получает выход и колбэк для экрана и возвращает функцию "выключить".

const rand = (min, max) => min + Math.random() * (max - min)

// У каждого звука свои настройки (их крутит контроллер):
// power — сила: как часто и мощно, tone — высота
const pace = (p) => 0.3 + p.power * 1.4
const pitch = (p) => Math.pow(2, (p.tone - 0.5) * 2.4)

function createKit(out, params) {
  const nodes = []
  const stops = []
  const lfos = []
  const tuned = [] // частоты фильтров, которые следуют за высотой
  const add = (node) => {
    nodes.push(node)
    return node
  }
  const level = () => 0.35 + params.power * 1.3
  const bus = add(new Tone.Gain(0).connect(out))
  bus.gain.rampTo(level(), 0.8)
  const tune = (filter, base) => {
    filter.frequency.value = base * pitch(params)
    tuned.push([filter, base])
  }

  return {
    bus,
    add,
    stops,
    tune,
    // Повторяет fn через случайные промежутки
    loop(fn, min, max, firstDelay = 0.1) {
      let timer = setTimeout(function tick() {
        fn()
        timer = setTimeout(tick, (rand(min, max) * 1000) / pace(params))
      }, firstDelay * 1000)
      stops.push(() => clearTimeout(timer))
    },
    // Волны и порывы
    lfo(frequency, min, max, target, isPitch = false) {
      const k = isPitch ? pitch(params) : 1
      const node = add(new Tone.LFO(frequency, min * k, max * k).connect(target))
      node.start()
      node.frequency.value = frequency * pace(params)
      lfos.push({ node, frequency, min, max, isPitch })
      // эту частоту теперь ведёт LFO, напрямую её не трогаем
      const owned = tuned.findIndex(([f]) => f.frequency === target)
      if (owned >= 0) tuned.splice(owned, 1)
    },
    update() {
      bus.gain.rampTo(level(), 0.1)
      lfos.forEach(({ node, frequency, min, max, isPitch }) => {
        node.frequency.rampTo(frequency * pace(params), 0.2)
        if (!isPitch) return
        node.min = min * pitch(params)
        node.max = max * pitch(params)
      })
      tuned.forEach(([f, base]) => f.frequency.rampTo(base * pitch(params), 0.1))
    },
    // Постоянный шум через фильтр
    noise(type, filterType, frequency, gain, Q = 1) {
      const level = add(new Tone.Gain(gain).connect(bus))
      const filter = add(
        new Tone.Filter({ type: filterType, frequency, Q }).connect(level)
      )
      tune(filter, frequency)
      add(new Tone.Noise(type).connect(filter)).start()
      return { filter, level }
    },
    // Короткий щелчок или всплеск шума
    burst(type, filterType, frequency, gain, envelope) {
      const level = add(new Tone.Gain(gain).connect(bus))
      const filter = add(
        new Tone.Filter({ type: filterType, frequency }).connect(level)
      )
      tune(filter, frequency)
      const synth = add(
        new Tone.NoiseSynth({ noise: { type }, envelope }).connect(filter)
      )
      let last = 0
      return (duration) => {
        last = Math.max(Tone.now(), last + 0.02)
        synth.triggerAttackRelease(duration, last)
      }
    },
    // Осциллятор, высоту и громкость которого можно "рисовать" по точкам
    voice(type, destination = bus) {
      const amp = add(new Tone.Gain(0).connect(destination))
      const osc = add(new Tone.Oscillator(440, type).connect(amp)).start()
      return (points, time = Tone.now()) => {
        osc.frequency.cancelScheduledValues(time)
        amp.gain.cancelScheduledValues(time)
        const k = pitch(params)
        osc.frequency.setValueAtTime(points[0][1] * k, time)
        amp.gain.setValueAtTime(0, time)
        points.forEach(([t, frequency, gain]) => {
          osc.frequency.linearRampToValueAtTime(frequency * k, time + t)
          amp.gain.linearRampToValueAtTime(gain, time + t)
        })
      }
    },
    stop() {
      stops.forEach((s) => s())
      bus.gain.rampTo(0, 0.6)
      setTimeout(() => nodes.forEach((n) => n.dispose()), 900)
    }
  }
}

const natureSounds = {
  sea(kit) {
    const wave = kit.noise('brown', 'lowpass', 500, 0.5)
    const foam = kit.noise('pink', 'highpass', 1800, 0.05)
    kit.lfo(0.13, 0.12, 0.7, wave.level.gain)
    kit.lfo(0.13, 250, 900, wave.filter.frequency, true)
    kit.lfo(0.13, 0, 0.12, foam.level.gain)
  },

  gulls(kit) {
    const filter = kit.add(new Tone.Filter(2100, 'bandpass').connect(kit.bus))
    kit.tune(filter, 2100)
    const cry = kit.voice('sawtooth', filter)
    kit.loop(
        () => {
          const count = Math.floor(rand(2, 5))
          const pitch = rand(0.85, 1.15)
          for (let i = 0; i < count; i++) {
            cry(
              [
                [0.02, 1300 * pitch, 0],
                [0.1, 2300 * pitch, 0.45],
                [0.24, 1900 * pitch, 0.3],
                [0.32, 1300 * pitch, 0]
              ],
              Tone.now() + i * 0.38
            )
          }
        },
        2,
        5
      )
  },

  rain(kit) {
    kit.noise('white', 'highpass', 1200, 0.07)
    kit.noise('pink', 'bandpass', 900, 0.2, 0.5)
    const drop = kit.burst('white', 'bandpass', 3200, 0.25, {
      attack: 0.001,
      decay: 0.03,
      sustain: 0
    })
    kit.loop(() => drop(0.02), 0.04, 0.16)
  },

  thunder(kit, onEvent) {
    const roll = kit.burst('brown', 'lowpass', 220, 2.2, {
      attack: 0.08,
      decay: 3,
      sustain: 0
    })
    kit.loop(
        () => {
          onEvent('lightning')
          roll(2.5)
        },
        6,
        12,
        0.3
      )
  },

  wind(kit) {
    const air = kit.noise('pink', 'bandpass', 500, 0.9, 3)
    kit.lfo(0.09, 250, 1000, air.filter.frequency, true)
    kit.lfo(0.21, 0.35, 1.1, air.level.gain)
  },

  fire(kit) {
    kit.noise('brown', 'lowpass', 300, 0.35)
    const crackle = kit.burst('white', 'highpass', 2000, 0.5, {
      attack: 0.001,
      decay: 0.015,
      sustain: 0
    })
    kit.loop(() => crackle(0.01), 0.03, 0.35)
  },

  birds(kit) {
    const chirp = kit.voice('sine')
    kit.loop(
        () => {
          const base = rand(2600, 4200)
          const count = Math.floor(rand(2, 6))
          for (let i = 0; i < count; i++) {
            chirp(
              [
                [0.015, base, 0.18],
                [0.07, base * rand(1.15, 1.45), 0.14],
                [0.1, base * 0.9, 0]
              ],
              Tone.now() + i * 0.14
            )
          }
        },
        0.8,
        2.8
      )
  },

  night(kit) {
    const cricket = kit.voice('sine')
    kit.loop(
        () => {
          for (let i = 0; i < 4; i++) {
            cricket(
              [
                [0.008, 4500, 0.07],
                [0.03, 4500, 0]
              ],
              Tone.now() + i * 0.045
            )
          }
        },
        0.45,
        0.65
      )
  },

  stream(kit) {
    kit.noise('pink', 'bandpass', 1400, 0.18, 1.2)
    const bubble = kit.voice('sine')
    kit.loop(
        () => {
          const base = rand(500, 1300)
          bubble([
            [0.008, base, 0.09],
            [0.05, base * 1.8, 0]
          ])
        },
        0.06,
        0.17
      )
  },

  frogs(kit) {
    const filter = kit.add(
      new Tone.Filter({ type: 'bandpass', frequency: 700, Q: 3 }).connect(
        kit.bus
      )
    )
    kit.tune(filter, 700)
    const croak = kit.voice('square', filter)
    kit.loop(
        () => {
          const base = rand(120, 190)
          for (let i = 0; i < 8; i++) {
            croak(
              [
                [0.008, base, 0.5],
                [0.025, base * 1.2, 0]
              ],
              Tone.now() + i * 0.032
            )
          }
        },
        0.7,
        2.2
      )
  }
}

// Зимний модуль. Каждый резонатор и таймер принадлежит своему каналу.
function resonator(kit, partials) {
  const tones = partials.map(() => kit.voice('sine'))
  return (hz, gain, decay, delay = 0, time = Tone.now()) => {
    const start = time + delay
    partials.forEach(([ratio, volume, length], i) => {
      const f = hz * ratio
      const d = decay * length
      tones[i]([[0, f, 0], [0.005, f, gain * volume], [d * 0.22, f, gain * volume * 0.32], [d, f, 0]], start)
    })
  }
}

Object.assign(natureSounds, {
  bells(kit) {
    const ring = resonator(kit, [[1, 1, 1], [1.48, 0.7, 0.8], [2.17, 0.45, 0.5]])
    kit.loop(() => {
      for (let i = 0; i < 5; i++) ring(rand(1510, 1840), rand(0.018, 0.034), 0.2, i * 0.115)
    }, 2, 4, 0.7)
  },
  blizzard(kit) {
    const snow = kit.noise('pink', 'bandpass', 1300, 0.14)
    const howl = kit.noise('white', 'bandpass', 480, 0.17, 17)
    kit.lfo(0.12, 0.04, 0.22, snow.level.gain)
    kit.lfo(0.085, 320, 760, howl.filter.frequency, true)
    kit.lfo(0.16, 0.015, 0.23, howl.level.gain)
  },
  steps(kit) {
    const crunch = kit.burst('pink', 'bandpass', 2300, 0.38, { attack: 0.025, decay: 0.17, sustain: 0.12, release: 0.14 })
    const thud = kit.burst('brown', 'lowpass', 310, 0.51, { attack: 0.01, decay: 0.1, sustain: 0, release: 0.1 })
    kit.loop(() => { thud(0.12); crunch(0.21) }, 0.54, 0.72, 0.4)
  },
  fireworks(kit, flash, festive = false) {
    const whistle = kit.voice('sine')
    const boom = kit.burst('brown', 'lowpass', 530, festive ? 0.28 : 0.7, { attack: 0.01, decay: 0.7, sustain: 0, release: 0.45 })
    const sparks = kit.burst('white', 'highpass', 3000, 0.055, { attack: 0.02, decay: 0.55, sustain: 0, release: 0.3 })
    let timer
    kit.loop(() => {
      whistle([[0, 500, 0], [0.22, 940, 0.026], [0.65, 1830, 0]])
      timer = setTimeout(() => { boom(0.8); sparks(0.6); Screen.firework() }, 650)
    }, festive ? 9 : 4, festive ? 14 : 7, festive ? 3.5 : 0.1)
    kit.stops.push(() => clearTimeout(timer))
  },
  chimes(kit) {
    const gong = resonator(kit, [[1, 1, 1], [2.02, 0.43, 0.72], [2.73, 0.32, 0.4], [4.1, 0.15, 0.24]])
    kit.loop(() => gong(261.63, 0.095, 3.4), 4, 5, 0.5)
  },
  gifts(kit) {
    const paper = kit.burst('white', 'bandpass', 3550, 0.065, { attack: 0.005, decay: 0.05, sustain: 0.23, release: 0.06 })
    let count = 0
    kit.loop(() => { if (count++ % 15 < 7) paper(rand(0.02, 0.13)) }, 0.065, 0.22)
  },
  glasses(kit) {
    const clink = resonator(kit, [[1, 1, 1], [2.38, 0.24, 0.26]])
    kit.loop(() => { clink(1760, 0.043, 0.5); clink(2100, 0.035, 0.88, 0.14) }, 3, 5, 0.35)
  },
  sleigh(kit) {
    const runners = kit.noise('pink', 'bandpass', 850, 0.11)
    kit.lfo(0.27, 0.015, 0.25, runners.level.gain)
    const hoof = kit.burst('brown', 'bandpass', 390, 0.62, { attack: 0.003, decay: 0.09, sustain: 0, release: 0.05 })
    const brass = resonator(kit, [[1, 1, 1], [1.74, 0.5, 0.7]])
    kit.loop(() => { hoof(0.08); brass(1120, 0.022, 0.25, 0.09) }, 0.31, 0.36)
  },
  box(kit) {
    const tine = resonator(kit, [[1, 1, 1], [2, 0.29, 0.33], [3.97, 0.08, 0.12]])
    const pitches = [523.25, 659.26, 783.99, 987.77, 1174.66]
    kit.loop(() => tine(pitches[Math.floor(Math.random() * pitches.length)], 0.067, 1.65), 0.45, 0.96, 0.35)
  },
  sparkle(kit) {
    const glint = resonator(kit, [[1, 1, 1], [2.01, 0.3, 0.5]])
    kit.loop(() => {
      const base = rand(780, 960)
      for (let i = 0; i < 7; i++) glint(base * 1.19 ** i, 0.032, 0.65, i * 0.085)
    }, 4, 8, 1.2)
  }
})

// Аранжировка жёлтой флешки. Все акценты привязаны к общему транспорту.
const festiveSounds = {
  box(kit) {
    const tines = Array.from({ length: 3 }, () =>
      resonator(kit, [[1, 1, 1], [2, 0.32, 0.4], [3.97, 0.07, 0.15]]))
    const phrase = [
      76, 79, 84, 0, 79, 76, 0, 74,
      72, 0, 77, 81, 84, 0, 81, 79,
      77, 74, 0, 77, 81, 84, 86, 0,
      83, 79, 74, 0, 71, 0, 74, 79
    ]
    kit.pulse = (step, time) => {
      const note = phrase[step]
      if (note) tines[step % 3](440 * 2 ** ((note - 69) / 12), step % 2 ? 0.064 : 0.095, 0.74, 0, time)
    }
  },
  bells(kit) {
    const jingle = resonator(kit, [[1, 1, 1], [1.5, 0.62, 0.78], [2.15, 0.3, 0.4]])
    kit.pulse = (step, time) => {
      if (step % 2 === 0) jingle(1568, 0.032, 0.19, 0, time)
      if (step % 4 === 3) jingle(2093, 0.019, 0.11, 0, time)
    }
  },
  sparkle(kit) {
    const glint = resonator(kit, [[1, 1, 1], [2, 0.23, 0.5]])
    kit.pulse = (step, time) => {
      if (step !== 14 && step !== 30) return
      const tones = step === 14 ? [1046, 1319, 1568, 2093] : [784, 988, 1175, 1568]
      const spacing = Tone.Time('16n').toSeconds()
      tones.forEach((hz, i) => glint(hz, 0.027, 0.4, i * spacing, time))
    }
  },
  fireworks(kit) {
    natureSounds.fireworks(kit, null, true)
  }
}
