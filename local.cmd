@echo off
setlocal
cd /d "%~dp0"
set "NEXT_TELEMETRY_DISABLED=1"
if exist ".runtime\node_modules\node-win-x64\bin\node.exe" (
  set "PATH=%CD%\.runtime\node_modules\node-win-x64\bin;%PATH%"
  ".runtime\node_modules\node-win-x64\bin\node.exe" ".runtime\node_modules\npm\bin\npm-cli.js" %*
) else (
  call npm.cmd %*
)
exit /b %errorlevel%
