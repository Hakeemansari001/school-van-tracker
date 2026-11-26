"""Render the SRS content blocks to a paginated A4 PDF with TOC, headers and footers."""
import os
import re
from xml.sax.saxutils import escape

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm, inch
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer,
                                Table, TableStyle, Image, PageBreak, NextPageTemplate, KeepTogether,
                                XPreformatted)
from reportlab.platypus.tableofcontents import TableOfContents

HERE = os.path.dirname(__file__)
NAVY = colors.HexColor("#1e3a5f")
BLUE = colors.HexColor("#026ac8")
INK = colors.HexColor("#0f172a")
SLATE = colors.HexColor("#475569")
LINE = colors.HexColor("#cbd5e1")
BAND = colors.HexColor("#f2f6fb")
NOTE_BG = colors.HexColor("#e8f1fb")

PAGE_W, PAGE_H = A4
MARGIN_L = 2.0 * cm
MARGIN_R = 2.0 * cm
MARGIN_T = 2.1 * cm
MARGIN_B = 2.0 * cm
AVAIL_W = PAGE_W - MARGIN_L - MARGIN_R

TOTAL_PAGES = {"n": None}


def inline(text):
    """Convert **bold** and `mono` markup to reportlab mini-HTML."""
    t = escape(str(text))
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"`(.+?)`", r'<font face="Courier" size="8.6">\1</font>', t)
    t = t.replace("\n", "<br/>")
    return t


STYLES = {
    "body": ParagraphStyle("body", fontName="Helvetica", fontSize=10.2, leading=14.2,
                           textColor=INK, spaceAfter=5.5, alignment=TA_LEFT),
    "h1": ParagraphStyle("h1", fontName="Helvetica-Bold", fontSize=17, leading=21,
                         textColor=NAVY, spaceBefore=2, spaceAfter=12, keepWithNext=True),
    "h2": ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=12.6, leading=16,
                         textColor=NAVY, spaceBefore=13, spaceAfter=6, keepWithNext=True),
    "h3": ParagraphStyle("h3", fontName="Helvetica-Bold", fontSize=10.8, leading=14,
                         textColor=colors.HexColor("#134e8a"), spaceBefore=10, spaceAfter=4, keepWithNext=True),
    "bullet": ParagraphStyle("bullet", fontName="Helvetica", fontSize=10.2, leading=14.0,
                             textColor=INK, spaceAfter=3.2, leftIndent=14, bulletIndent=2),
    "caption": ParagraphStyle("caption", fontName="Helvetica-Oblique", fontSize=8.8, leading=11.5,
                              textColor=SLATE, alignment=TA_CENTER, spaceBefore=4, spaceAfter=10),
    "tcap": ParagraphStyle("tcap", fontName="Helvetica-Bold", fontSize=8.8, leading=11.5,
                           textColor=SLATE, spaceBefore=6, spaceAfter=4),
    "note": ParagraphStyle("note", fontName="Helvetica", fontSize=9.6, leading=13.6,
                           textColor=NAVY),
    "cell": None,  # built per table
    "toc1": ParagraphStyle("toc1", fontName="Helvetica-Bold", fontSize=10.4, leading=16,
                           textColor=NAVY, leftIndent=0, firstLineIndent=0, spaceBefore=5),
    "toc2": ParagraphStyle("toc2", fontName="Helvetica", fontSize=9.4, leading=13.4,
                           textColor=INK, leftIndent=16),
}


class SRSDoc(BaseDocTemplate):
    def __init__(self, path, **kw):
        super().__init__(path, pagesize=A4, leftMargin=MARGIN_L, rightMargin=MARGIN_R,
                         topMargin=MARGIN_T, bottomMargin=MARGIN_B,
                         title="School Van Tracker System — Software Requirements Specification",
                         author="FYP Development Team", subject="SRS v1.0 (IEEE 830 / ISO 29148)", **kw)
        frame = Frame(MARGIN_L, MARGIN_B, AVAIL_W, PAGE_H - MARGIN_T - MARGIN_B, id="main")
        self.addPageTemplates([
            PageTemplate(id="cover", frames=[frame], onPage=self.cover_page),
            PageTemplate(id="body", frames=[frame], onPage=self.body_page),
        ])
        self._toc_entries = []

    def cover_page(self, canv, doc):
        canv.saveState()
        canv.setFillColor(NAVY)
        canv.rect(0, PAGE_H - 0.55 * cm, PAGE_W, 0.55 * cm, stroke=0, fill=1)
        canv.rect(0, 0, PAGE_W, 0.55 * cm, stroke=0, fill=1)
        canv.restoreState()

    def body_page(self, canv, doc):
        canv.saveState()
        canv.setFont("Helvetica", 7.8)
        canv.setFillColor(SLATE)
        canv.drawString(MARGIN_L, PAGE_H - 1.35 * cm,
                        "School Van Tracker System — Software Requirements Specification")
        canv.drawRightString(PAGE_W - MARGIN_R, PAGE_H - 1.35 * cm, "SVTS-SRS-001 · v1.0")
        canv.setStrokeColor(LINE)
        canv.setLineWidth(0.6)
        canv.line(MARGIN_L, PAGE_H - 1.55 * cm, PAGE_W - MARGIN_R, PAGE_H - 1.55 * cm)
        canv.line(MARGIN_L, MARGIN_B - 0.45 * cm, PAGE_W - MARGIN_R, MARGIN_B - 0.45 * cm)
        canv.setFont("Helvetica", 8.2)
        canv.drawString(MARGIN_L, MARGIN_B - 0.85 * cm, "Baseline · 26 November 2026 · PKT (UTC+05:00)")
        label = f"Page {doc.page}"
        if TOTAL_PAGES["n"]:
            label += f" of {TOTAL_PAGES['n']}"
        canv.drawRightString(PAGE_W - MARGIN_R, MARGIN_B - 0.85 * cm, label)
        canv.restoreState()

    def afterFlowable(self, flowable):
        if isinstance(flowable, Paragraph):
            style = flowable.style.name
            if style == "h1":
                text = flowable.getPlainText()
                key = f"h1-{self.seq.nextf('toc')}"
                self.canv.bookmarkPage(key)
                self.canv.addOutlineEntry(text, key, level=0)
                self.notify("TOCEntry", (0, text, self.page, key))
            elif style == "h2":
                text = flowable.getPlainText()
                key = f"h2-{self.seq.nextf('toc')}"
                self.canv.bookmarkPage(key)
                self.canv.addOutlineEntry(text, key, level=1)
                self.notify("TOCEntry", (1, text, self.page, key))


def cell_style(font, bold=False, color=INK):
    return ParagraphStyle(f"cell{font}{bold}", fontName="Helvetica-Bold" if bold else "Helvetica",
                          fontSize=font, leading=font + 2.8, textColor=color)


def make_table(block):
    font = block.get("font", 8.6)
    headers = block["headers"]
    rows = block["rows"]
    widths = block.get("widths")
    if widths:
        col_w = [w * AVAIL_W for w in widths]
    else:
        col_w = [AVAIL_W / len(headers)] * len(headers)
    hs = cell_style(font, bold=True, color=colors.white)
    cs = cell_style(font)
    data = [[Paragraph(inline(h), hs) for h in headers]]
    for r in rows:
        data.append([Paragraph(inline(c), cs) for c in r])
    t = Table(data, colWidths=col_w, repeatRows=1, hAlign="LEFT")
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("GRID", (0, 0), (-1, -1), 0.4, LINE),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 3.2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3.2),
    ]
    for i in range(1, len(data)):
        if i % 2 == 0:
            style.append(("BACKGROUND", (0, i), (-1, i), BAND))
    t.setStyle(TableStyle(style))
    return t


def cover_flowables():
    fl = []
    fl.append(Spacer(1, 2.2 * cm))
    fl.append(Paragraph("SOFTWARE REQUIREMENTS SPECIFICATION",
                        ParagraphStyle("ct0", fontName="Helvetica-Bold", fontSize=13, leading=17,
                                       textColor=BLUE, alignment=TA_CENTER, spaceAfter=18)))
    fl.append(Paragraph("School Van Tracker System",
                        ParagraphStyle("ct1", fontName="Helvetica-Bold", fontSize=27, leading=32,
                                       textColor=NAVY, alignment=TA_CENTER, spaceAfter=8)))
    fl.append(Paragraph("Real-Time School Transport Management &amp; Child Safety Platform",
                        ParagraphStyle("ct2", fontName="Helvetica", fontSize=13, leading=18,
                                       textColor=SLATE, alignment=TA_CENTER, spaceAfter=4)))
    fl.append(Paragraph("MERN Stack · OpenStreetMap · Socket.IO · JWT/RBAC",
                        ParagraphStyle("ct3", fontName="Helvetica", fontSize=10.5, leading=15,
                                       textColor=SLATE, alignment=TA_CENTER, spaceAfter=30)))
    fl.append(Spacer(1, 0.6 * cm))
    meta = [
        ["Document ID", "SVTS-SRS-001"],
        ["Version", "1.0 — Approved Baseline"],
        ["Date", "26 November 2026"],
        ["Standard", "IEEE Std 830-1998 / ISO-IEC-IEEE 29148:2018 (hybrid)"],
        ["Customer", "Jeejal Aman Public Higher Secondary School,\nBhittai Abad Ghotki, Sindh, Pakistan"],
        ["Flagship Route", "Ghotki Campus → Adilpur (6 stops · 14.2 km · ~35 min)"],
        ["Prepared by", "Final Year Project (FYP) Development Team"],
        ["Supervisor", "_______________________________"],
        ["Repository", "Hakeemansari001/school-van-tracker"],
    ]
    ms = cell_style(9.6)
    msb = cell_style(9.6, bold=True, color=NAVY)
    t = Table([[Paragraph(inline(a), msb), Paragraph(inline(b), ms)] for a, b in meta],
              colWidths=[4.2 * cm, AVAIL_W - 4.2 * cm], hAlign="CENTER")
    t.setStyle(TableStyle([
        ("GRID", (0, 0), (-1, -1), 0.4, LINE),
        ("BACKGROUND", (0, 0), (0, -1), BAND),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    fl.append(t)
    fl.append(Spacer(1, 1.1 * cm))
    fl.append(Paragraph("This document is the controlled requirements baseline for Release 1.0. "
                        "It specifies 140 functional requirements, quality attributes, interfaces, "
                        "data contracts and the verification programme for the School Van Tracker System.",
                        ParagraphStyle("ct4", fontName="Helvetica-Oblique", fontSize=9.6, leading=14,
                                       textColor=SLATE, alignment=TA_CENTER)))
    fl.append(NextPageTemplate("body"))
    fl.append(PageBreak())
    return fl


def toc_flowables():
    toc_title = ParagraphStyle("toctitle", parent=STYLES["h1"])
    fl = [Paragraph("Table of Contents", toc_title), Spacer(1, 6)]
    toc = TableOfContents()
    toc.levelStyles = [STYLES["toc1"], STYLES["toc2"]]
    toc.dotsMinLevel = 0
    fl.append(toc)
    fl.append(PageBreak())
    return fl


def blocks_to_flowables(blocks):
    fl = []
    first_h1 = True
    for b in blocks:
        t = b["t"]
        if t == "h1":
            if not first_h1:
                fl.append(PageBreak())
            first_h1 = False
            fl.append(Paragraph(inline(b["text"]), STYLES["h1"]))
        elif t == "h2":
            fl.append(Paragraph(inline(b["text"]), STYLES["h2"]))
        elif t == "h3":
            fl.append(Paragraph(inline(b["text"]), STYLES["h3"]))
        elif t == "p":
            fl.append(Paragraph(inline(b["text"]), STYLES["body"]))
        elif t == "bullets":
            for it in b["items"]:
                fl.append(Paragraph(inline(it), STYLES["bullet"], bulletText="•"))
        elif t == "numbers":
            for i, it in enumerate(b["items"], 1):
                fl.append(Paragraph(inline(it), STYLES["bullet"], bulletText=f"{i}."))
        elif t == "table":
            if b.get("caption"):
                fl.append(Paragraph(inline(b["caption"]), STYLES["tcap"]))
            fl.append(make_table(b))
            fl.append(Spacer(1, 8))
        elif t == "figure":
            path = os.path.join(HERE, b["path"])
            img = Image(path)
            w = b.get("width", 6.3) * inch
            scale = w / img.imageWidth
            img.drawWidth = w
            img.drawHeight = img.imageHeight * scale
            img.hAlign = "CENTER"
            fl.append(Spacer(1, 4))
            fl.append(img)
            fl.append(Paragraph(inline(b["caption"]), STYLES["caption"]))
        elif t == "note":
            nt = Table([[Paragraph(inline(b["text"]), STYLES["note"])]], colWidths=[AVAIL_W])
            nt.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, -1), NOTE_BG),
                ("BOX", (0, 0), (-1, -1), 0.6, BLUE),
                ("LEFTPADDING", (0, 0), (-1, -1), 9),
                ("RIGHTPADDING", (0, 0), (-1, -1), 9),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
            ]))
            fl.append(Spacer(1, 4))
            fl.append(nt)
            fl.append(Spacer(1, 8))
        elif t == "code":
            if b.get("caption"):
                fl.append(Paragraph(inline(b["caption"]), STYLES["tcap"]))
            cs = ParagraphStyle("code", fontName="Courier", fontSize=8.0, leading=10.6,
                                textColor=INK)
            xf = XPreformatted(escape(b["text"]), cs)
            ct = Table([[xf]], colWidths=[AVAIL_W])
            ct.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f6f8fa")),
                ("BOX", (0, 0), (-1, -1), 0.5, LINE),
                ("LEFTPADDING", (0, 0), (-1, -1), 9),
                ("RIGHTPADDING", (0, 0), (-1, -1), 9),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
            ]))
            fl.append(ct)
            fl.append(Spacer(1, 8))
        elif t == "pagebreak":
            fl.append(PageBreak())
    return fl


def build(blocks, out_path):
    doc = SRSDoc(out_path)
    story = cover_flowables() + toc_flowables() + blocks_to_flowables(blocks)
    doc.multiBuild(story)
    return out_path
