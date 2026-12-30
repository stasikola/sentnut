#!/bin/zsh
cd "${0:A:h}" || exit 1
url=http://127.0.0.1:8765/
ready() {
  /usr/bin/curl --max-time 1 -fs "$url" | /usr/bin/grep -q 'src="usb-demo.js"'
}
if ready; then
  echo "Сервер уже работает. Открой $url и включи USB-режим."
  exit 0
fi
echo "Открой $url и включи USB-режим. Оставь это окно открытым до конца выступления."
echo "Для остановки нажми Ctrl+C."
exec python3 usb_demo.py
