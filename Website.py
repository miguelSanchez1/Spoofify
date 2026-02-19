#!/usr/bin/env python3
"""
Simple HTTP server for Spoofytunes project
Run this script to start a local server on http://localhost:8080
"""
import http.server
import socketserver
import os
import webbrowser
from pathlib import Path

# Change to the directory containing the HTML files
os.chdir(Path(__file__).parent / "Spoofytunes-main" / "Spoofytunes-main")

PORT = 8080

Handler = http.server.SimpleHTTPRequestHandler

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    print(f"Server running at http://localhost:{PORT}/")
    print("Press Ctrl+C to stop the server")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")

