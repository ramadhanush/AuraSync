#!/usr/bin/env bash
cd "$(dirname "$0")"
echo "Starting AuraSync at http://127.0.0.1:8888/ ..."
(sleep 2 && (open "http://127.0.0.1:8888/" 2>/dev/null || xdg-open "http://127.0.0.1:8888/" 2>/dev/null)) &
python3 server.py || python server.py
