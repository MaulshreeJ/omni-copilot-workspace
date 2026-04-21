Set-Location -Path "C:\Users\jatra\Downloads\Omni-Copilot-master\Omni-Copilot-master\backend"
if (-Not (Test-Path ".venv")) { python -m venv .venv }
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8001
