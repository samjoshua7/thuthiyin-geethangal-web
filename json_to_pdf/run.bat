@echo off
setlocal
cd /d "%~dp0"

echo =======================================================
echo  Thuthiyin Geethangal - RTDB JSON to PDF Converter
echo =======================================================
echo.

where python >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Python is not found in your PATH.
    echo Please install Python 3.8+ and ensure it is added to your PATH.
    echo.
    pause
    exit /b 1
)

echo Running generate_pdf.py...
echo.
python generate_pdf.py

if %ERRORLEVEL% equ 0 (
    echo.
    echo [SUCCESS] PDF generation completed successfully!
    echo Output: "%~dp0Thuthiyin_Geethangal.pdf"
) else (
    echo.
    echo [FAILED] An error occurred during PDF generation.
)

echo.
pause
