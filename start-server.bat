@echo off
cd /d "%~dp0"
echo Open http://127.0.0.1:8876/experiments/blender-site-v6/
echo Stop server: Ctrl+C
where py >nul 2>nul
if errorlevel 1 (
 python -m http.server 8876 --bind 127.0.0.1
) else (
 py -3 -m http.server 8876 --bind 127.0.0.1
)
pause
