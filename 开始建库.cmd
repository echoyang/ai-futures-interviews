@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (python -B scripts\prepare.py --fetch --open) else (py -3 -B scripts\prepare.py --fetch --open)
pause
