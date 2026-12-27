@echo off
setlocal
cd /d "%~dp0"
echo ==========================================
echo   离线课件卡片工坊 - Qt5 Windows 桌面版
echo ==========================================
where python >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Python 3.10+，请安装并勾选 Add Python to PATH。
  pause
  exit /b 1
)
echo [1/3] 安装 Qt5 与打包依赖...
python -m pip install --upgrade pip
if errorlevel 1 goto :error
python -m pip install -r requirements.txt
if errorlevel 1 goto :error
echo [2/3] 构建 Qt5 桌面编辑器...
python -m PyInstaller --noconfirm --clean --onefile --windowed --collect-all PyQt5 --collect-all PyQtWebEngine --hidden-import=PyQt5.QtWebEngineWidgets --hidden-import=PyQt5.QtWebEngineCore --add-data "index.html;." --add-data "styles.css;." --add-data "app.js;." --name "离线课件卡片工坊" card_studio.py
if errorlevel 1 goto :error
echo [3/3] 构建完成！
echo EXE：%~dp0dist\离线课件卡片工坊.exe
echo 运行依赖：Qt5 / QtWebEngine 已打包。
pause
exit /b 0
:error
echo [错误] 构建失败，请检查上方错误信息。
pause
exit /b 1
