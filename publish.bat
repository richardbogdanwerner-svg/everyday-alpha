@echo off
setlocal enabledelayedexpansion
title Publish EVERYDAY to GitHub
cd /d "%~dp0"

set "OWNER=RBWDev"
set "REPO=everyday-alpha"
set "REMOTE=https://github.com/%OWNER%/%REPO%.git"
if not "%~1"=="" set "REMOTE=%~1"

echo ============================================
echo  Publish EVERYDAY to GitHub
echo ============================================
echo.

where git >nul 2>nul
if errorlevel 1 (
  echo Git was not found. Install it from https://git-scm.com/download/win and run this file again.
  pause
  exit /b 1
)

echo Step 1 of 3: make sure the repository exists.
echo If GitHub shows "Repository not found" later, open this page and create it:
echo   https://github.com/new?name=%REPO%^&owner=%OWNER%^&visibility=public
echo   Name: %REPO%   Owner: %OWNER%   Visibility: Public
echo   Do not add a README or a .gitignore.
echo.
start "" "https://github.com/new?name=%REPO%&owner=%OWNER%&visibility=public"
echo Create the repository in the page that opened, then come back here.
pause

echo.
echo Step 2 of 3: prepare the local repository.
if not exist ".git" (
  git init -b main
  git add -A
  git commit -m "Import EVERYDAY alpha"
  if errorlevel 1 (
    echo Could not make the first commit. Check that Git has your name and email:
    echo   git config --global user.name "Your Name"
    echo   git config --global user.email "you@example.com"
    pause
    exit /b 1
  )
)
if not "%~1"=="" (
  git remote add origin "%REMOTE%" 2>nul || git remote set-url origin "%REMOTE%"
) else (
  git remote add origin "%REMOTE%" 2>nul || git remote set-url origin "%REMOTE%"
)
git branch -M main
git tag -l v0.1.0-alpha.1 >nul 2>nul
if errorlevel 1 git tag -a v0.1.0-alpha.1 -m "Alpha release v0.1.0-alpha.1"

echo.
echo Step 3 of 3: upload the code.
echo A browser window may open. Sign in to GitHub to allow the upload.
echo.
git push -u origin main
if errorlevel 1 (
  echo.
  echo Upload failed. Common causes:
  echo  - The repository does not exist yet. Create it on GitHub first.
  echo  - You signed in to a different GitHub account.
  echo  - Your account has no right to write to %OWNER%.
  echo.
  pause
  exit /b 1
)
git push origin v0.1.0-alpha.1

echo.
echo Done. The code is at %REMOTE%
echo Open the Actions tab there to watch the checks run.
pause
