@echo off
setlocal enabledelayedexpansion
title Override EVERYDAY files on GitHub
cd /d "%~dp0"

set "OWNER=richardbogdanwerner-svg"
set "REPO=everyday-alpha"
set "REMOTE=https://github.com/%OWNER%/%REPO%.git"
set "FORCE="
if not "%~1"=="" (
  if /i "%~1"=="--force" (set "FORCE=1") else (set "REMOTE=%~1")
)
if /i "%~2"=="--force" set "FORCE=1"

echo ============================================
echo  Replace the files in the GitHub repo
echo ============================================
echo.
echo Target: %REMOTE%
echo This copies the files next to this script over the repo, then commits and pushes.
echo.

where git >nul 2>nul
if errorlevel 1 (
  echo Git was not found. Install it from https://git-scm.com/download/win and run this file again.
  pause
  exit /b 1
)

set /p "ANS=Use this target? Press Enter to continue, or type n to stop: "
if /i "%ANS%"=="n" exit /b 0

set "WORK=%TEMP%\everyday-override"
if exist "%WORK%" rmdir /s /q "%WORK%"

echo.
echo Step 1 of 3: copy the repo from GitHub.
git clone --depth 1 "%REMOTE%" "%WORK%"
if errorlevel 1 (
  echo.
  echo Clone failed. Check the address, your internet, and that you are signed in.
  pause
  exit /b 1
)

echo.
echo Step 2 of 3: replace the files.
robocopy "%~dp0." "%WORK%" /E /XD ".git" "node_modules" ".next" /XF "*.zip" "*.bundle" /NFL /NDL /NJH /NJS /NP >nul
if errorlevel 8 (
  echo Copy failed. Close any open files and try again.
  pause
  exit /b 1
)

pushd "%WORK%"
git add -A
git -c user.name="%USERNAME%" -c user.email="%USERNAME%@users.noreply.github.com" commit -m "Replace files with the installable app build"
if errorlevel 1 (
  echo Nothing changed. The repo already has these files.
  popd
  pause
  exit /b 0
)

echo.
echo Step 3 of 3: send it to GitHub.
echo Sign in to GitHub if a browser window opens.
for /f "delims=" %%b in ('git rev-parse --abbrev-ref HEAD') do set "BRANCH=%%b"
echo Branch: !BRANCH!
git push origin HEAD:!BRANCH!
if errorlevel 1 (
  echo.
  echo The normal push was refused. This happens when the local history and the
  echo repo history do not match.
  echo Run this file again with the word --force to replace the repo content:
  echo   override.bat --force
  echo That rewrites the main branch on GitHub. Earlier commits are replaced.
  popd
  pause
  exit /b 1
)

if defined FORCE (
  echo.
  echo Sending with --force.
  git push --force origin HEAD:!BRANCH!
)

popd
echo.
echo Done. Open %REMOTE% and check the files list.
echo The CI workflow starts on its own.
pause
