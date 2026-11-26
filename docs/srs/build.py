"""Assemble all SRS content and build the PDF + DOCX deliverables.

Usage:  python docs/srs/build.py [--figures]
Outputs: docs/SRS-School-Van-Tracker.pdf  and  docs/SRS-School-Van-Tracker.docx
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import dsl
import content_01, content_03a, content_03b, content_04, content_05, content_06
import content_07, content_08, content_09, content_appx
import render_pdf, render_docx


def assemble():
    dsl.reset()
    content_01.front_matter()
    content_01.chapter1()
    content_01.chapter2()
    content_03a.chapter3a()
    content_03b.chapter3b()
    content_04.chapter4()
    content_05.chapter5()
    content_06.chapter6()
    content_07.chapter7()
    content_08.chapter8()
    content_09.chapter9()
    content_appx.appendices()
    return dsl.get_blocks()


def main():
    if "--figures" in sys.argv:
        import figures  # noqa: F401  (executes generation)
    blocks = assemble()
    docs_dir = os.path.dirname(HERE)
    pdf_path = os.path.join(docs_dir, "SRS-School-Van-Tracker.pdf")
    docx_path = os.path.join(docs_dir, "SRS-School-Van-Tracker.docx")

    # Pass 1: build to learn the page count (TOC resolves via multiBuild)
    render_pdf.build(blocks, pdf_path)
    from pypdf import PdfReader
    n = len(PdfReader(pdf_path).pages)
    # Pass 2: rebuild with "Page X of N" footers
    render_pdf.TOTAL_PAGES["n"] = n
    render_pdf.build(blocks, pdf_path)
    n2 = len(PdfReader(pdf_path).pages)
    print(f"PDF: {pdf_path} — {n2} pages")

    render_docx.build(blocks, docx_path)
    print(f"DOCX: {docx_path}")

    words = 0
    for b in blocks:
        if b["t"] in ("p", "note"):
            words += len(b["text"].split())
        elif b["t"] in ("bullets", "numbers"):
            words += sum(len(i.split()) for i in b["items"])
        elif b["t"] == "table":
            words += sum(len(str(c).split()) for r in b["rows"] for c in r)
    print(f"Content: {len(blocks)} blocks, ~{words} words + 9 figures")


if __name__ == "__main__":
    main()
