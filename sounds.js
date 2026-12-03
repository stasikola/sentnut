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
