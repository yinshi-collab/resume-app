"""
Resume Word Document Generator
Generates a formatted .docx from a structured resume JSON.
Usage: python generate_resume.py --output output.docx --data resume_data.json
"""
import json
import argparse
import os

try:
    from docx import Document
    from docx.shared import Pt, Cm, RGBColor
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.oxml.ns import qn
except ImportError:
    import subprocess
    subprocess.check_call(["pip", "install", "python-docx"])
    from docx import Document
    from docx.shared import Pt, Cm, RGBColor
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.oxml.ns import qn


def create_resume(data, output_path="resume_tailored.docx"):
    """Create a formatted resume .docx file."""
    doc = Document()

    for section in doc.sections:
        section.top_margin = Cm(2.0)
        section.bottom_margin = Cm(2.0)
        section.left_margin = Cm(2.5)
        section.right_margin = Cm(2.5)

    style = doc.styles['Normal']
    font = style.font
    font.name = 'Calibri'
    font.size = Pt(11)
    style.paragraph_format.space_after = Pt(4)
    style.paragraph_format.line_spacing = 1.15
    rPr = style.element.get_or_add_rPr()
    rFonts = rPr.makeelement(qn('w:rFonts'), {})
    rFonts.set(qn('w:eastAsia'), 'Microsoft YaHei')
    rPr.insert(0, rFonts)

    name = data.get("name", "")
    contact = data.get("contact", "")
    sections = data.get("sections", [])

    # Header
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(name)
    run.bold = True
    run.font.size = Pt(22)
    run.font.name = 'Calibri'
    p.paragraph_format.space_after = Pt(2)

    if contact:
        sub = doc.add_paragraph()
        sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = sub.add_run(contact)
        run.font.size = Pt(10)
        run.font.color.rgb = RGBColor(100, 100, 100)
        run.font.name = 'Calibri'
        sub.paragraph_format.space_after = Pt(8)

    for sec in sections:
        title = sec.get("title", "")
        entries = sec.get("entries", [])

        # Section title
        p = doc.add_paragraph()
        run = p.add_run(title.upper())
        run.bold = True
        run.font.size = Pt(13)
        run.font.name = 'Calibri'
        p.paragraph_format.space_before = Pt(14)
        p.paragraph_format.space_after = Pt(6)
        pPr = p._element.get_or_add_pPr()
        pBdr = pPr.makeelement(qn('w:pBdr'), {})
        bottom = pBdr.makeelement(qn('w:bottom'), {
            qn('w:val'): 'single',
            qn('w:sz'): '4',
            qn('w:space'): '4',
            qn('w:color'): '333333'
        })
        pBdr.append(bottom)
        pPr.append(pBdr)

        for entry in entries:
            entry_title = entry.get("title", "")
            org = entry.get("organization", "")
            date_str = entry.get("date", "")
            bullets = entry.get("bullets", [])

            # Entry header
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.space_before = Pt(8)

            run = p.add_run(entry_title)
            run.bold = True
            run.font.size = Pt(11)
            run.font.name = 'Calibri'

            if org:
                run = p.add_run(f"  |  {org}")
                run.font.size = Pt(11)
                run.font.name = 'Calibri'

            if date_str:
                run = p.add_run(f"  |  {date_str}")
                run.font.size = Pt(10)
                run.font.color.rgb = RGBColor(100, 100, 100)
                run.font.name = 'Calibri'

            # Bullets
            for bullet_text in bullets:
                p = doc.add_paragraph(style='List Bullet')
                p.clear()
                run = p.add_run(bullet_text)
                run.font.size = Pt(10.5)
                run.font.name = 'Calibri'
                p.paragraph_format.space_after = Pt(2)
                p.paragraph_format.left_indent = Cm(1.0)

    doc.save(output_path)
    return output_path


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generate formatted resume .docx")
    parser.add_argument("--output", required=True, help="Output .docx file path")
    parser.add_argument("--data", required=True, help="JSON file with resume data")

    args = parser.parse_args()

    with open(args.data, 'r', encoding='utf-8') as f:
        data = json.load(f)

    output = create_resume(data, args.output)
    print(f"Resume saved to: {os.path.abspath(output)}")
