from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote, urlsplit
import json
import threading
import webbrowser

ROOT = Path(__file__).resolve().parent

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path == '/api/videos':
            folders = [ROOT / 'assets' / name for name in ('vids', 'videos')]
            folders.append(ROOT / 'videos')
            files = []
            for folder in folders:
                if folder.is_dir():
                    for path in sorted(folder.iterdir(), key=lambda p: (len(p.name), p.name.lower())):
                        if path.is_file() and path.suffix.lower() in ('.mp4', '.webm', '.mov', '.m4v', '.ogg'):
                            files.append(quote(path.relative_to(ROOT).as_posix()))
            (ROOT / 'video-list.js').write_text('window.piplupVideos = ' + json.dumps(files) + ';\n', encoding='utf-8')
            payload = json.dumps(files).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return
        super().do_GET()

if __name__ == '__main__':
    import sys
    server = ThreadingHTTPServer(('127.0.0.1', 8765), partial(Handler, directory=str(ROOT)))
    print('Dancing Piplup: http://127.0.0.1:8765')
    if '--no-browser' not in sys.argv:
        threading.Timer(0.5, lambda: webbrowser.open('http://127.0.0.1:8765')).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()
