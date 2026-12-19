@echo off
where javac >nul 2>nul
if errorlevel 1 (
    echo Java JDK was not found. Install a JDK and add its bin folder to PATH.
    pause
    exit /b 1
)
javac SmartKioskCheckout.java
if errorlevel 1 (
    echo Compilation failed. Review the messages above.
    pause
    exit /b 1
)
java SmartKioskCheckout
pause
