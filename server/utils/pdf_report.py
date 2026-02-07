from datetime import datetime
from io import BytesIO
from typing import Dict, Any, List

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas


def _fmt_time_seconds(sec) -> str:
    try:
        s = int(sec)
        if s < 0:
            return "-"
        # bez zagrada i duplih prikaza, samo čisto
        if s >= 60:
            m = s // 60
            r = s % 60
            return f"{m}:{str(r).zfill(2)}"
        return f"{s}s"
    except Exception:
        return "-"


def build_quiz_report_pdf(quiz_title: str, items: List[Dict[str, Any]]) -> bytes:
    """
    items expected like server returns:
      {"rank":1,"points":5,"timeSpent":32,"user":{"displayName":"..","email":".."}}
    """
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    width, height = A4

    # header
    c.setTitle(f"Izvještaj - {quiz_title}")
    c.setFont("Helvetica-Bold", 16)
    c.drawString(20 * mm, height - 25 * mm, "PDF izvještaj o rezultatima kviza")

    c.setFont("Helvetica", 11)
    c.drawString(20 * mm, height - 33 * mm, f"Kviz: {quiz_title or 'Kviz'}")
    c.drawString(20 * mm, height - 40 * mm, f"Datum: {datetime.now().strftime('%d.%m.%Y %H:%M')}")

    # table headers
    y = height - 55 * mm
    x0 = 20 * mm

    col_rank = x0
    col_name = x0 + 12 * mm
    col_email = x0 + 80 * mm
    col_time = x0 + 140 * mm
    col_pts = x0 + 165 * mm

    c.setFont("Helvetica-Bold", 10)
    c.drawString(col_rank, y, "#")
    c.drawString(col_name, y, "Korisnik")
    c.drawString(col_email, y, "Email")
    c.drawString(col_time, y, "Vrijeme")
    c.drawString(col_pts, y, "Bodovi")

    c.setLineWidth(0.5)
    c.line(x0, y - 2 * mm, width - 20 * mm, y - 2 * mm)

    # rows
    c.setFont("Helvetica", 10)
    y -= 10 * mm
    row_h = 8 * mm

    if not items:
        c.drawString(x0, y, "Nema završenih pokušaja za ovaj kviz.")
    else:
        for it in items:
            if y < 25 * mm:
                c.showPage()
                y = height - 25 * mm
                c.setFont("Helvetica-Bold", 10)
                c.drawString(col_rank, y, "#")
                c.drawString(col_name, y, "Korisnik")
                c.drawString(col_email, y, "Email")
                c.drawString(col_time, y, "Vrijeme")
                c.drawString(col_pts, y, "Bodovi")
                c.setFont("Helvetica", 10)
                y -= 10 * mm

            rank = it.get("rank", "")
            points = it.get("points", 0)
            time_spent = _fmt_time_seconds(it.get("timeSpent"))
            user = it.get("user", {}) or {}
            display = user.get("displayName") or "-"
            email = user.get("email") or "-"

            c.drawString(col_rank, y, str(rank))
            c.drawString(col_name, y, str(display)[:35])
            c.drawString(col_email, y, str(email)[:40])
            c.drawString(col_time, y, str(time_spent))
            c.drawString(col_pts, y, str(points))

            y -= row_h

    c.showPage()
    c.save()
    return buf.getvalue()
