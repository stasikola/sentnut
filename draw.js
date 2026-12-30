// Вся сцена нарисована кодом в SVG (поле 1536 × 1024).
// У каждого инструмента своя плоскость: детали задаются в её ровных координатах
// (u, v), а функция plane() кладёт их в перспективу. Поэтому всё стоит по сетке.

const Art = (() => {
  const NS = 'http://www.w3.org/2000/svg'
  let defs
  let uid = 0

  function svg(tag, attrs = {}, parent) {
    const node = document.createElementNS(NS, tag)
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v)
    if (parent) parent.appendChild(node)
    return node
  }

  // ─── Геометрия ───

  // Четыре угла на сцене: левый верхний, правый верхний, правый нижний, левый нижний
  function plane(w, h, [p0, p1, p2, p3]) {
    const dx1 = p1[0] - p2[0], dx2 = p3[0] - p2[0], dx3 = p0[0] - p1[0] + p2[0] - p3[0]
    const dy1 = p1[1] - p2[1], dy2 = p3[1] - p2[1], dy3 = p0[1] - p1[1] + p2[1] - p3[1]
    const den = dx1 * dy2 - dx2 * dy1
    const g = (dx3 * dy2 - dx2 * dy3) / den
    const k = (dx1 * dy3 - dx3 * dy1) / den
    const a = p1[0] - p0[0] + g * p1[0], b = p3[0] - p0[0] + k * p3[0]
    const d = p1[1] - p0[1] + g * p1[1], e = p3[1] - p0[1] + k * p3[1]
    return (u, v) => {
      const x = u / w, y = v / h
      const z = g * x + k * y + 1
      return [(a * x + b * y + p0[0]) / z, (d * x + e * y + p0[1]) / z]
    }
  }

  const add = ([x, y], [dx, dy]) => [x + dx, y + dy]

  // Скруглённый прямоугольник с центром (u, v) → точки на сцене
  function box(map, u, v, w, h, r, lift = [0, 0]) {
    const points = []
    const corners = [
      [u + w / 2 - r, v - h / 2 + r, -90],
      [u + w / 2 - r, v + h / 2 - r, 0],
      [u - w / 2 + r, v + h / 2 - r, 90],
      [u - w / 2 + r, v - h / 2 + r, 180]
    ]
    for (const [cu, cv, from] of corners) {
      for (let i = 0; i <= 8; i++) {
        const t = ((from + (i * 90) / 8) * Math.PI) / 180
        points.push(add(map(cu + Math.cos(t) * r, cv + Math.sin(t) * r), lift))
      }
    }
    return points
  }

  const circle = (map, u, v, r, lift = [0, 0], n = 48) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * Math.PI * 2
      return add(map(u + Math.cos(t) * r, v + Math.sin(t) * r), lift)
    })

  const toPath = (points) =>
    `M${points.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}Z`

  const draw = (parent, points, fill, attrs = {}) =>
    svg('path', { d: toPath(points), fill, ...attrs }, parent)

  // Матрица, чтобы значок лежал на поверхности, а не поверх картинки
  function surface(map, u, v, lift = [0, 0]) {
    const [x, y] = add(map(u, v), lift)
    const right = map(u + 1, v)
    const left = map(u - 1, v)
    const down = map(u, v + 1)
    const up = map(u, v - 1)
    return `matrix(${(right[0] - left[0]) / 2} ${(right[1] - left[1]) / 2} ${(down[0] - up[0]) / 2} ${(down[1] - up[1]) / 2} ${x} ${y})`
  }

  // Объёмное тело: нижняя грань, боковые слои и крышка
  function solid(parent, base, depth, side, top, steps = 14) {
    for (let i = steps; i >= 1; i--) {
      const k = i / steps
      draw(parent, base.map((p) => add(p, [depth[0] * k, depth[1] * k])), typeof side === 'function' ? side(k) : side)
    }
    return draw(parent, base, top)
  }

  // ─── Материалы ───

  function gradient(stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) {
    const id = `g${uid++}`
    const g = svg('linearGradient', { id, x1, y1, x2, y2 }, defs)
    stops.forEach(([offset, color, opacity = 1]) =>
      svg('stop', { offset, 'stop-color': color, 'stop-opacity': opacity }, g)
    )
    return `url(#${id})`
  }

  function radial(stops, cx = 0.5, cy = 0.5, r = 0.5) {
    const id = `g${uid++}`
    const g = svg('radialGradient', { id, cx, cy, r }, defs)
    stops.forEach(([offset, color, opacity = 1]) =>
      svg('stop', { offset, 'stop-color': color, 'stop-opacity': opacity }, g)
    )
    return `url(#${id})`
  }

  // Зерно пластика и металла
  function grainPattern(id, stretch) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const ctx = canvas.getContext('2d')
    for (let y = 0; y < 128; y += 1) {
      for (let x = 0; x < 128; x += stretch) {
        const v = Math.random() > 0.5 ? 255 : 0
        ctx.fillStyle = `rgba(${v},${v},${v},${Math.random() * 0.075})`
        ctx.fillRect(x, y, stretch, 1)
      }
    }
    const pattern = svg('pattern', { id, width: 128, height: 128, patternUnits: 'userSpaceOnUse' }, defs)
    svg('image', { href: canvas.toDataURL(), width: 128, height: 128 }, pattern)
  }

  const grain = (parent, points, kind = 'grain') =>
    draw(parent, points, `url(#${kind})`, { 'pointer-events': 'none', opacity: kind === 'brushed' ? 0.7 : 0.8 })

  function blurred(parent, points, color, opacity, soft = 'soft') {
    return draw(parent, points, color, { opacity, filter: `url(#${soft})`, 'pointer-events': 'none' })
  }

  function shadow(parent, cx, cy, rx, ry, opacity, soft = 'soft') {
    svg('ellipse', { cx, cy, rx, ry, fill: '#3d2c1f', opacity, filter: `url(#${soft})`, 'pointer-events': 'none' }, parent)
  }

  function screw(parent, map, u, v, r = 10, lift = [0, 0]) {
    draw(parent, circle(map, u, v, r + 3, lift), '#00000030')
    draw(parent, circle(map, u, v, r, lift), gradient([[0, '#fbf8f3'], [0.5, '#b8b1a8'], [1, '#6c665f']], 0, 0, 1, 1))
    const g = svg('g', { transform: surface(map, u, v, lift) }, parent)
    const hex = Array.from({ length: 6 }, (_, i) => `${Math.cos(i) * 0 + Math.cos((i * Math.PI) / 3) * r * 0.52},${Math.sin((i * Math.PI) / 3) * r * 0.52}`)
    svg('polygon', { points: hex.join(' '), fill: '#46403a' }, g)
  }

  // ─── Комната ───

  function setup(root) {
    defs = svg('defs', {}, root)
    for (const [id, blur] of [['soft', 20], ['tight', 5], ['hair', 1.4]]) {
      const filter = svg('filter', { id, x: '-60%', y: '-60%', width: '220%', height: '220%' }, defs)
      svg('feGaussianBlur', { stdDeviation: blur }, filter)
    }
    grainPattern('grain', 1)
    grainPattern('brushed', 22)

    svg('rect', { x: -3000, y: -2000, width: 7536, height: 2425, fill: gradient([[0, '#ddd4cf'], [0.45, '#d2c9c6'], [1, '#c3bbbb']], 0, 0, 1, 0) }, root)
    svg('rect', { x: -3000, y: 425, width: 7536, height: 2600, fill: gradient([[0, '#d8cfc9'], [0.04, '#e6dfda'], [0.35, '#eee8e5'], [1, '#ded7d4']]) }, root)
    svg('rect', { x: -3000, y: 420, width: 7536, height: 10, fill: '#8d7e74', opacity: 0.16, filter: 'url(#tight)' }, root)

    // солнечные полосы от жалюзи
    const light = svg('g', { fill: '#fff7ea', opacity: 0.62, filter: 'url(#tight)' }, root)
    for (let i = 0; i < 7; i++) {
      svg('path', { d: `M-80 ${-20 + i * 62}L${440 - i * 6} ${112 + i * 54}v24L-80 ${14 + i * 62}Z`, opacity: 1 - i * 0.07 }, light)
    }
    for (let i = 0; i < 4; i++) {
      svg('path', { d: `M${-60 + i * 55} ${452 + i * 52}l320 -30l62 24l-318 36Z`, opacity: 0.8 - i * 0.14 }, light)
    }
  }

  // ─── Главный прибор ───

  const face = plane(520, 620, [[562, 36], [1016, 20], [1116, 552], [670, 592]])
  const DEPTH = [-56, 30]
  const keyAt = (i) => [62 + (i % 5) * 70, 384 + Math.floor(i / 5) * 70]
  const screenQuad = [face(46, 50), face(474, 50), face(474, 312), face(46, 312)]

  function device(root) {
    const g = svg('g', {}, root)
    shadow(g, 800, 618, 330, 36, 0.38)
    shadow(g, 860, 590, 230, 12, 0.45, 'tight')

    const outline = box(face, 260, 310, 520, 620, 42)
    // ножки
    for (const u of [70, 440]) {
      const [x, y] = face(u, 608)
      svg('rect', { x: x - 30, y: y - 6, width: 44, height: 40, rx: 11, fill: gradient([[0, '#8f8478'], [0.45, '#ded5c8'], [1, '#a2978a']], 0, 0, 1, 0), transform: `rotate(-5 ${x} ${y})` }, g)
    }
    // корпус: толщина темнеет к задней стенке
    const shade = (k) => `hsl(32 ${14 - k * 4}% ${75 - k * 17 + (k < 0.12 ? 12 : 0)}%)`
    solid(g, outline, DEPTH, shade, gradient([[0, '#f7f3ec'], [0.55, '#ece5da'], [1, '#dbd1c3']], 0, 0, 0.7, 1), 28)
    draw(g, box(face, 260, 310, 520, 620, 42, [DEPTH[0] * 0.55, DEPTH[1] * 0.55]), 'none', { stroke: '#8d8276', 'stroke-width': 1, opacity: 0.0 })
    grain(g, outline)
    draw(g, box(face, 260, 310, 512, 612, 39), 'none', { stroke: gradient([[0, '#ffffff'], [0.5, '#ffffff', 0.35], [1, '#a99d8f', 0.7]], 0, 0, 1, 1), 'stroke-width': 3 })

    // боковая грань: прорези, переключатель, синяя кнопка, крутилка
    const side = (t, v) => add(face(0, v), [DEPTH[0] * t, DEPTH[1] * t])
    const strip = (t0, t1, v0, v1) => [side(t0, v0), side(t1, v0), side(t1, v1), side(t0, v1)]
    for (let i = 0; i < 8; i++) {
      draw(g, strip(0.2, 0.82, 205 + i * 17, 212 + i * 17), '#3f3932', { stroke: '#f4eee4', 'stroke-width': 0.8 })
    }
    const power = svg('g', { id: 'power' }, g)
    draw(power, strip(0.08, 0.96, 51, 159), 'transparent')
    draw(power, strip(0.3, 0.7, 60, 150), '#8d8378', { stroke: '#f1ebe1', 'stroke-width': 2, 'stroke-linejoin': 'round' })
    const lever = svg('g', { class: 'Lever' }, power)
    solid(lever, strip(0.34, 0.66, 66, 100), [-7, 2], '#a8500c', gradient([[0, '#ffa24a'], [1, '#e76f10']]), 7)
    solid(g, strip(0.34, 0.66, 440, 520), [-5, 2], '#5b82a8', gradient([[0, '#bcd9f2'], [1, '#7fabd3']]), 5)

    // боковая рифлёная крутилка
    const [kx, ky] = side(0.5, 365)
    shadow(g, kx - 14, ky + 22, 26, 14, 0.35, 'tight')
    const ring = (x, ry, rx) =>
      Array.from({ length: 40 }, (_, i) => {
        const t = (i / 40) * Math.PI * 2
        return [x + Math.cos(t) * rx, ky + Math.sin(t) * ry]
      })
    for (let x = kx; x >= kx - 36; x -= 2) draw(g, ring(x, 30, 13), '#8e877e')
    for (let i = 0; i <= 14; i++) {
      const t = Math.PI * 0.5 + (i / 14) * Math.PI
      const y = ky + Math.sin(t) * 29
      const x = kx + Math.cos(t) * 12
      svg('path', { d: `M${x} ${y}h-32`, stroke: i % 2 ? '#f3efe8' : '#5f5952', 'stroke-width': 2.4 }, g)
    }
    draw(g, ring(kx - 36, 30, 13), gradient([[0, '#f8f5f0'], [0.5, '#c9c3bb'], [1, '#8a837a']], 0, 0, 1, 1), { stroke: '#fbf9f5', 'stroke-width': 1.5 })

    // рамка экрана и стекло
    draw(g, box(face, 260, 181, 466, 300, 36), '#00000026', { transform: 'translate(2 -2)' })
    draw(g, box(face, 260, 182, 462, 296, 34), gradient([[0, '#2e2b29'], [1, '#55504b']]), { stroke: '#fffaf2', 'stroke-width': 1.5 })
    draw(g, box(face, 260, 181, 428, 262, 24), '#1c1b1a', { stroke: '#000', 'stroke-width': 2 })

    for (const [u, v] of [[28, 28], [492, 28], [28, 592], [492, 592]]) screw(g, face, u, v, 11)

    // решётка динамика и лампочка
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 14; col++) {
        draw(g, circle(face, 130 + col * 13 + row * 6, 578 + row * 13, 3.4, [0, 0], 10), '#8b8074', { stroke: '#fbf7f0', 'stroke-width': 0.7 })
      }
    }
    draw(g, circle(face, 340, 584, 11), '#ffb23c', { class: 'Glow', opacity: 0.4, filter: 'url(#tight)' })
    draw(g, circle(face, 340, 584, 5), '#ffb23c', { class: 'PowerLed', stroke: '#8d6a35', 'stroke-width': 1.2 })
  }

  const keyColors = {
    orange: ['#ffa04d', '#f47612', '#b9550a'],
    yellow: ['#ffdb66', '#eeb722', '#a97f0c'],
    blue: ['#c3def6', '#93bce2', '#5e86ab'],
    cream: ['#fbf4e6', '#e9dcc4', '#ac9c80'],
    grey: ['#dcd8d3', '#b9b4ae', '#827d76']
  }

  const KEY_LIFT = [5, -7]

  const winterFace = plane(600, 210, [[488, 1033], [1127, 1033], [1168, 1195], [468, 1195]])
  const winterAt = i => [226 + i % 5 * 78, 64 + Math.floor(i / 5) * 84]
  const winterJack = winterFace(226, 0)

  function winterDevice(root) {
    const g = svg('g', {}, root)
    const [x, y] = winterJack
    plug(svg('g', { transform: `translate(${x} ${y + 3}) scale(1 -1)` }, g), 0, 0, cableColors.winter)
    const outline = box(winterFace, 300, 105, 600, 210, 32)
    shadow(g, 815, 1223, 365, 34, 0.3)
    blurred(g, outline.map(p => add(p, [-6, 43])), '#35251a', 0.4, 'tight')
    solid(g, outline, [0, 39], k => `hsl(32 12% ${77 - k * 18}%)`,
      gradient([[0, '#f8f4ec'], [0.55, '#ece5da'], [1, '#dbd1c3']], 0, 0, 0.6, 1), 30)
    grain(g, outline)
    draw(g, box(winterFace, 300, 105, 592, 202, 29), 'none', { stroke: '#fffaf0', 'stroke-width': 2.5 })
    for (const x of [22, 578]) for (const y of [22, 188]) screw(g, winterFace, x, y, 9)
    draw(g, box(winterFace, 100, 89, 156, 110, 18), '#504c47', { stroke: '#fffaf2', 'stroke-width': 2 })
    draw(g, box(winterFace, 100, 88, 142, 96, 13), '#202323')
    const lcd = svg('g', { class: 'WinterLCD', transform: surface(winterFace, 100, 88) }, g)
    for (let i = 0; i < 3; i++) {
      const w = 12 + i * 5, y = -24 + i * 11
      svg('path', { d: `M0 ${y}l${w} 18h${-2*w}Z`, fill: ['#f9edcc','#b8d7dc','#90b7cc'][i] }, lcd)
    }
    svg('path', { d: 'M0 -36L2 -31L7 -30L2 -28L0 -23L-2 -28L-7 -30L-2 -31Z', fill: '#ffb341' }, lcd)
    for (let i = 0; i < 10; i++) {
      svg('circle', { cx: (i < 5 ? -1 : 1) * (32 + i * 13 % 29), cy: -25 + i % 5 * 12, r: 1.8, fill: '#f8ecd5' }, lcd)
      svg('rect', { x: -53 + i * 11, y: 28, width: 7, height: 4, rx: 2, class: 'WinterBar', fill: '#655f55' }, lcd)
    }
    for (let i = 0; i < 12; i++) draw(g, circle(winterFace, 45 + i * 10, 169, 2.6), '#877e72')
  }

  function key(root, i, color, isRound, icon, winter = false) {
    const [light, mid, dark] = keyColors[color]
    const map = winter ? winterFace : face
    const [u, v] = winter ? winterAt(i) : keyAt(i)
    const keyLift = winter ? [1, -9] : KEY_LIFT
    const shape = (size, lift) =>
      isRound ? circle(map, u, v, size / 2 + 1, lift) : box(map, u, v, size, size, 13, lift)
    const g = svg('g', {}, root)
    // углубление в корпусе
    draw(g, shape(64, [0, 0]), '#b4a797', { stroke: '#fffaf1', 'stroke-width': 1.5 })
    blurred(g, shape(56, [-4, 6]), '#2f2217', 0.5, 'tight')
    const cap = svg('g', { class: 'Cap' }, g)
    solid(cap, shape(55, keyLift), [-keyLift[0], -keyLift[1]], dark, dark, 8)
    draw(cap, shape(55, keyLift), gradient([[0, light], [1, mid]], 0, 0, 0.6, 1), { class: 'Face' })
    draw(cap, shape(46, keyLift), 'none', { stroke: gradient([[0, '#ffffff', 0.9], [0.5, '#ffffff', 0], [1, '#000000', 0.18]], 0, 0, 1, 1), 'stroke-width': 3, 'pointer-events': 'none' })
    grain(cap, shape(55, keyLift))
    svg('path', { d: icon, class: 'Icon', transform: `${surface(map, u, v, keyLift)} translate(-15 -15) scale(1.25)` }, cap)
    draw(g, box(map, u, v, 67, 68, 8, [2, -4]), 'transparent')
    return g
  }

  // ─── Крутилки: рифлёный металл ───

  function knob(root, map, u, v, r, height, glow) {
    const g = svg('g', {}, root)
    const lift = [height[0], height[1]]
    const base = circle(map, u, v, r, [0, 0], 90)
    const top = circle(map, u, v, r, lift, 90)
    if (glow) {
      blurred(g, circle(map, u, v, r * 1.42), '#ff9d1f', 0.95, 'tight').setAttribute('class', 'Glow')
      draw(g, circle(map, u, v, r * 1.22), '#ffd58a', { class: 'Glow', stroke: '#fff3da', 'stroke-width': 2 })
    }
    blurred(g, circle(map, u - r * 0.25, v + r * 0.25, r * 1.08), '#2f2217', glow ? 0.25 : 0.5, 'tight')
    solid(g, top, [-lift[0], -lift[1]], '#8f887f', '#8f887f', 24)
    // насечка: светлее там, куда падает свет
    const cx = top.reduce((s, p) => s + p[0], 0) / top.length
    const width = Math.max(...top.map((p) => p[0])) - cx
    top.forEach((p, i) => {
      const side = (p[0] - cx) / width
      const tone = Math.round(58 + 34 * Math.cos((side + 0.35) * 2.2))
      svg('path', { d: `M${p}L${base[i]}`, stroke: `hsl(34 9% ${i % 2 ? tone : tone - 24}%)`, 'stroke-width': 2 }, g)
    })
    draw(g, top, gradient([[0, '#fffdf8'], [0.5, '#d9d2c6'], [1, '#989087']], 0, 0, 1, 1))
    draw(g, circle(map, u, v, r * 0.88, lift), '#cfcac3', { stroke: '#7f786f', 'stroke-width': 1 })
    // токарные круги и блики на крышке
    const steps = 72
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2
      const b = ((i + 1.4) / steps) * Math.PI * 2
      const shine = Math.cos((a + 0.9) * 2)
      draw(g, [
        add(map(u, v), lift),
        add(map(u + Math.cos(a) * r * 0.87, v + Math.sin(a) * r * 0.87), lift),
        add(map(u + Math.cos(b) * r * 0.87, v + Math.sin(b) * r * 0.87), lift)
      ], shine > 0 ? '#fff' : '#4d4740', { opacity: Math.abs(shine) ** 2 * 0.42 + Math.random() * 0.06 })
    }
    for (let k = 0.2; k < 0.86; k += 0.13) {
      draw(g, circle(map, u, v, r * k, lift), 'none', { stroke: '#fff', 'stroke-width': 0.6, opacity: 0.4 })
    }
    const mark = draw(g, [[0, 0]], '#ee7d22', { stroke: '#8a3f05', 'stroke-width': 1 })
    return {
      node: g,
      turn(value) {
        const a = Math.PI * (0.75 + value * 1.5)
        mark.setAttribute('d', toPath(circle(map, u + Math.cos(a) * r * 0.62, v + Math.sin(a) * r * 0.62, r * 0.1, lift, 16)))
      }
    }
  }

  const tempoKnob = (root) => knob(root, face, 438, 454, 54, [22, -22])

  // ─── Контроллер ───

  const desk = plane(480, 340, [[118, 690], [512, 662], [626, 868], [172, 930]])
  const BODY = [0, 42]
  const PAD_LIFT = [1, -9]
  const padAt = (i) => [58 + (i % 3) * 74, 56 + Math.floor(i / 3) * 76]
  const faderU = (i) => [292, 357, 422][i]
  const jack = desk(276, 18)

  function controller(root) {
    const g = svg('g', {}, root)
    const outline = box(desk, 240, 170, 480, 340, 38)
    shadow(g, 352, 900, 290, 62, 0.3)
    blurred(g, outline.map((p) => add(p, [-8, 48])), '#35251a', 0.45, 'tight')
    const side = (k) => `hsl(32 6% ${k > 0.9 ? 52 : k < 0.14 ? 92 : 74 - k * 16}%)`
    solid(g, outline, BODY, side, gradient([[0, '#d3d0cc'], [0.35, '#ebe9e6'], [0.7, '#cbc7c2'], [1, '#b9b4ae']], 0, 0, 1, 0.8), 30)
    grain(g, outline, 'brushed')
    draw(g, box(desk, 240, 170, 472, 332, 35), 'none', { stroke: gradient([[0, '#ffffff'], [0.6, '#ffffff', 0.5], [1, '#8f8880']], 0, 0, 1, 1), 'stroke-width': 2.5 })
    for (const [u, v] of [[455, 24], [455, 316]]) screw(g, desk, u, v, 7)
    // разъём и штекер провода контроллера
    draw(g, circle(desk, 276, 18, 15), '#5e574f', { stroke: '#f6f3ee', 'stroke-width': 2 })
  }

  function pad(root, i, icon) {
    const [u, v] = padAt(i)
    const shape = (size, lift) => box(desk, u, v, size, size, 11, lift)
    const g = svg('g', {}, root)
    draw(g, shape(70, [0, 0]), '#4a433c', { stroke: '#f7f5f2', 'stroke-width': 1.4 })
    const cap = svg('g', { class: 'Cap' }, g)
    solid(cap, shape(64, PAD_LIFT), [-PAD_LIFT[0], -PAD_LIFT[1]], '#b3a48a', '#b3a48a', 8)
    const [light, mid] = icon ? ['#fdf4df', '#eeddb8'] : ['#f6efe2', '#ded3bf']
    draw(cap, shape(64, PAD_LIFT), radial([[0, light], [1, mid]], 0.45, 0.4, 0.75), { class: 'Face' })
    draw(cap, shape(55, PAD_LIFT), 'none', { stroke: gradient([[0, '#fff', 0.85], [0.6, '#fff', 0], [1, '#000', 0.14]], 0, 0, 0.5, 1), 'stroke-width': 2.5, 'pointer-events': 'none' })
    grain(cap, shape(64, PAD_LIFT))
    if (icon) {
      svg('path', { d: icon, class: 'Icon', transform: `${surface(desk, u, v, PAD_LIFT)} translate(-18 -18) scale(1.5)` }, cap)
    }
    draw(g, box(desk, u, v, 73, 75, 7, [1, -4]), 'transparent')
    return g
  }

  const faderLine = (i) => ({ top: desk(faderU(i), 140), bottom: desk(faderU(i), 308) })

  function slot(root, i) {
    const u = faderU(i)
    draw(root, box(desk, u, 224, 15, 196, 7), '#26221f', { stroke: '#f8f6f3', 'stroke-width': 1.8 })
    draw(root, box(desk, u + 1.5, 226, 6, 184, 3), '#0c0b0a')
    for (let k = 0; k <= 4; k++) {
      svg('path', { d: `M${desk(u - 22, 140 + k * 42)}L${desk(u - 13, 140 + k * 42)}`, stroke: '#7d766d', 'stroke-width': 1.5 }, root)
    }
  }

  // Колпачок рисуется вокруг (0, 0), дальше его двигают по прорези
  function faderCap(root, i) {
    const u = faderU(i)
    const origin = desk(u, 224)
    const local = (a, b) => {
      const p = desk(a, b)
      return [p[0] - origin[0], p[1] - origin[1]]
    }
    const g = svg('g', {}, root)
    const lift = [1, -22]
    blurred(g, box(local, u - 12, 234, 44, 30, 6), '#2f2217', 0.5, 'tight')
    solid(g, box(local, u, 224, 42, 30, 6, lift), [-lift[0], -lift[1] - 4], (k) => `hsl(34 14% ${72 - k * 22}%)`, '#ddd3c2', 14)
    draw(g, box(local, u, 224, 42, 30, 6, lift), gradient([[0, '#fbf6ec'], [0.45, '#d8cebd'], [0.55, '#efe8da'], [1, '#cfc4b1']]), { class: 'Face', stroke: '#fffaf0', 'stroke-width': 1 })
    draw(g, box(local, u, 224, 34, 4, 2, lift), '#ee7d22')
    return g
  }

  const filterKnob = (root) => knob(root, desk, 390, 70, 40, [0, -32], true)

  // ─── Провода ───


  const cableColors = {
    white: ['#9e9689', '#d2c8b7', '#ebe3d5'],
    winter: ['#91877b', '#c4b8aa', '#e4dbce'],
    orange: ['#827d76', '#b9b4ae', '#dcd8d3']
  }

  function cables(root) {
    const out = (u) => add(face(u, 620), [DEPTH[0] * 0.4, DEPTH[1] * 0.4])
    const [ax, ay] = out(150)
    const [bx, by] = out(370)
    const [cx, cy] = out(260)
    const [wx, wy] = winterJack
    const [jx, jy] = [jack[0], jack[1] - 46]
    const [hx, hy] = hubJack
    // Вертикальные касательные у штекеров, плавные изгибы на столе.
    const paths = {
      winter: `M${cx} ${cy + 48}
        C${cx} 778 ${wx} 800 ${wx} ${wy - 45}`,
      white: `M${ax} ${ay + 48}
        C${ax} 704 748 738 687 738
        C596 738 572 565 463 565
        C405 565 ${jx} 592 ${jx} ${jy}`,
      orange: `M${bx} ${by + 48}
        C${bx} 683 1004 707 1072 707
        C1137 707 1191 669 1254 669
        C1303 669 ${hx} 693 ${hx} ${hy - 48}`
    }
    const colors = cableColors
    const flow = {}
    for (const [name, d] of Object.entries(paths)) {
      const [edge, fill, shine] = colors[name]
      const line = (stroke, width, extra = {}) =>
        svg('path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'pointer-events': 'none', ...extra }, root)
      line('#4a362a', 15, { opacity: 0.32, transform: 'translate(-3 7)', filter: 'url(#tight)' })
      line(edge, 14)
      line(fill, 10, { transform: 'translate(0 -1)' })
      line(shine, 3, { transform: 'translate(1 -3)', filter: 'url(#hair)' })
      flow[name] = line(name === 'white' ? '#ffae2b' : '#fff4d6', 6, { class: 'Flow' })
    }
    // Наклон нижней грани сохраняем по ширине гнезда, ось кабеля вертикальна.
    for (const [x, y, palette] of [[ax, ay, colors.white], [cx, cy, colors.winter], [bx, by, colors.orange]]) {
      const socket = svg('g', { transform: `translate(${x} ${y}) skewY(-5)` }, root)
      svg('rect', { x: -22, y: -7, width: 44, height: 14, rx: 7, fill: '#574f47', stroke: '#eee7de', 'stroke-width': 1.2 }, socket)
      plug(socket, 0, 0, palette, 4)
    }
    return flow
  }

  // Штекер с гофрой, (x, y) — верхняя середина
  function plug(root, x, y, [edge, fill, shine], inset = 0) {
    const body = gradient([[0, edge], [0.3, shine], [0.65, fill], [1, edge]], 0, 0, 1, 0)
    svg('rect', { x: x - 20, y: y - 2 - inset, width: 40, height: 32 + inset, rx: 8, fill: body, stroke: edge, 'stroke-width': 1 }, root)
    for (let i = 0; i < 3; i++) {
      svg('rect', { x: x - 13 + i, y: y + 31 + i * 7, width: 26 - i * 2, height: 6, rx: 3, fill: body, stroke: edge, 'stroke-width': 0.8 }, root)
    }
  }

  // Штекер контроллера рисуется поверх его корпуса
  function jackPlug(root) {
    const [x, y] = jack
    shadow(root, x - 8, y + 4, 22, 9, 0.4, 'tight')
    const metal = gradient([[0, '#7b746b'], [0.35, '#fbf8f3'], [1, '#6f685f']], 0, 0, 1, 0)
    svg('rect', { x: x - 14, y: y - 12, width: 28, height: 15, rx: 4, fill: metal }, root)
    const [edge, fill, shine] = cableColors.white
    const body = gradient([[0, edge], [0.3, shine], [0.65, fill], [1, edge]], 0, 0, 1, 0)
    svg('rect', { x: x - 17, y: y - 48, width: 34, height: 38, rx: 9, fill: body, stroke: edge }, root)
  }

  // ─── Пустой USB-хаб ───

  const top = plane(448, 60, [[944, 748], [1390, 778], [1360, 818], [912, 788]])
  const hubJack = top(412, 27)
  const front = plane(448, 80, [[912, 788], [1360, 818], [1360, 896], [912, 866]])
  const ports = [62, 170, 278, 386].map((u) => front(u, 42).map(Math.round))

  function hub(root) {
    const g = svg('g', {}, root)
    shadow(g, 1135, 893, 252, 24, 0.35)
    shadow(g, 1135, 884, 220, 8, 0.45, 'tight')
    draw(g, box(top, 224, 30, 448, 60, 18), gradient([[0, '#ece9ed'], [1, '#bdb8c2']]))
    const side = [[1360, 818], [1390, 778], [1390, 850], [1360, 896]]
    draw(g, side, gradient([[0, '#a49da8'], [1, '#746d79']]), { stroke: '#e5e1e8', 'stroke-width': 1.5, 'stroke-linejoin': 'round' })
    solid(g, [[1366, 829], [1383, 807], [1383, 840], [1366, 864]], [4, 2], '#a85208', '#f6892a', 4)
    // полупрозрачный корпус: видны плата и детали внутри
    const body = box(front, 224, 40, 448, 80, 16)
    draw(g, body, gradient([[0, '#cfcad4'], [1, '#8e8795']]))
    draw(g, box(front, 224, 44, 420, 50, 8), '#5f6a55', { opacity: 0.35 })
    for (let i = 0; i < 38; i++) {
      draw(g, box(front, 24 + i * 10.8, 30 + ((i * 37) % 34), i % 5 ? 5 : 9, i % 3 ? 8 : 4, 1), i % 4 ? '#3f3a45' : '#d5a24a', { opacity: 0.45 })
    }
    draw(g, body, gradient([[0, '#ffffff', 0.55], [0.18, '#ffffff', 0.05], [0.8, '#ffffff', 0], [1, '#ffffff', 0.35]]), { stroke: '#f4f1f6', 'stroke-width': 2 })
    grain(g, body)
    for (const u of [62, 170, 278, 386]) {
      draw(g, box(front, u, 42, 70, 30, 5), gradient([[0, '#8b857f'], [0.4, '#f2efea'], [1, '#a9a39c']]), { stroke: '#5e5853', 'stroke-width': 1 })
      draw(g, box(front, u, 42, 60, 20, 2), '#171311')
      draw(g, box(front, u, 46, 46, 7, 1), gradient([[0, '#ffa64d'], [1, '#c75f08']]))
      for (let k = -1.5; k <= 1.5; k++) draw(g, box(front, u + k * 11, 43, 5, 2.5, 0), '#e8c36a')
    }
    // гнездо провода хаба
    const [x, y] = hubJack
    shadow(g, x - 5, y + 3, 24, 8, 0.4, 'tight')
    draw(g, circle(top, 412, 27, 21), '#49423c', { stroke: '#eeeae5', 'stroke-width': 2 })
    const connector = svg('g', { transform: `translate(${x} ${y}) scale(1 -1)` }, g)
    plug(connector, 0, 0, cableColors.orange)
  }

  // Флешка: (0,0) — место, где корпус встречается со штекером
  function drive(root, color, edge) {
    const g = svg('g', { class: 'Drive' }, root)
    const plugGroup = svg('g', { class: 'Plug' }, g)
    const metal = gradient([[0, '#77706a'], [0.2, '#f7f5f1'], [0.55, '#c3beb7'], [0.85, '#ece9e4'], [1, '#6d6660']], 0, 0, 1, 0)
    svg('rect', { x: -18, y: -32, width: 36, height: 36, rx: 2.5, fill: metal, stroke: '#69625c', 'stroke-width': 0.8 }, plugGroup)
    for (const x of [-12, 3]) svg('rect', { x, y: -23, width: 9, height: 9, rx: 1, fill: '#3d3732' }, plugGroup)
    svg('rect', { x: -27, y: 7, width: 54, height: 80, rx: 13, fill: edge }, g)
    svg('rect', { x: -27, y: 0, width: 54, height: 80, rx: 13, fill: color, class: 'Face' }, g)
    svg('rect', { x: -27, y: 0, width: 54, height: 80, rx: 13, fill: gradient([[0, '#000', 0.22], [0.22, '#fff', 0.45], [0.5, '#fff', 0.05], [1, '#000', 0.28]], 0, 0, 1, 0) }, g)
    svg('rect', { x: -27, y: 0, width: 54, height: 11, rx: 4, fill: gradient([[0, '#8d867f'], [0.35, '#fff'], [1, '#8d867f']], 0, 0, 1, 0) }, g)
    svg('rect', { x: -18, y: 17, width: 6, height: 48, rx: 3, fill: '#fff', opacity: 0.5, filter: 'url(#hair)' }, g)
    svg('rect', { x: -10, y: 65, width: 20, height: 8, rx: 4, fill: '#2f2721', opacity: 0.7, stroke: '#ffffff', 'stroke-width': 1 }, g)
    return g
  }

  return { svg, setup, device, winterDevice, key, keyAt, screenQuad, tempoKnob, cables, controller, jackPlug, pad, slot, faderLine, faderCap, filterKnob, hub, ports, drive }
})()
