"""Tiny content DSL shared by the PDF and DOCX renderers.

Block types:
  h1 / h2 / h3      headings (h1 starts a new page)
  p                 paragraph (supports **bold** and `mono` inline markup)
  bullets/numbers   list blocks
  table             caption + headers + rows + optional relative widths
  figure            image path + caption + width in inches
  note              highlighted callout paragraph
  pagebreak         explicit page break
"""

BLOCKS = []


def reset():
    global BLOCKS
    BLOCKS = []


def h1(text):
    BLOCKS.append({"t": "h1", "text": text})


def h2(text):
    BLOCKS.append({"t": "h2", "text": text})


def h3(text):
    BLOCKS.append({"t": "h3", "text": text})


def p(text):
    BLOCKS.append({"t": "p", "text": text})


def bullets(items):
    BLOCKS.append({"t": "bullets", "items": list(items)})


def numbers(items):
    BLOCKS.append({"t": "numbers", "items": list(items)})


def table(caption, headers, rows, widths=None, font=8.6):
    BLOCKS.append({"t": "table", "caption": caption, "headers": headers,
                   "rows": rows, "widths": widths, "font": font})


def figure(path, caption, width=6.3):
    BLOCKS.append({"t": "figure", "path": path, "caption": caption, "width": width})


def note(text):
    BLOCKS.append({"t": "note", "text": text})


def code(caption, text):
    BLOCKS.append({"t": "code", "caption": caption, "text": text})


def pagebreak():
    BLOCKS.append({"t": "pagebreak"})


def get_blocks():
    return BLOCKS
