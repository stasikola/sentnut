// GitHub Pages: read-only access to one user-selected file per scene.
;(() => {
  const bar = document.querySelector('.Scenes')
  if (!bar) return
  const open = document.createElement('button')
  open.textContent = 'USB / SD'
  open.style.setProperty('--color', '#e4dbcc')
  bar.append(open)
  const panel = document.createElement('dialog')
  panel.className = 'MediaSetup'
  panel.innerHTML = `
    <form method="dialog"><button>Готово</button></form>
    <h2>Мои флешки</h2>
    <p>Подключи USB или SD. Для каждой сцены выбери свой файл на носителе. Оставь его на месте и не меняй. Сайт проверяет имя, размер и дату изменения. Содержимое не читается. Данные остаются в этом браузере.</p>
    <div></div>
    <p role="status"></p>
    <button id="watchMedia">Включить отслеживание</button>
    <button id="manualMedia">Открыть файл вручную</button>
    <p>Ручной режим узнаёт сцену по выбранному файлу. Повторный выбор отключает её. Автоматически извлечение в этом режиме не определяется.</p>`
  panel.addEventListener('keydown', event => event.stopPropagation())
  document.body.append(panel)
  const rows = panel.querySelector('div')
  const status = panel.querySelector('[role=status]')
  const watch = panel.querySelector('#watchMedia')
  const manual = panel.querySelector('#manualMedia')
  const native = typeof window.showOpenFilePicker === 'function'
  const ids = Object.keys(driveNodes)
  const entries = new Map()
  const active = new Set()
  let monitoring = false
  let db
  let busy = false
  const signature = file => JSON.stringify([file.name, file.size, file.lastModified])
  const message = text => { status.textContent = text }
  open.onclick = () => panel.showModal()
  function render() {
    rows.replaceChildren()
    for (const id of ids) {
      const entry = entries.get(id)
      const row = document.createElement('section')
      const label = document.createElement('span')
      label.textContent = tracks[id].name.slice(8,-1) + (entry ? ' · ' + entry.name : '')
      row.style.borderColor = tracks[id].color
      const choose = document.createElement('button')
      choose.textContent = entry ? 'Заменить' : 'Выбрать файл'
      choose.onclick = () => pick(id)
      row.append(label, choose)
      if (entry) {
        const remove = document.createElement('button')
        remove.textContent = 'Забыть'
        remove.onclick = () => {
          disconnect(id)
          entries.delete(id)
          save()
          render()
        }
        row.append(remove)
      }
      rows.append(row)
    }
    watch.hidden = !native
    watch.textContent = monitoring ? 'Отключить отслеживание' : 'Включить отслеживание'
    open.textContent = monitoring ? '● USB / SD' : 'USB / SD'
  }
  function save() {
    if (!db) return message('Настройки доступны только до закрытия страницы.')
    try {
      const tx = db.transaction('media','readwrite')
      tx.objectStore('media').put([...entries], 'bindings')
      tx.onabort = () => message('Не удалось сохранить привязки в браузере.')
    } catch { message('Настройки доступны только до закрытия страницы.') }
  }
  function disconnect(id) {
    active.delete(id)
    if (slots.includes(id)) ejectDrive(id)
  }
  function connect(id) {
    if (!powered || active.has(id)) return
    insertDrive(id)
    active.add(id)
  }
  function bind(id, file, handle) {
    const key = signature(file)
    const previous = ids.find(other => entries.get(other)?.key === key)
    if (!id) {
      if (!previous) return message('Сначала назначь этот файл одной из сцен.')
      if (!powered) return message('Включи питание инструмента.')
      toggleDrive(previous)
      panel.close()
      return
    }
    if (previous && previous !== id) return message('Файл с такими данными уже назначен. Выбери другой файл.')
    if (entries.has(id)) disconnect(id)
    entries.set(id, { key, name: file.name, handle })
    message(handle ? 'Отслеживание включено. После перезагрузки включи его снова.' : 'Файл назначен. Для повторного запуска открой его вручную.')
    save()
    if (handle) monitoring = true
    if (powered) {
      if (handle) connect(id)
      else insertDrive(id)
    }
    render()
  }
  async function pick(id) {
    if (powered) initWebAudio()
    if (id && native) {
      try {
        const [handle] = await window.showOpenFilePicker()
        bind(id, await handle.getFile(), handle)
        return
      } catch (error) {
        if (error.name === 'AbortError') return
        message('Автодоступ недоступен. Выбери файл для ручного режима.')
      }
    }
    const input = document.createElement('input')
    input.type = 'file'
    input.onchange = () => { if (input.files[0]) bind(id, input.files[0]) }
    input.click()
  }
  manual.onclick = () => pick()
  async function scan() {
    if (!monitoring || busy || !powered) return
    busy = true
    try {
      for (const [id, entry] of entries) {
        if (!entry.handle) continue
        let present = false
        try {
          present = signature(await entry.handle.getFile()) === entry.key
        } catch (error) {
          if (error.name === 'NotAllowedError') message('Разреши доступ к файлу через «Заменить».')
        }
        if (!monitoring || !powered || entries.get(id) !== entry) continue
        if (present) connect(id)
        else if (active.has(id)) disconnect(id)
      }
    } finally { busy = false }
  }
  watch.onclick = async () => {
    if (monitoring) {
      monitoring = false
      for (const id of active) disconnect(id)
      message('Отслеживание отключено.')
    } else {
      if (!powered) return message('Включи питание инструмента.')
      const handles = [...entries.values()].filter(e => e.handle)
      if (!handles.length) return message('Сначала выбери файл на носителе.')
      initWebAudio()
      message('Проверяю доступ. Если файл недоступен, выбери его повторно через «Заменить».')
      await Promise.allSettled(handles.map(e => e.handle.requestPermission({mode:'read'})))
      monitoring = true
      scan()
    }
    render()
  }
  setInterval(scan, 500)
  open.disabled = true
  function ready() { render(); open.disabled = false }
  try {
    const request = indexedDB.open('sentnut-media', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('media')
    request.onerror = ready
    request.onsuccess = () => {
      db = request.result
      const read = db.transaction('media').objectStore('media').get('bindings')
      read.onerror = ready
      read.onsuccess = () => {
        for (const [id, entry] of read.result || []) if (ids.includes(id)) entries.set(id, entry)
        if (native) message('Отслеживание проверяет доступность выбранных файлов. При смене пути выбери файл заново.')
        ready()
      }
    }
  } catch { ready() }
})()
