@echo off
setlocal
cd /d "%~dp0"
echo ==========================================
echo   课件卡片生成器 - Windows 桌面版 EXE 构建
echo ==========================================
echo.
where python >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Python。请安装 Python 3.10+ 并勾选 Add Python to PATH。
  pause
  exit /b 1
)
echo [1/3] 安装依赖...
python -m pip install --upgrade pip
if errorlevel 1 goto :error
python -m pip install -r requirements.txt
if errorlevel 1 goto :error
echo.
echo [2/3] 构建桌面 UI EXE...
python -m PyInstaller --noconfirm --clean --onefile --windowed --name "课件卡片生成器" card_studio.py
if errorlevel 1 goto :error
echo.
echo [3/3] 构建完成！
echo EXE：%~dp0dist\课件卡片生成器.exe
echo 双击 EXE 启动桌面编辑界面，无需 font.ttf，字体从 Windows 系统字体列表选择。
echo 背景图片可从任意文件夹扫描，导出 PNG 支持 1920x1080 和 1280x720。
pause
exit /b 0
:error
echo [错误] 构建失败，请检查上方错误信息。
pause
exit /b 1
