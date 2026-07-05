@echo off
cd /d "%~dp0"
echo Starting SafeEdge AI Backend...
echo.
uvicorn api_server:app --reload --host 127.0.0.1 --port 8000
pause
