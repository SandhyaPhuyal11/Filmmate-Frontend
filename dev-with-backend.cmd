@echo off
setlocal EnableDelayedExpansion

set FRONTEND_DIR=%~dp0
for %%I in ("%FRONTEND_DIR%..") do set SOURCE_DIR=%%~fI
set BACKEND_DIR=%SOURCE_DIR%\FILMMATE

if not exist "%BACKEND_DIR%\start_backend.bat" (
  echo Backend starter not found: "%BACKEND_DIR%\start_backend.bat"
  exit /b 1
)

call :check_port 5000
if !errorlevel! NEQ 0 (
  echo Backend is not running on 127.0.0.1:5000. Starting it now...
  start "Filmmate Backend" cmd /k "cd /d \"%BACKEND_DIR%\" && call start_backend.bat"

  for /l %%i in (1,1,25) do (
    call :check_port 5000
    if !errorlevel! EQU 0 goto run_frontend
    timeout /t 1 /nobreak >nul
  )

  echo Backend did not become ready on 127.0.0.1:5000.
  echo Check the backend window or "%BACKEND_DIR%\startup.log" for details.
  exit /b 1
)

:run_frontend
call npm run dev:frontend
exit /b %errorlevel%

:check_port
powershell -NoProfile -Command "$client = New-Object Net.Sockets.TcpClient; try { $client.Connect('127.0.0.1', %1); exit 0 } catch { exit 1 } finally { $client.Dispose() }"
exit /b %errorlevel%
