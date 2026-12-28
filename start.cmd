@echo off
rem Starts the game with the project-local Node.js and opens the browser.
cd /d "%~dp0"
set "PATH=%~dp0.tools\node-v26.15.1-win-x64;%PATH%"
if not exist node_modules call npm install
call npm run dev -- --open
pause
