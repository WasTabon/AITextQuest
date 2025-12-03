@echo off
echo Starting AI Dungeon Master...
echo.
echo Opening in browser: http://localhost:8000
echo.
start http://localhost:8000
python -m http.server 8000
