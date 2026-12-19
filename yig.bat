@echo off
chcp 65001 >nul
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (python tools\yig.py %*) else (py -3 tools\yig.py %*)
pause
