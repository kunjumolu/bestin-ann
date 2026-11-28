@echo off
title Push to Git - Jubin and Saliny
setlocal enabledelayedexpansion

:: Set tools in PATH
set "PATH=%LOCALAPPDATA%\Programs\nodejs;%LOCALAPPDATA%\Programs\MinGit\cmd;%LOCALAPPDATA%\Programs\GitCredentialManager;%PATH%"
cd /d "%~dp0"

echo ========================================================
echo   JUBIN ^& SALINY WEDDING - GIT PUSH HELPER
echo ========================================================
echo.

:: Check for any modified or untracked changes
git status --porcelain > "%TEMP%\git_changes.txt" 2>&1
set /p CHANGES=<"%TEMP%\git_changes.txt"
del "%TEMP%\git_changes.txt" >nul 2>&1

if not "!CHANGES!"=="" (
    echo [1/3] Detected new / modified files in project.
    echo.
    set "COMMIT_MSG="
    set /p "COMMIT_MSG=Enter commit message (or press Enter for automatic update): "
    if "!COMMIT_MSG!"=="" (
        set "COMMIT_MSG=Update wedding invitation project (!date! !time!)"
    )
    
    echo.
    echo [2/3] Building production assets...
    call npm run build
    
    echo.
    echo [3/3] Committing changes...
    git add -A
    git commit -m "!COMMIT_MSG!"
) else (
    echo No new uncommitted file changes detected. Checking for unpushed commits...
)

echo.
echo Pushing to GitHub (https://github.com/theerthaanilkumar/Jubin-and-Saliny.git)...
git push origin main

echo.
if %ERRORLEVEL% equ 0 (
    echo ========================================================
    echo   SUCCESS! All changes are live on GitHub!
    echo   Repo: https://github.com/theerthaanilkumar/Jubin-and-Saliny
    echo ========================================================
) else (
    echo ========================================================
    echo   Push failed or encountered an error.
    echo   Please check your internet connection or GitHub credentials.
    echo ========================================================
)

echo.
pause
