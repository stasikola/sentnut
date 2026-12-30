"""Run with python3 usb_demo.py on macOS, then visit http://127.0.0.1:8765/."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import plistlib
import subprocess
import mimetypes
import tempfile
import threading
import time
import json
import hashlib
import re

ROOT = Path(__file__).resolve().parent
FILES = set("reset.css style.css tone.js samples.js sounds.js screen.js draw.js script.js web-usb.js usb-demo.js".split())


def diskutil(*args):
    return plistlib.loads(subprocess.check_output(
        ["/usr/sbin/diskutil", *args], timeout=4))


def identify(disk):
    info = diskutil("info", "-plist", disk["DeviceIdentifier"])
    bus = info.get("BusProtocol", "")
    if not (info.get("RemovableMedia") or bus in ("Secure Digital", "SD", "SD Card")
            or (info.get("Internal") is False and bus in ("USB", "Thunderbolt"))):
        return None
    parts = [p for p in disk.get("Partitions", [])
             if p.get("Content") not in ("EFI", "Apple_Boot", "Microsoft Reserved")]
    if not parts and disk.get("Content", "").endswith("partition_scheme"):
        return None
    part = max(parts, key=lambda p: p.get("Size", 0)) if parts else disk
    volume = diskutil("info", "-plist", part["DeviceIdentifier"]) if parts else info
    size = info.get("TotalSize") or disk.get("Size", 0)
    if not size:
        return None
    label = volume.get("VolumeName") or part.get("VolumeName")
    uid = (part.get("DiskUUID") or volume.get("DiskUUID") or
           volume.get("VolumeUUID") or part.get("VolumeUUID") or info.get("MediaUUID"))
    if not uid and not label:
        return None
    # Never use the reader serial number or a transient /dev/diskN as identity.
    key = str(uid) if uid else f"label:{label}:{size}"
    return {"id": hashlib.sha256(key.encode()).hexdigest()[:24],
            "name": f"{label or info.get('MediaName') or 'SD / USB'} · {size / 1e9:.1f} ГБ",
            "weak": not bool(uid)}


def connected():
    disks = diskutil("list", "-plist", "physical")["AllDisksAndPartitions"]
    return [device for disk in disks if (device := identify(disk))]


changed = threading.Event()


def scan():
    while True:
        changed.wait(timeout=4)
        changed.clear()
        time.sleep(0.06)
        try:
            publish(connected())
        except (subprocess.SubprocessError, OSError, ValueError, KeyError, plistlib.InvalidFileException):
            time.sleep(0.3)
            changed.set()


updates = threading.Condition()
present = None


def publish(value):
    global present
    with updates:
        if present != value:
            present = value
            updates.notify_all()


def watch():
    try:
        with tempfile.TemporaryDirectory() as folder:
            binary = Path(folder) / "usb_watch"
            subprocess.run(["/usr/bin/clang", ROOT / "usb_watch.c", "-framework",
                            "DiskArbitration", "-framework", "CoreFoundation",
                            "-o", binary], check=True)
            with subprocess.Popen([binary], stdout=subprocess.PIPE) as watcher:
                try:
                    for line in watcher.stdout:
                        changed.set()
                finally:
                    watcher.terminate()
    except (OSError, subprocess.SubprocessError):
        pass
    while True:
        changed.set()
        time.sleep(0.7)


CONFIG = ROOT / ".island-bindings.json"
config_lock = threading.Lock()


class Demo(BaseHTTPRequestHandler):
    def do_POST(self):
        if (self.path != "/bindings" or self.headers.get("Host") != "127.0.0.1:8765"
                or self.headers.get("Origin") != "http://127.0.0.1:8765"
                or self.headers.get("Content-Type") != "application/json"):
            return self.send_error(403)
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= 16384:
                return self.send_error(400)
            entries = json.loads(self.rfile.read(size))
            if not isinstance(entries, dict) or len(entries) > 4:
                return self.send_error(400)
            available = {"green", "blue", "orange", "yellow"}
            for uid, item in entries.items():
                if not re.fullmatch("[0-9a-f]{24}", uid) or not isinstance(item["name"], str):
                    return self.send_error(400)
                available.remove(item["color"])
        except (ValueError, KeyError, TypeError):
            return self.send_error(400)
        with config_lock:
            with tempfile.NamedTemporaryFile(mode="w", dir=ROOT, delete=False) as tmp:
                json.dump(entries, tmp)
            Path(tmp.name).replace(CONFIG)
        self.send_response(204)
        self.end_headers()


    def do_GET(self):
        if self.headers.get("Host") != "127.0.0.1:8765":
            return self.send_error(403)
        name = self.path[1:].partition("?")[0]
        if name == "events":
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            try:
                while True:
                    with updates:
                        state = present
                    value = json.dumps(state)
                    self.wfile.write(f"data: {value}\n\n".encode())
                    with updates:
                        updates.wait_for(lambda: present != state, timeout=10)
            except ConnectionError:
                return
        elif name == "bindings":
            data = CONFIG.read_bytes() if CONFIG.exists() else b"null"
            mime = "application/json"
        elif name in ("", "index.html"):
            data = (ROOT / "index.html").read_bytes().replace(
                b"</head>", b'<script src="usb-demo.js" defer></script></head>')
            mime = "text/html"
        elif name in FILES:
            data = (ROOT / name).read_bytes()
            mime = mimetypes.guess_type(name)[0] or "application/octet-stream"
        else:
            return self.send_error(404)
        self.send_response(200)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 8765), Demo)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    changed.set()
    threading.Thread(target=scan, daemon=True).start()
    watch()
