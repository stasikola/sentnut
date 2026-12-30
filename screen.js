// Экран прибора: каждый включённый звук добавляет свой слой в картинку

const Screen = (() => {
  const W = 800
  const H = 500
  const canvas = document.getElementById('screen')
  const ctx = canvas.getContext('2d')
  const keys = ['sea', 'gulls', 'rain', 'thunder', 'wind', 'fire', 'birds', 'night', 'stream', 'frogs']
  const level = Object.fromEntries(keys.map((k) => [k, 0]))
  let flash = 0
  let bolt = []
  // Свои часы у каждого слоя: чем больше сила звука, тем быстрее они идут
  const clock = Object.fromEntries(keys.map((k) => [k, 0]))
  let previous = 0
  const strength = (k) => settings[k]?.power ?? 0.5

  const seeded = (i) => {
    const x = Math.sin(i * 127.1) * 43758.5453
    return x - Math.floor(x)
  }

  const mix = (a, b, t) => {
    const parse = (c) =>
      c.startsWith('rgb')
        ? c.match(/\d+/g).map(Number)
        : c.match(/\w\w/g).map((v) => parseInt(v, 16))
    const pa = parse(a)
    const pb = parse(b)
    return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`
  }

  function shape(color, points) {
    ctx.fillStyle = color
    ctx.beginPath()
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.fill()
  }

  function dot(x, y, r, color) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }

  function line(color, width, points) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    ctx.beginPath()
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.stroke()
  }

  function layer(alpha, draw) {
    if (alpha < 0.01) return
    ctx.save()
    ctx.globalAlpha = alpha
    draw()
    ctx.restore()
  }

  function sky(t) {
    const storm = Math.max(level.rain, level.thunder)
    const night = Math.max(level.night, winter)
    const g = ctx.createLinearGradient(0, 0, 0, H)
    g.addColorStop(0, mix(mix('6fb4e8', '5d6b7c', storm), '0b1030', night))
    g.addColorStop(0.75, mix(mix('ffe3b8', '9aa3ab', storm), '2d2f5e', night))
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)

    layer((1 - night) * (1 - storm), () => {
      dot(640, 100, 66, 'rgba(255,214,120,0.35)')
      dot(640, 100, 44, '#ffd56b')
    })
    layer(night, () => {
      for (let i = 0; i < 70; i++) {
        const r = 1 + seeded(i) * 1.8 * (0.7 + 0.3 * Math.sin(t * 2 + i))
        dot(seeded(i + 1) * W, seeded(i + 2) * 260, r, '#fff6d8')
      }
      dot(640, 100, 40, '#f4ecd0')
      dot(658, 88, 34, mix('10163a', '5d6b7c', storm * 0.5))
    })
  }

  function clouds(t) {
    const amount = Math.max(level.rain, level.thunder, level.wind * 0.8)
    const color = mix('f7f2ea', '4b5360', Math.max(level.rain, level.thunder))
    const speed = 8 + level.wind * 90
    layer(amount, () => {
      for (let i = 0; i < 5; i++) {
        const x = ((i * 220 + t * speed) % (W + 300)) - 150
        const y = 50 + seeded(i + 9) * 90
        dot(x, y, 36, color)
        dot(x + 40, y - 18, 46, color)
        dot(x + 86, y, 34, color)
        dot(x + 44, y + 8, 40, color)
      }
    })
  }

  function land() {
    const n = level.night
    ctx.fillStyle = mix(mix('8fb27c', '1f3140', n), '9bb6d3', winter)
    ctx.beginPath()
    ctx.moveTo(0, 330)
    ctx.bezierCurveTo(150, 240, 280, 300, 420, 320)
    ctx.bezierCurveTo(560, 270, 690, 260, 800, 310)
    ctx.lineTo(800, H)
    ctx.lineTo(0, H)
    ctx.fill()
    ctx.fillStyle = mix(mix('e8c98f', '3a3b52', n), 'dcebf5', winter)
    ctx.fillRect(0, 360, W, 140)
  }

  // Море поднимается снизу
  function sea(t) {
    const colors = ['4aa3b5', '2f87a3', '1f6a8c', '18567a']
    layer(Math.min(1, level.sea * 2), () => {
      const rise = (1 - level.sea) * 190
      colors.forEach((c, i) => {
        const y = 308 + i * 28 + rise
        const amp = (3 + i * 2 + level.wind * 7) * (0.3 + strength('sea') * 1.5)
        const points = [[0, H]]
        for (let x = 0; x <= W; x += 10) {
          points.push([x, y + Math.sin(x / (50 + i * 14) + t * (1.1 + i * 0.3)) * amp])
        }
        points.push([W, H])
        shape(mix(c, '101c3c', level.night * 0.75), points)
        line('rgba(255,255,255,0.55)', 2.5, points.slice(1, -1))
      })
      // песчаный берег
      shape(mix('e8c98f', '3a3b52', level.night), [[430, H], [540, 450], [660, 425], [800, 415], [800, H]])
    })
  }

  // Чайки сначала прорисовываются линией, потом летают
  function gulls(t) {
    const p = level.gulls
    const birds = [[170, 130, 1.3], [330, 85, 0.9], [450, 170, 1.1], [250, 215, 0.7], [560, 120, 0.8]]
    birds.forEach(([x, y, s], i) => {
      const grow = Math.max(0, Math.min(1, p * 2 - i * 0.2))
      if (grow < 0.03) return
      ctx.save()
      ctx.translate(x + Math.sin(t * 0.5 + i) * 45, y + Math.cos(t * 0.8 + i * 2) * 16)
      ctx.scale(s, s)
      const flap = Math.sin(t * 5 + i * 1.7) * 14
      ctx.setLineDash([140 * grow, 200])
      ctx.lineCap = 'round'
      for (const [color, width] of [['#33414f', 10], ['#ffffff', 6]]) {
        ctx.strokeStyle = color
        ctx.lineWidth = width
        ctx.beginPath()
        ctx.moveTo(-50, flap)
        ctx.quadraticCurveTo(-24, -24 - flap / 3, 0, 4)
        ctx.quadraticCurveTo(24, -24 - flap / 3, 50, flap)
        ctx.stroke()
      }
      if (grow === 1) dot(0, 6, 5, '#ee7d22')
      ctx.restore()
    })
  }

  function songbirds(t) {
    layer(level.birds, () => {
      line('#6b4a35', 18, [[70, 400], [78, 250]])
      line('#6b4a35', 9, [[76, 290], [150, 245]])
      for (const [x, y, r] of [[40, 230, 55], [95, 195, 62], [130, 240, 40]]) {
        dot(x, y, r, mix('4f8a55', '173329', level.night))
      }
      ;[[150, 232, '#ee7d22'], [205, 160, '#f2c230'], [60, 150, '#8fbbe3']].forEach(
        ([x, y, color], i) => {
          const hop = Math.abs(Math.sin(t * 4 + i * 2)) * 9
          dot(x, y - hop, 14, color)
          dot(x + 11, y - 10 - hop, 9, color)
          shape('#33291f', [[x + 18, y - 13 - hop], [x + 30, y - 10 - hop], [x + 18, y - 7 - hop]])
          dot(x + 13, y - 12 - hop, 2, '#222')
          const ny = ((t * 35 + i * 60) % 110)
          ctx.fillStyle = '#fff'
          ctx.font = '26px sans-serif'
          ctx.fillText('♪', x + 30 + Math.sin(ny / 12) * 10, y - 20 - ny)
        }
      )
    })
  }

  function stream(t) {
    layer(level.stream, () => {
      ctx.fillStyle = mix('6cc3d6', '25456e', level.night)
      ctx.beginPath()
      ctx.moveTo(380, 322)
      ctx.bezierCurveTo(430, 370, 240, 400, 170, 500)
      ctx.lineTo(380, 500)
      ctx.bezierCurveTo(390, 420, 500, 380, 398, 322)
      ctx.fill()
      for (let i = 0; i < 16; i++) {
        const p = (t * 0.35 + seeded(i)) % 1
        const x = 390 - p * 110 + Math.sin(p * 6) * 25 + (seeded(i + 3) - 0.5) * 80 * p
        const y = 325 + p * 170
        line('rgba(255,255,255,0.8)', 3, [[x, y], [x - 8, y + 9]])
      }
    })
  }

  function fire(t) {
    layer(level.fire, () => {
      const g = ctx.createRadialGradient(610, 430, 10, 610, 430, 150)
      g.addColorStop(0, 'rgba(255,170,60,0.65)')
      g.addColorStop(1, 'rgba(255,170,60,0)')
      ctx.fillStyle = g
      ctx.fillRect(460, 280, 300, 220)
      ;[['#e8481c', 46, 95], ['#ff8c1f', 32, 70], ['#ffd54a', 18, 42]].forEach(
        ([color, w, h], i) => {
          const sway = Math.sin(t * 9 + i * 2) * 8
          const tall = h * level.fire * (1 + Math.sin(t * 13 + i) * 0.12)
          ctx.fillStyle = color
          ctx.beginPath()
          ctx.moveTo(610 - w, 450)
          ctx.quadraticCurveTo(610 - w * 0.7, 450 - tall * 0.5, 610 + sway, 450 - tall)
          ctx.quadraticCurveTo(610 + w * 0.8, 450 - tall * 0.45, 610 + w, 450)
          ctx.fill()
        }
      )
      line('#5a3823', 15, [[558, 448], [660, 470]])
      line('#734a2e', 15, [[558, 470], [660, 448]])
      for (let i = 0; i < 10; i++) {
        const p = (t * 0.5 + seeded(i)) % 1
        dot(610 + (seeded(i + 4) - 0.5) * 90 + Math.sin(p * 8) * 8, 420 - p * 130, 3 * (1 - p), '#ffd54a')
      }
    })
  }

  function frogs(t) {
    layer(level.frogs, () => {
      ;[[120, 455, 1], [245, 425, 0.7]].forEach(([x, y, s], i) => {
        const puff = Math.max(0, Math.sin(t * 5 + i * 3))
        ctx.save()
        ctx.translate(x, y + (1 - level.frogs) * 60)
        ctx.scale(s, s)
        ctx.fillStyle = '#2f6b45'
        ctx.beginPath()
        ctx.ellipse(0, 22, 74, 18, 0, 0, Math.PI * 2)
        ctx.fill()
        dot(0, -6, 34, '#7fbf3f')
        dot(-20, -36, 14, '#7fbf3f')
        dot(20, -36, 14, '#7fbf3f')
        dot(-20, -38, 7, '#fff')
        dot(20, -38, 7, '#fff')
        dot(-20, -38, 4, '#1d2b12')
        dot(20, -38, 4, '#1d2b12')
        dot(0, 6 + puff * 3, 12 + puff * 8, '#e5ee9a')
        line('#355c1d', 3, [[-18, -14], [0, -9], [18, -14]])
        ctx.restore()
      })
    })
  }

  function fireflies(t) {
    layer(level.night, () => {
      for (let i = 0; i < 18; i++) {
        const x = seeded(i + 20) * W + Math.sin(t * 0.7 + i) * 25
        const y = 270 + seeded(i + 40) * 200 + Math.cos(t + i) * 18
        const glow = 0.5 + 0.5 * Math.sin(t * 3 + i)
        dot(x, y, 9 * glow, 'rgba(220,255,110,0.25)')
        dot(x, y, 3, '#e8ff7a')
      }
    })
  }

  function weather(t, windTime) {
    layer(level.rain, () => {
      for (let i = 0; i < 40 + strength('rain') * 240; i++) {
        const y = (seeded(i) * H + t * 620) % H
        const x = (seeded(i + 500) * (W + 100) + level.wind * y * 0.4) % (W + 100) - 50
        line('rgba(220,235,255,0.7)', 2, [[x, y], [x - 4 + level.wind * 10, y + 20]])
      }
    })
    layer(level.wind, () => {
      for (let i = 0; i < 9; i++) {
        const x = ((windTime * (260 + seeded(i) * 200) + seeded(i + 3) * 1000) % (W + 300)) - 200
        const y = 60 + seeded(i + 7) * 340
        line('rgba(255,255,255,0.7)', 3, [[x, y], [x + 60, y - 6], [x + 120, y]])
        shape(i % 2 ? '#e58a2e' : '#a8b94a', [[x + 150, y], [x + 162, y - 8], [x + 174, y], [x + 162, y + 8]])
      }
    })
    if (flash > 0.01) {
      ctx.fillStyle = `rgba(235,240,255,${flash * 0.6})`
      ctx.fillRect(0, 0, W, H)
      line(`rgba(255,255,220,${flash})`, 6, bolt)
      flash *= 0.92
    }
  }

  // Волна как на исходной картинке: показывает то, что реально звучит
  function wave(values, y, height) {
    for (let x = 40; x < W - 40; x += 8) {
      const v = values[Math.floor(((x - 40) / (W - 80)) * values.length)]
      const edge = Math.sin(((x - 40) / (W - 80)) * Math.PI)
      const h = 2 + Math.min(1, Math.abs(v) * 2.5) * height * edge
      line(h < 8 ? '#ee7d22' : '#f2dcc0', 4, [[x, y - h], [x, y + h]])
    }
  }

  // Эффекты контроллера видны и на экране
  function effects(t) {
    const fx = state.fx
    if (fx.has('echo')) {
      for (let i = 1; i <= 3; i++) {
        layer(0.22 / i + 0.05, () => ctx.drawImage(canvas, -i * 22, -i * 13, W + i * 44, H + i * 26))
      }
    }
    if (fx.has('water')) {
      ctx.fillStyle = 'rgba(20,110,170,0.45)'
      ctx.fillRect(0, 0, W, H)
      for (let i = 0; i < 28; i++) {
        const y = H - ((t * (40 + seeded(i) * 60) + seeded(i + 2) * H) % (H + 40))
        ctx.strokeStyle = 'rgba(220,245,255,0.85)'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(seeded(i + 5) * W + Math.sin(t * 2 + i) * 12, y, 4 + seeded(i + 8) * 12, 0, Math.PI * 2)
        ctx.stroke()
      }
    }
    if (fx.has('waves')) {
      for (let y = 0; y < H; y += 10) {
        ctx.drawImage(canvas, 0, y, W, 10, Math.sin(y / 38 + t * 3) * 14, y, W, 10)
      }
    }
    if (fx.has('cave')) {
      const g = ctx.createRadialGradient(W / 2, H / 2, 90, W / 2, H / 2, 460)
      g.addColorStop(0, 'rgba(20,10,30,0)')
      g.addColorStop(1, 'rgba(20,10,30,0.92)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
    }
    if (fx.has('shake') && Math.sin(t * 28) > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)'
      ctx.fillRect(0, 0, W, H)
    }
    if (fx.has('radio')) {
      ctx.fillStyle = 'rgba(150,100,40,0.3)'
      ctx.fillRect(0, 0, W, H)
      ctx.fillStyle = 'rgba(0,0,0,0.3)'
      for (let y = 0; y < H; y += 7) ctx.fillRect(0, y, W, 3)
      ctx.fillStyle = 'rgba(255,255,255,0.7)'
      for (let i = 0; i < 220; i++) ctx.fillRect(Math.random() * W, Math.random() * H, 3, 2)
    }
  }

  let winter = 0
  let burstTime = -10
  function snowScene(t) {
    layer(winter, () => {
      for (let i = 0; i < 3; i++) {
        const y = 145 + 52 * i
        const w = 67 + 29 * i
        shape(['#38796c', '#296357', '#175347'][i], [[400,y],[400-w,y+125],[400+w,y+125]])
        for (let j = 0; j < 6; j++) {
          const x = 400 + (j - 2.5) * w * 0.28
          dot(x, y + 100 + 10 * Math.sin(j * 0.65), 4 + Math.sin(t * 3 + j + i), ['#ffd477','#ff8651','#a5d9ff'][(j+i)%3])
        }
      }
      shape('#ffd165', Array.from({length:10}, (_,i) => {
        const a = i * Math.PI / 5
        const r = i % 2 ? 10 : 24
        return [400 + r*Math.sin(a), 144 - r*Math.cos(a)]
      }))
      const age = t - burstTime
      if (age >= 0 && age < 1.5) {
        const x = 100 + seeded(burstTime) * 575
        for (let i = 0; i < 32; i++) {
          const a = i * Math.PI / 16
          const r = 116 * (1 - Math.exp(-age * 3)) * (i % 2 ? 1 : 0.68)
          dot(x + Math.sin(a)*r, 110 + Math.cos(a)*r + age*age*42, 4 - age*2.5, i % 2 ? '#ffd064' : '#ff987b')
        }
      }
      for (let i = 0; i < 115; i++) {
        const y = (seeded(i + 8)*H + t*(22 + seeded(i)*50)) % H
        dot(seeded(i + 20)*W + 14*Math.sin(i + t), y, 1 + seeded(i + 3)*2.5, '#ffffffcf')
      }
    })
  }

  function render(time, values, hasMusic) {
    const t = time / 1000
    const { active } = state
    const dt = Math.min(0.1, t - previous)
    previous = t
    keys.forEach((k) => (clock[k] += dt * pace({ power: strength(k) })))
    keys.forEach((k) => (level[k] += ((active.has(k) ? 1 : 0) - level[k]) * 0.04))
    const snowy = winterKeys.some(k => active.has(k.id))
    winter += ((snowy ? 1 : 0) - winter) * 0.05
    const presence = Math.min(1, Math.max(winter, ...keys.map((k) => level[k])) * 2)

    ctx.fillStyle = '#232220'
    ctx.fillRect(0, 0, W, H)
    layer(presence, () => {
      const base = ctx.globalAlpha
      const over = (draw) => {
        ctx.save()
        draw()
        ctx.restore()
      }
      over(() => sky(t))
      over(() => clouds(clock.wind))
      ctx.globalAlpha = base
      over(land)
      over(() => stream(clock.stream))
      over(() => sea(clock.sea))
      over(() => songbirds(clock.birds))
      over(() => gulls(clock.gulls))
      over(() => fire(clock.fire))
      over(() => frogs(clock.frogs))
      over(() => fireflies(clock.night))
      over(() => snowScene(t))
      over(() => weather(clock.rain, clock.wind))
    })

    if (presence < 0.99) {
      layer(1 - presence, () => wave(values, H / 2, 150))
    }
    if (hasMusic) layer(presence * 0.85, () => wave(values, 40, 30))
    effects(t)
    // отражение в стекле
    const glass = ctx.createLinearGradient(0, 0, W * 0.8, H)
    glass.addColorStop(0, 'rgba(255,255,255,0.14)')
    glass.addColorStop(0.38, 'rgba(255,255,255,0.05)')
    glass.addColorStop(0.39, 'rgba(255,255,255,0)')
    glass.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = glass
    ctx.fillRect(0, 0, W, H)

  }

  const state = { active: new Set(), fx: new Set() }

  return {
    state,
    render,
    firework() { burstTime = previous },
    lightning() {
      flash = 1
      let x = 150 + Math.random() * 500
      bolt = [[x, 80]]
      for (let y = 130; y < 360; y += 45) {
        x += (Math.random() - 0.5) * 90
        bolt.push([x, y])
      }
    }
  }
})()
