@echo off
:: ============================================================
::  Inquiro — XAMPP Deployment Script
::  Copies the project to C:\xampp\htdocs\crm-for-job\
::  Run this AFTER installing XAMPP with PHP 8.2
:: ============================================================
title Inquiro XAMPP Deployment

echo.
echo  =========================================
echo   Inquiro - Deploying to XAMPP htdocs
echo  =========================================
echo.

:: Check XAMPP is installed
if not exist "C:\xampp\htdocs" (
    echo  [ERROR] C:\xampp\htdocs not found.
    echo  Please install XAMPP first from:
    echo  https://www.apachefriends.org/download.html
    echo  Choose the PHP 8.2 version.
    echo.
    pause
    exit /b 1
)

:: Check PHP version
"C:\xampp\php\php.exe" -r "if(PHP_MAJOR_VERSION < 8){echo 'FAIL';exit(1);}echo 'OK';" >nul 2>&1
if errorlevel 1 (
    echo  [ERROR] PHP 8+ required. Found older PHP in XAMPP.
    echo  Download XAMPP with PHP 8.2 from apachefriends.org
    pause
    exit /b 1
)

echo  [OK] XAMPP with PHP 8+ detected.
echo.

:: Set paths
set "SRC=e:\crm for job"
set "DEST=C:\xampp\htdocs\crm-for-job"

:: Remove old deployment if exists
if exist "%DEST%" (
    echo  [INFO] Removing old deployment at %DEST%...
    rmdir /s /q "%DEST%"
)

:: Copy project
echo  [INFO] Copying project files...
xcopy /e /i /h /y "%SRC%" "%DEST%" >nul

echo  [OK] Project copied to %DEST%
echo.

:: Verify PHP version inside XAMPP
echo  [INFO] Verifying PHP version...
"C:\xampp\php\php.exe" -r "echo 'PHP ' . PHP_VERSION . ' - OK';"
echo.

:: Check key files exist
echo  [INFO] Verifying key files...
if exist "%DEST%\index.php"              echo  [OK] index.php
if exist "%DEST%\submit-inquiry.php"     echo  [OK] submit-inquiry.php
if exist "%DEST%\setup.php"              echo  [OK] setup.php
if exist "%DEST%\config\database.php"    echo  [OK] config\database.php
if exist "%DEST%\includes\auth.php"      echo  [OK] includes\auth.php
if exist "%DEST%\includes\csrf.php"      echo  [OK] includes\csrf.php
if exist "%DEST%\admin\login.php"        echo  [OK] admin\login.php
if exist "%DEST%\admin\dashboard.php"    echo  [OK] admin\dashboard.php
if exist "%DEST%\assets\css\style.css"   echo  [OK] assets\css\style.css
if exist "%DEST%\assets\js\dashboard.js" echo  [OK] assets\js\dashboard.js
if exist "%DEST%\database\client_inquiry_system.sql" echo  [OK] database\client_inquiry_system.sql

echo.
echo  =========================================
echo   DEPLOYMENT COMPLETE
echo  =========================================
echo.
echo  NEXT STEPS:
echo  1. Open XAMPP Control Panel
echo  2. Start Apache  (green Start button)
echo  3. Start MySQL   (green Start button)
echo  4. Open in browser:
echo.
echo     http://localhost/crm-for-job/setup.php
echo       ^-- Click "Run Setup Now" to create DB + admin
echo.
echo     http://localhost/crm-for-job/
echo       ^-- Public landing page
echo.
echo     http://localhost/crm-for-job/admin/login.php
echo       ^-- Admin portal
echo.
echo  ADMIN CREDENTIALS:
echo     Email:    admin@inquiro.com
echo     Password: AdminPassword@123
echo.
pause

