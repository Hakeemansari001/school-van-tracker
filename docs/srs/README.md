# SRS Generator — School Van Tracker System

This folder contains the source of the **Software Requirements Specification** deliverable:

- `../SRS-School-Van-Tracker.pdf` — canonical, paginated **72-page** A4 document (IEEE 830 / ISO 29148 hybrid)
- `../SRS-School-Van-Tracker.docx` — editable Word edition (update the TOC field with Ctrl+A → F9 after opening)

## Structure

| File | Purpose |
|---|---|
| `dsl.py` | Tiny content DSL (headings, paragraphs, tables, figures, code, notes) |
| `content_01.py` | Front matter, Ch.1 Introduction, Ch.2 Overall Description |
| `content_03a.py` / `content_03b.py` | Ch.3 Functional Requirements (140 FRs, 18 modules) |
| `content_04.py` | Ch.4 Use-case model (21 fully dressed use cases) |
| `content_05.py` | Ch.5 External interfaces (32 screens, protocols) |
| `content_06.py` | Ch.6 Data requirements (8-collection data dictionary) |
| `content_07.py` | Ch.7 Non-functional requirements (60+ NFRs) |
| `content_08.py` | Ch.8 Deployment & operations |
| `content_09.py` | Ch.9 Verification (traceability, 35 test cases, UAT) |
| `content_appx.py` | Appendices A–G (permissions, API catalogue, sockets, seed data, errors, roadmap, payloads) |
| `figures.py` | Generates the 9 diagrams (matplotlib) into `figures/` |
| `render_pdf.py` | ReportLab renderer (TOC, headers, "Page X of Y" footers) |
| `render_docx.py` | python-docx renderer (Word styles, TOC field, repeating table headers) |
| `build.py` | Assembles content and builds both deliverables |

## Rebuild

```bash
python3 -m venv .venv
.venv/bin/pip install -r docs/srs/requirements.txt
.venv/bin/python docs/srs/build.py --figures   # regenerate diagrams + PDF + DOCX
```

The build runs two PDF passes so footers show the correct total page count. Content is derived
from the actual implementation (models, controllers, routes, sockets, pages) — when behaviour
changes, update the corresponding content module and rebuild.
