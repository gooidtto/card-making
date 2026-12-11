@echo off
setlocal
cd /d "%~dp0"

echo ==========================================
echo   课件卡片批量生成器 - Windows EXE 构建
echo ==========================================
echo.

where python >nul 2>nul
if errorlevel 1 (
    echo [错误] 未检测到 Python。请先安装 Python 3.9 或更高版本，并勾选 Add Python to PATH。
    pause
    exit /b 1
)

echo [1/3] 安装依赖...
python -m pip install --upgrade pip
if errorlevel 1 goto :error
python -m pip install -r requirements.txt
if errorlevel 1 goto :error

echo.
echo [2/3] 清理旧构建并打包...
python -m PyInstaller --noconfirm --clean --onefile --name "课件卡片批量生成器" make_slides.py
if errorlevel 1 goto :error

echo.
echo [3/3] 构建完成！
echo EXE 文件位置：%~dp0dist\课件卡片批量生成器.exe
echo 将 EXE 复制到目标文件夹后首次运行，会自动创建 data.csv、backgrounds 和 output。
echo 请将支持中文的字体文件 font.ttf 放在 EXE 同级目录。
echo.
pause
exit /b 0

:error
echo.
echo [错误] 构建失败，请检查上方错误信息。
pause
exit /b 1
