REM Activate backend virtual environment and run tests
cd /d %~dp0
call venv\Scripts\activate.bat
set PYTHONPATH=.
python -m pytest -q
pause
