#!/usr/bin/env python3
"""Beacon log server for tauri-event-capture.

Truncates LOG_PATH on start; accepts CORS-enabled POST /log bodies
(one line each) and returns 204. Run from the repo root so the log
lands in scratch/. Press Ctrl-C to stop.

Usage: python3 beacon_server.py [PORT] [LOG_PATH]
"""
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8125
LOG_PATH = sys.argv[2] if len(sys.argv) > 2 else "scratch/debug-capture.log"


class Handler(BaseHTTPRequestHandler):
    def _cors(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.end_headers()

    def do_OPTIONS(self):
        self._cors()

    def do_POST(self):
        n = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(n).decode("utf-8", "replace")
        with open(LOG_PATH, "a") as f:
            f.write(body + "\n")
        self._cors()

    def do_GET(self):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"ok")

    def log_message(self, *args):  # keep stdout quiet
        pass


if __name__ == "__main__":
    open(LOG_PATH, "w").close()  # truncate on start
    print(f"capture beacon on http://127.0.0.1:{PORT} -> {LOG_PATH}")
    HTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
