// Локальный стенд macOS. Накопители остаются доступными только для чтения метаданных.
;(async () => {
  const panel = document.createElement('div')
  panel.className = 'UsbPanel'
  const button = document.createElement('button')
  const details = document.createElement('details')
  const summary = document.createElement('summary')
  const list = document.createElement('div')
  details.append(summary, list)
  panel.append(button, details)
  document.body.append(panel)

  const colors = Object.keys(tracks).filter(id => tracks[id].scene)
  const names = { green: '🟢 Утро', blue: '🔵 Ночь', orange: '🟠 Шторм', yellow: '🟡 Новый год' }
  const store = 'island.media.v1'
  button.disabled = true
  button.textContent = 'Загрузка SD / USB…'
  const local = JSON.parse(localStorage.getItem(store) || '{}')
  const shared = await fetch('/bindings').then(r => r.json()).catch(() => undefined)
  const saved = shared ?? local
  const bindings = new Map(Object.entries(saved))
  const inserted = new Set()
  let devices = null
  let armed = false
  let offline = false

  let pending = Promise.resolve()
  function save() {
    const body = JSON.stringify(Object.fromEntries(bindings))
    localStorage.setItem(store, body)
    pending = pending.then(async () => {
      const result = await fetch('/bindings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
      if (!result.ok) throw new Error()
    }).catch(() => { summary.textContent = 'Привязки сохранены только в браузере' })
  }

  if (shared === null && bindings.size === 4) save()

  function assign(device, color) {
    const old = bindings.get(device.id)
    for (const [id, entry] of bindings) {
      if (entry.color !== color) continue
      if (old) entry.color = old.color
      else bindings.delete(id)
    }
    bindings.set(device.id, { name: device.name, color })
    save()
    sync()
  }

  function render(unique) {
    list.replaceChildren()
    summary.textContent = 'Накопители · ' + bindings.size + '/4'
    const hint = document.createElement('p')
    hint.textContent = 'При первом подключении сцены назначаются по порядку. Выбор занятой сцены меняет привязки местами.'
    list.append(hint)
    for (const device of unique) {
      const row = document.createElement('label')
      row.textContent = device.name + (device.weak ? ' (по имени и размеру)' : '')
      const menu = document.createElement('select')
      if (!bindings.has(device.id)) menu.add(new Option('Выбрать сцену', ''))
      for (const color of colors) menu.add(new Option(names[color], color))
      menu.value = bindings.get(device.id)?.color || ''
      menu.onchange = () => { if (menu.value) assign(device, menu.value) }
      row.append(menu)
      list.append(row)
    }
    for (const [id, entry] of bindings) {
      if (unique.some(d => d.id === id)) continue
      const row = document.createElement('div')
      row.textContent = entry.name + ' · ' + names[entry.color]
      const forget = document.createElement('button')
      forget.textContent = 'Отвязать'
      forget.onclick = () => { bindings.delete(id); save(); sync() }
      row.append(forget)
      list.append(row)
    }
    if (devices && devices.length !== unique.length) {
      const warning = document.createElement('p')
      warning.textContent = 'Совпадают идентификаторы носителей. Подключи карты по одной для проверки.'
      list.append(warning)
    }
  }

  function sync() {
    const unique = (devices || []).filter(d => devices.filter(other => other.id === d.id).length === 1)
    if (armed && powered && devices && !offline) {
      const free = colors.filter(c => ![...bindings.values()].some(entry => entry.color === c))
      for (const d of unique) {
        if (!bindings.has(d.id) && free.length) {
          bindings.set(d.id, { name: d.name, color: free.shift() })
          save()
        }
      }
    }
    const wanted = new Set(armed ? unique.map(d => bindings.get(d.id)?.color).filter(Boolean) : [])
    if (powered && (!armed || (devices && !offline))) {
      for (const color of inserted) {
        if (!wanted.has(color)) {
          window.island.ejectDrive(color)
          inserted.delete(color)
        }
      }
      for (const color of wanted) {
        if (!inserted.has(color)) {
          window.island.insertDrive(color)
          inserted.add(color)
        }
      }
    }
    button.disabled = !powered
    button.textContent = !powered ? 'Включи питание прибора'
      : !armed ? '▶ Включить USB-режим'
      : offline ? 'Восстанавливаю связь…'
      : !devices ? 'Проверяю носители…'
      : inserted.size ? '● SD / USB · ' + inserted.size + ' · Остановить'
      : 'Ожидаю SD или USB'
    render(unique)
  }

  button.onclick = async () => {
    if (!armed) {
      await Tone.start()
      if (!audio) initWebAudio()
    }
    armed = !armed
    sync()
  }
  const events = new EventSource('/events')
  events.onmessage = ({ data }) => {
    const next = JSON.parse(data)
    if (!offline && JSON.stringify(next) === JSON.stringify(devices)) return
    devices = next
    offline = false
    sync()
  }
  events.onerror = () => { offline = true; sync() }
  new MutationObserver(sync).observe(document.getElementById('power'), { attributes: true, attributeFilter: ['aria-checked'] })
  sync()
})()
