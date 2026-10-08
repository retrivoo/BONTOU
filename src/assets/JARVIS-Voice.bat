@echo off
title JARVIS Voice
echo.
echo   Starting JARVIS voice mode - say "Hey JARVIS" then your command.
echo   Keep this window open while you use it. Close it to stop listening.
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0jarvis-voice.ps1"
echo.
echo   Voice mode has stopped.
pause