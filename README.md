# SheetMind — AI Spreadsheet Transformation Platform

A full-stack web application that lets users upload spreadsheets and transform them using plain English. Powered by **Google Gemini 2.5 Flash** for intent parsing and **Pandas** for safe, auditable execution.

---

## Architecture

```
Frontend (Next.js 15)  ←→  Backend (FastAPI)  ←→  Gemini API
                               ↓
                         Pandas Executor
                         (no generated code)
```

**Key design principle:** Gemini only interprets intent and returns a structured JSON plan. It **never generates executable code**. All transformations are performed by a fixed set of named Pandas operations in `executor.py`.

---

## Stack

| Layer     | Tech                              |
|-----------|-----------------------------------|
| Frontend  | Next.js 15, React 19, TypeScript  |
| Styling   | Tailwind CSS v4                   |
| Backend   | FastAPI, Python 3.12+             |
| Data      | Pandas 2.2, OpenPyXL              |
| AI        | Google Gemini 2.5 Flash           |

---

## Quick Start

### 1. Get a Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Create an API key
3. Copy it for the next step

### 2. Start the Backend

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set your Gemini API key
export GEMINI_API_KEY=your_key_here   # Windows: set GEMINI_API_KEY=your_key_here

# Start the server
uvicorn main:app --reload --port 8000
```

API will be live at `http://localhost:8000`  
Docs at `http://localhost:8000/docs`

### 3. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

App will be live at `http://localhost:3000`

---

## Supported Transformations

The AI can plan any combination of these safe operations:

| Operation            | What it does                                  |
|----------------------|-----------------------------------------------|
| `filter_rows`        | Keep/remove rows by condition                 |
| `drop_columns`       | Remove one or more columns                    |
| `rename_columns`     | Rename columns with a mapping                 |
| `sort`               | Sort by one or more columns                   |
| `fill_missing`       | Fill nulls with value, mean, median, etc.     |
| `add_column`         | Add row numbers, constants, formulas, concat  |
| `change_dtype`       | Convert column type (int/float/str/datetime)  |
| `drop_duplicates`    | Remove duplicate rows                         |
| `normalize`          | Min-max or z-score normalize a column         |
| `trim_whitespace`    | Strip leading/trailing spaces                 |
| `to_uppercase`       | Convert text columns to uppercase             |
| `to_lowercase`       | Convert text columns to lowercase             |
| `replace_values`     | Find-and-replace within a column              |
| `drop_rows_with_nulls` | Drop rows missing values in given columns  |
| `reorder_columns`    | Reorder columns                               |
| `round_numbers`      | Round a numeric column to N decimals          |

---

## API Endpoints

| Method | Endpoint              | Description                    |
|--------|-----------------------|--------------------------------|
| POST   | `/upload`             | Upload CSV/XLSX/XLS file       |
| POST   | `/chat`               | Parse user intent via Gemini   |
| POST   | `/execute`            | Run approved execution plan    |
| GET    | `/download/{file_id}` | Download transformed file      |
| GET    | `/health`             | Health check                   |

---

## Project Structure

```
spreadsheet-chat/
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx          ← Main app shell + stage routing
│   │   └── globals.css       ← Design tokens + animations
│   ├── components/
│   │   ├── Header.tsx        ← Progress stepper
│   │   ├── UploadZone.tsx    ← Drag-and-drop upload
│   │   ├── PreviewPanel.tsx  ← File stats + data table
│   │   ├── ChatPanel.tsx     ← Chat UI + plan display
│   │   ├── PlanCard.tsx      ← Execution plan approval UI
│   │   ├── DataTable.tsx     ← Paginated table component
│   │   └── ResultPanel.tsx   ← Download + diff view
│   └── lib/
│       ├── api.ts            ← Axios API client
│       ├── types.ts          ← Shared TypeScript types
│       └── utils.ts          ← cn() helper
│
└── backend/
    ├── main.py               ← FastAPI app + endpoints
    ├── models.py             ← Pydantic schemas
    ├── executor.py           ← Safe Pandas operations (no eval/exec)
    ├── gemini_parser.py      ← Gemini intent → structured plan
    ├── storage.py            ← In-memory file store
    └── requirements.txt
```

---

## Security & Trust Model

- **No code generation.** Gemini returns JSON describing *what* to do; Pandas does *how* to do it using only pre-approved named operations.
- **User approval gate.** Every plan is shown to the user before execution. Nothing runs without explicit approval.
- **Preview before download.** Transformed results are previewed in the UI before the file is downloaded.
- **File isolation.** Files are stored in memory per session and not persisted to disk.

---

## Extending

**Add a new operation:**
1. Add the operation name and parameters to `executor.py`'s `execute_step()` function
2. Add the operation to the `SUPPORTED_OPERATIONS` set
3. Add the operation description to the `SYSTEM_PROMPT` in `gemini_parser.py`

**Production hardening:**
- Replace `storage.py` with Redis + S3/GCS for file persistence
- Add authentication (NextAuth on frontend, JWT middleware on FastAPI)
- Add rate limiting on the `/chat` endpoint
- Upgrade to `gemini-2.5-pro` for complex multi-step transformations
