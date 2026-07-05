from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet

def generate_pdf(
    persons,
    helmets,
    vests,
    falls,
    risk_score,
    risk_level
):

    pdf_file = "SafeEdge_Report.pdf"

    pdf = SimpleDocTemplate(pdf_file)

    styles = getSampleStyleSheet()

    content = []

    content.append(
        Paragraph("SAFEEDGE AI REPORT", styles["Title"])
    )

    content.append(Spacer(1, 20))

    content.append(
        Paragraph(f"Persons Detected: {persons}", styles["BodyText"])
    )

    content.append(
        Paragraph(f"Helmets Detected: {helmets}", styles["BodyText"])
    )

    content.append(
        Paragraph(f"Safety Vests Detected: {vests}", styles["BodyText"])
    )

    content.append(
        Paragraph(f"Falls Detected: {falls}", styles["BodyText"])
    )

    content.append(
        Paragraph(f"Risk Score: {risk_score}", styles["BodyText"])
    )

    content.append(
        Paragraph(f"Risk Level: {risk_level}", styles["BodyText"])
    )

    content.append(Spacer(1, 20))

    content.append(
        Paragraph("Recommendations", styles["Heading2"])
    )

    if risk_level == "HIGH":

        content.append(
            Paragraph(
                "Immediate safety inspection required.",
                styles["BodyText"]
            )
        )

    elif risk_level == "MEDIUM":

        content.append(
            Paragraph(
                "Review PPE compliance on site.",
                styles["BodyText"]
            )
        )

    else:

        content.append(
            Paragraph(
                "Site appears safe.",
                styles["BodyText"]
            )
        )

    pdf.build(content)

    return pdf_file