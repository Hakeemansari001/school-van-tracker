"""Render the SRS content blocks to an editable A4 DOCX (Word) document."""
import os
import re

from docx import Document
from docx.shared import Pt, Cm, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

HERE = os.path.dirname(__file__)
NAVY = RGBColor(0x1E, 0x3A, 0x5F)
BLUE = RGBColor(0x02, 0x6A, 0xC8)
INK = RGBColor(0x0F, 0x17, 0x2A)
SLATE = RGBColor(0x47, 0x55, 0x69)

AVAIL_CM = 21.0 - 4.0  # A4 width minus margins


def shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:fill"), hexcolor)
    tcPr.append(shd)


def add_runs(paragraph, text, size=None, base_bold=False, color=None, mono_size_delta=0.5):
    """Parse **bold** and `mono` markup into runs."""
    tokens = re.split(r"(\*\*.+?\*\*|`.+?`)", str(text))
    for tok in tokens:
        if not tok:
            continue
        if tok.startswith("**") and tok.endswith("**"):
            run = paragraph.add_run(tok[2:-2])
            run.bold = True
        elif tok.startswith("`") and tok.endswith("`"):
            run = paragraph.add_run(tok[1:-1])
            run.font.name = "Consolas"
            if size:
                run.font.size = Pt(size - mono_size_delta)
        else:
            run = paragraph.add_run(tok)
            if base_bold:
                run.bold = True
        if size and not (tok.startswith("`") and tok.endswith("`")):
            run.font.size = Pt(size)
        if color is not None:
            run.font.color.rgb = color


def set_cell_text(cell, text, size, bold=False, color=None):
    cell.text = ""
    lines = str(text).split("\n")
    for i, line in enumerate(lines):
        para = cell.paragraphs[0] if i == 0 else cell.add_paragraph()
        para.paragraph_format.space_after = Pt(1)
        para.paragraph_format.space_before = Pt(1)
        para.paragraph_format.line_spacing = 1.05
        add_runs(para, line, size=size, base_bold=bold, color=color)


def setup_styles(doc):
    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(10.5)
    normal.font.color.rgb = INK
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.18

    for name, size, color, before, after in [
        ("Heading 1", 17, NAVY, 2, 10),
        ("Heading 2", 12.5, NAVY, 12, 5),
        ("Heading 3", 11, RGBColor(0x13, 0x4E, 0x8A), 9, 4),
    ]:
        st = doc.styles[name]
        st.font.name = "Calibri"
        st.font.size = Pt(size)
        st.font.bold = True
        st.font.color.rgb = color
        st.paragraph_format.space_before = Pt(before)
        st.paragraph_format.space_after = Pt(after)
        st.paragraph_format.keep_with_next = True


def new_numbering(doc):
    """Create a fresh decimal numbering definition so each list restarts at 1."""
    numbering = doc.part.numbering_part.element
    abstract_ids = [int(a.get(qn("w:abstractNumId"))) for a in numbering.findall(qn("w:abstractNum"))]
    num_ids = [int(n.get(qn("w:numId"))) for n in numbering.findall(qn("w:num"))]
    aid = max(abstract_ids, default=0) + 1
    nid = max(num_ids, default=0) + 1
    abstract = OxmlElement("w:abstractNum")
    abstract.set(qn("w:abstractNumId"), str(aid))
    lvl = OxmlElement("w:lvl")
    lvl.set(qn("w:ilvl"), "0")
    start = OxmlElement("w:start"); start.set(qn("w:val"), "1"); lvl.append(start)
    fmt = OxmlElement("w:numFmt"); fmt.set(qn("w:val"), "decimal"); lvl.append(fmt)
    txt = OxmlElement("w:lvlText"); txt.set(qn("w:val"), "%1."); lvl.append(txt)
    jc = OxmlElement("w:lvlJc"); jc.set(qn("w:val"), "left"); lvl.append(jc)
    ppr = OxmlElement("w:pPr")
    ind = OxmlElement("w:ind"); ind.set(qn("w:left"), "720"); ind.set(qn("w:hanging"), "360")
    ppr.append(ind); lvl.append(ppr)
    abstract.append(lvl)
    first_num = numbering.find(qn("w:num"))
    if first_num is not None:
        first_num.addprevious(abstract)
    else:
        numbering.append(abstract)
    num = OxmlElement("w:num")
    num.set(qn("w:numId"), str(nid))
    an = OxmlElement("w:abstractNumId"); an.set(qn("w:val"), str(aid)); num.append(an)
    numbering.append(num)
    return nid


def apply_numbering(paragraph, nid):
    pPr = paragraph._p.get_or_add_pPr()
    numPr = OxmlElement("w:numPr")
    ilvl = OxmlElement("w:ilvl"); ilvl.set(qn("w:val"), "0")
    numId = OxmlElement("w:numId"); numId.set(qn("w:val"), str(nid))
    numPr.append(ilvl); numPr.append(numId)
    pPr.append(numPr)


def add_field(paragraph, instr):
    r = paragraph.add_run()
    fld1 = OxmlElement("w:fldChar"); fld1.set(qn("w:fldCharType"), "begin")
    instr_el = OxmlElement("w:instrText"); instr_el.set(qn("xml:space"), "preserve"); instr_el.text = instr
    fld2 = OxmlElement("w:fldChar"); fld2.set(qn("w:fldCharType"), "end")
    r._r.append(fld1); r._r.append(instr_el); r._r.append(fld2)


def header_footer(doc):
    sec = doc.sections[0]
    sec.page_width = Cm(21.0)
    sec.page_height = Cm(29.7)
    sec.left_margin = Cm(2.0)
    sec.right_margin = Cm(2.0)
    sec.top_margin = Cm(2.1)
    sec.bottom_margin = Cm(2.0)
    sec.different_first_page_header_footer = True

    hp = sec.header.paragraphs[0]
    hp.text = ""
    run = hp.add_run("School Van Tracker System — Software Requirements Specification")
    run.font.size = Pt(8)
    run.font.color.rgb = SLATE
    hp.alignment = WD_ALIGN_PARAGRAPH.LEFT
    hp.add_run("\t\tSVTS-SRS-001 · v1.0").font.size = Pt(8)

    fp = sec.footer.paragraphs[0]
    fp.text = ""
    fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r = fp.add_run("Page ")
    r.font.size = Pt(8.5)
    add_field(fp, " PAGE ")
    r2 = fp.add_run(" of ")
    r2.font.size = Pt(8.5)
    add_field(fp, " NUMPAGES ")


def cover(doc):
    for _ in range(4):
        doc.add_paragraph()
    p0 = doc.add_paragraph()
    p0.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_runs(p0, "SOFTWARE REQUIREMENTS SPECIFICATION", size=13, base_bold=True, color=BLUE)
    p1 = doc.add_paragraph()
    p1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_runs(p1, "School Van Tracker System", size=27, base_bold=True, color=NAVY)
    p2 = doc.add_paragraph()
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_runs(p2, "Real-Time School Transport Management & Child Safety Platform", size=13, color=SLATE)
    p3 = doc.add_paragraph()
    p3.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_runs(p3, "MERN Stack · OpenStreetMap · Socket.IO · JWT/RBAC", size=10.5, color=SLATE)
    doc.add_paragraph()

    meta = [
        ("Document ID", "SVTS-SRS-001"),
        ("Version", "1.0 — Approved Baseline"),
        ("Date", "26 November 2026"),
        ("Standard", "IEEE Std 830-1998 / ISO-IEC-IEEE 29148:2018 (hybrid)"),
        ("Customer", "Jeejal Aman Public Higher Secondary School, Bhittai Abad Ghotki, Sindh, Pakistan"),
        ("Flagship Route", "Ghotki Campus → Adilpur (6 stops · 14.2 km · ~35 min)"),
        ("Prepared by", "Final Year Project (FYP) Development Team"),
        ("Supervisor", "_______________________________"),
        ("Repository", "Hakeemansari001/school-van-tracker"),
    ]
    t = doc.add_table(rows=len(meta), cols=2)
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, (a, b) in enumerate(meta):
        t.cell(i, 0).width = Cm(4.2)
        t.cell(i, 1).width = Cm(AVAIL_CM - 4.2)
        set_cell_text(t.cell(i, 0), a, 9.5, bold=True, color=NAVY)
        shade(t.cell(i, 0), "F2F6FB")
        set_cell_text(t.cell(i, 1), b, 9.5)
    doc.add_paragraph()
    p4 = doc.add_paragraph()
    p4.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_runs(p4, "This document is the controlled requirements baseline for Release 1.0. It specifies "
                 "140 functional requirements, quality attributes, interfaces, data contracts and the "
                 "verification programme for the School Van Tracker System.", size=9.5, color=SLATE)
    doc.add_page_break()


def toc(doc):
    h = doc.add_paragraph("Table of Contents", style="Heading 1")
    h.paragraph_format.page_break_before = False
    p = doc.add_paragraph()
    add_field(p, ' TOC \\o "1-2" \\h \\z \\u ')
    note = doc.add_paragraph()
    add_runs(note, "In Microsoft Word: right-click the table of contents and choose **Update Field → "
                   "Update entire table** (or press Ctrl+A then F9) to populate entries and page numbers.",
             size=9, color=SLATE)
    # ask Word to update fields on open
    settings = doc.settings.element
    upd = OxmlElement("w:updateFields")
    upd.set(qn("w:val"), "true")
    settings.append(upd)
    doc.add_page_break()


def add_table(doc, block):
    if block.get("caption"):
        cp = doc.add_paragraph()
        cp.paragraph_format.space_before = Pt(6)
        cp.paragraph_format.space_after = Pt(4)
        cp.paragraph_format.keep_with_next = True
        add_runs(cp, block["caption"], size=9, base_bold=True, color=SLATE)
    headers = block["headers"]
    rows = block["rows"]
    font = block.get("font", 8.6)
    widths = block.get("widths") or [1 / len(headers)] * len(headers)
    t = doc.add_table(rows=1 + len(rows), cols=len(headers))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.LEFT
    t.autofit = False
    for j, h in enumerate(headers):
        c = t.cell(0, j)
        c.width = Cm(widths[j] * AVAIL_CM)
        set_cell_text(c, h, font, bold=True, color=RGBColor(0xFF, 0xFF, 0xFF))
        shade(c, "1E3A5F")
    # repeat header row on new pages
    trPr = t.rows[0]._tr.get_or_add_trPr()
    th = OxmlElement("w:tblHeader"); th.set(qn("w:val"), "true"); trPr.append(th)
    for i, r in enumerate(rows, 1):
        for j, val in enumerate(r):
            c = t.cell(i, j)
            c.width = Cm(widths[j] * AVAIL_CM)
            set_cell_text(c, val, font)
            if i % 2 == 0:
                shade(c, "F2F6FB")
    doc.add_paragraph().paragraph_format.space_after = Pt(2)


def build(blocks, out_path):
    doc = Document()
    setup_styles(doc)
    header_footer(doc)
    cover(doc)
    toc(doc)
    first_h1 = True
    for b in blocks:
        t = b["t"]
        if t == "h1":
            h = doc.add_paragraph(style="Heading 1")
            add_runs(h, b["text"], size=17, base_bold=True, color=NAVY)
            h.paragraph_format.page_break_before = not first_h1
            first_h1 = False
        elif t == "h2":
            h = doc.add_paragraph(style="Heading 2")
            add_runs(h, b["text"], size=12.5, base_bold=True, color=NAVY)
        elif t == "h3":
            h = doc.add_paragraph(style="Heading 3")
            add_runs(h, b["text"], size=11, base_bold=True, color=RGBColor(0x13, 0x4E, 0x8A))
        elif t == "p":
            para = doc.add_paragraph()
            add_runs(para, b["text"], size=10.5)
        elif t == "bullets":
            for it in b["items"]:
                para = doc.add_paragraph(style="List Bullet")
                para.paragraph_format.space_after = Pt(3)
                add_runs(para, it, size=10.5)
        elif t == "numbers":
            nid = new_numbering(doc)
            for it in b["items"]:
                para = doc.add_paragraph(style="List Number")
                para.paragraph_format.space_after = Pt(3)
                apply_numbering(para, nid)
                add_runs(para, it, size=10.5)
        elif t == "table":
            add_table(doc, b)
        elif t == "figure":
            para = doc.add_paragraph()
            para.alignment = WD_ALIGN_PARAGRAPH.CENTER
            run = para.add_run()
            run.add_picture(os.path.join(HERE, b["path"]), width=Inches(b.get("width", 6.3)))
            cap = doc.add_paragraph()
            cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
            add_runs(cap, b["caption"], size=9, color=SLATE)
            cap.runs[0].italic = True if cap.runs else None
        elif t == "note":
            nt = doc.add_table(rows=1, cols=1)
            nt.style = "Table Grid"
            c = nt.cell(0, 0)
            set_cell_text(c, b["text"], 9.5, color=NAVY)
            shade(c, "E8F1FB")
            doc.add_paragraph().paragraph_format.space_after = Pt(2)
        elif t == "code":
            if b.get("caption"):
                cp = doc.add_paragraph()
                cp.paragraph_format.space_before = Pt(6)
                cp.paragraph_format.space_after = Pt(4)
                cp.paragraph_format.keep_with_next = True
                add_runs(cp, b["caption"], size=9, base_bold=True, color=SLATE)
            ct = doc.add_table(rows=1, cols=1)
            ct.style = "Table Grid"
            cell = ct.cell(0, 0)
            shade(cell, "F6F8FA")
            cell.text = ""
            for i, line in enumerate(b["text"].split("\n")):
                para = cell.paragraphs[0] if i == 0 else cell.add_paragraph()
                para.paragraph_format.space_after = Pt(0)
                para.paragraph_format.space_before = Pt(0)
                para.paragraph_format.line_spacing = 1.05
                run = para.add_run(line)
                run.font.name = "Consolas"
                run.font.size = Pt(8.2)
            doc.add_paragraph().paragraph_format.space_after = Pt(2)
        elif t == "pagebreak":
            doc.add_page_break()
    doc.save(out_path)
    return out_path
