# OmniDB Engine

OmniDB Engine is a desktop database IDE for PostgreSQL and MongoDB. It combines
a React-based query workspace with a FastAPI backend, native file operations,
schema exploration, query results, and interactive entity-relationship diagrams.

**Version:** 1.0.0  
**Publisher:** adhi-debug

## Features

- PostgreSQL and MongoDB connection management
- Cursor-based SQL execution: run the selected text or statement under the cursor
- SQL support for DDL, DML, joins, aggregates, views, indexes, constraints,
  PostgreSQL functions, triggers, and dollar-quoted function bodies
- MongoDB find, aggregate, count, insert, update, and delete operations
- Results, JSON, logs, errors, and execution metrics
- PostgreSQL schema browser and foreign-key relationship discovery
- Interactive ER diagrams with table dragging, canvas panning, zooming, and a
  resizable workspace
- SQL and MongoDB editor tabs with syntax highlighting and suggestions
- Native desktop New, Open, Save, and `Ctrl+S` file handling
- Resizable editor, results, and ER panels
- Compact layout for narrow desktop windows
- Local workspace and connection storage

## Architecture

| Layer | Technology |
| --- | --- |
| Desktop shell | Electron |
| Frontend | React, TypeScript, Vite, TanStack, Monaco Editor |
| Backend | FastAPI, Python |
| PostgreSQL | asyncpg |
| MongoDB | Motor / PyMongo |
| Local storage | SQLite / SQLAlchemy |
| Backend packaging | PyInstaller |
| Desktop packaging | electron-builder |
| Windows installer | Inno Setup |

The desktop application starts the packaged FastAPI backend automatically. The
frontend communicates with it locally at `127.0.0.1:8000`.

## Requirements

For development:

- Windows 10 or later
- Node.js and npm
- Python 3.11 or later
- PostgreSQL and/or MongoDB for live database connections

For installer creation:

- Inno Setup 6
- Windows Developer Mode when Electron Builder needs symbolic-link access

## Development Setup

Clone the repository:

```powershell
git clone https://github.com/adhi-debug/OmniDB-Engine.git
cd OmniDB-Engine
```

Install frontend dependencies:

```powershell
npm install
```

Create and activate the backend virtual environment:

```powershell
py -3.11 -m venv backend\venv
backend\venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
```

Run the FastAPI backend:

```powershell
cd backend
.\venv\Scripts\python.exe run.py
```

In another PowerShell window, run the frontend:

```powershell
npm run dev
```

Run the Electron development shell:

```powershell
npm run app
```

## Testing

Run the backend test suite using the backend virtual environment:

```powershell
cd backend
.\venv\Scripts\python.exe -m pytest -q
```

Build the web frontend:

```powershell
npm run build
```

The integration workflow has been tested with PostgreSQL tables, primary and
foreign keys, unique and check constraints, indexes, joins, aggregates, views,
trigger functions, cascading deletes, and cursor-based statement execution.

## Desktop Build

Build each stage separately to limit system resource usage:

```powershell
npm run build:desktop
npm run build:backend
npx electron-builder --dir
```

The unpacked application is generated at:

```text
release\win-unpacked\OmniDB Engine.exe
```

Create a portable executable:

```powershell
npm run pack:portable
```

## Windows Installer

After verifying the unpacked application, compile the Inno Setup script:

```powershell
& "C:\Program Files (x86)\Inno Setup 6\ISCC.exe" `
  ".\installer\OmniDB-Engine.iss"
```

The installer includes:

- License agreement
- User-selectable installation directory
- Start Menu shortcuts
- Optional desktop shortcut
- Uninstall support

The generated setup executable is placed in:

```text
release\installer\OmniDB-Engine-Setup-1.0.0-x64.exe
```

## Application Data

Packaged desktop data is stored in the current user's application-data
directory. Build artifacts, virtual environments, logs, local databases, and
environment files are excluded from Git.

Never commit database passwords or production connection strings. Use local
environment files and connection settings appropriate for your environment.

## Project Structure

```text
backend/          FastAPI application, tests, and PyInstaller definition
electron/         Electron main process and native preload bridge
installer/        Inno Setup installer definition
resources/        Application PNG and ICO assets
src/              React application and database workspace
desktop.html      Desktop Vite entry document
vite.desktop.config.ts
```

## License

See [LICENSE.txt](LICENSE.txt) for the end-user license terms.

## Author

Developed and published by **adhi-debug**.

