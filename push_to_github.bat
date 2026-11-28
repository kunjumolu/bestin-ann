@echo off
title Push to GitHub - Jubin and Saliny
set "PATH=%LOCALAPPDATA%\Programs\MinGit\cmd;%LOCALAPPDATA%\Programs\GitCredentialManager;%PATH%"
cd /d "%~dp0"
echo ========================================================
echo Pushing project to https://github.com/theerthaanilkumar/Jubin-and-Saliny.git
echo ========================================================
git push -u origin main
echo.
if %ERRORLEVEL% equ 0 (
    echo SUCCESS! Project pushed successfully to GitHub!
) else (
    echo.
    echo If prompted above, sign in with your GitHub account.
)
echo.
pause
