@echo off
SETLOCAL
set SCRIPT_DIR=%~dp0
set WRAPPER_DIR=%SCRIPT_DIR%.mvn\wrapper
set JAR=%WRAPPER_DIR%\maven-wrapper.jar
if not exist "%JAR%" (
  echo maven wrapper jar not found, downloading...
  if not exist "%WRAPPER_DIR%" mkdir "%WRAPPER_DIR%"
  powershell -Command "(New-Object System.Net.WebClient).DownloadFile('https://repo1.maven.org/maven2/io/takari/maven-wrapper/0.5.6/maven-wrapper-0.5.6.jar','%JAR%')"
  if errorlevel 1 (
    echo Failed to download maven-wrapper.jar. Please install Maven or download the wrapper jar manually.
    exit /b 1
  )
)

java -jar "%JAR%" %*
ENDLOCAL
