import os
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Table, TableStyle, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

def build_pdf():
    # Setup document in Landscape mode
    pdf_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "AutoOps_AI_Lean_Canvas.pdf")
    pdf_path = os.path.abspath(pdf_path)
    
    doc = SimpleDocTemplate(
        pdf_path,
        pagesize=landscape(letter),
        leftMargin=36,
        rightMargin=36,
        topMargin=36,
        bottomMargin=36
    )
    
    # Styles
    styles = getSampleStyleSheet()
    
    # Custom Styles
    title_style = ParagraphStyle(
        'CanvasTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=colors.HexColor('#0f172a'),
        alignment=0, # Left-aligned
        spaceAfter=15
    )
    
    subtitle_style = ParagraphStyle(
        'CanvasSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=12,
        textColor=colors.HexColor('#475569'),
        alignment=0,
        spaceAfter=20
    )

    box_title_style = ParagraphStyle(
        'BoxTitle',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=13,
        textColor=colors.HexColor('#1e3a8a'), # Indigo-900
        spaceAfter=8
    )

    box_content_style = ParagraphStyle(
        'BoxContent',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=10.5,
        textColor=colors.HexColor('#1e293b') # Slate-800
    )

    box_sub_title_style = ParagraphStyle(
        'BoxSubTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=10,
        textColor=colors.HexColor('#475569'),
        spaceBefore=6,
        spaceAfter=2
    )

    # Helper function to create content list for boxes
    def create_box(title, items, sub_items=None):
        content = []
        content.append(Paragraph(title, box_title_style))
        for item in items:
            content.append(Paragraph(f"• {item}", box_content_style))
        
        if sub_items:
            for sub_title, sub_list in sub_items.items():
                content.append(Paragraph(sub_title, box_sub_title_style))
                for s_item in sub_list:
                    content.append(Paragraph(f"  - {s_item}", box_content_style))
        return content

    # 1. Problem Box
    problem_content = create_box(
        "1. PROBLEM",
        [
            "Repetitive manual workflows waste 30-40% of enterprise employee time.",
            "Manual data movement & context switching between siloed tools (Email, CRM, Slack, ERP).",
            "Slow approval loops and response delays cause customer churn and lost pipeline.",
            "Human error leads to compliance risks, billing issues, and operational bottlenecks."
        ],
        {
            "EXISTING ALTERNATIVES:": [
                "Legacy RPA (Rule-based, extremely brittle to UI or process updates).",
                "Basic AI Chatbots (Only conversational, cannot execute actual actions autonomously)."
            ]
        }
    )

    # 2. Solution Box
    solution_content = create_box(
        "2. SOLUTION",
        [
            "AutoOps Brain: Intelligent LLM agent that interprets raw unstructured files/emails.",
            "Autonomous Tool APIs: Direct read/write integrations with key enterprise systems.",
            "Self-Evaluation Loop: Internal double-checks on billing, pricing, or compliance before committing changes.",
            "Human-in-the-Loop: Escalate ambiguous cases to a dashboard for guidance."
        ]
    )

    # 3. Key Metrics Box
    metrics_content = create_box(
        "3. KEY METRICS",
        [
            "Average Handling Time (AHT) Reduction (Target: >75% drop).",
            "Workflow Execution Accuracy (Target: >99.5%).",
            "Human Hours Saved per Week per customer.",
            "System API Error Rate & LLM Token efficiency."
        ]
    )

    # 4. Unique Value Proposition Box
    uvp_content = create_box(
        "4. UNIQUE VALUE PROP.",
        [
            "Reasoning Process Automation (RPA 2.0): Moving from static, rule-based scripts to dynamic, AI-driven reasoning agents.",
            "Adapts instantly to new edge cases, template shifts, and conversational changes.",
            "Zero complex coding required: define rules in plain English."
        ],
        {
            "HIGH-LEVEL CONCEPT:": [
                "Deploying 'Digital Employees' directly into your existing software stack."
            ]
        }
    )

    # 5. Unfair Advantage Box
    advantage_content = create_box(
        "5. UNFAIR ADVANTAGE",
        [
            "Hybrid Execution: Boundless LLM flexibility paired with strict, state-machine safety guards.",
            "Proactive security layer that auto-redacts PII/GDPR data before sending to APIs.",
            "Self-healing workflows that adapt when SaaS API payloads change."
        ]
    )

    # 6. Channels Box
    channels_content = create_box(
        "6. CHANNELS",
        [
            "B2B Enterprise Marketplaces (HubSpot App Directory, Slack App Store).",
            "Open Source Core / Developer Community outreach.",
            "Inbound SEO focused on 'process automation' & 'operations efficiency'."
        ]
    )

    # 7. Customer Segments Box
    segments_content = create_box(
        "7. CUSTOMER SEGMENTS",
        [
            "Operations Leaders & Managers at mid-to-large enterprises.",
            "Customer Support departments handling repetitive request workflows.",
            "Sales Operations teams running manual lead routing & CRM syncs."
        ],
        {
            "EARLY ADOPTERS:": [
                "Tech-forward SMBs ($10M-$50M ARR) hit by scaling bottlenecks and manual customer ops."
            ]
        }
    )

    # 8. Cost Structure Box
    cost_content = create_box(
        "8. COST STRUCTURE",
        [
            "LLM API inference tokens (OpenAI GPT-4o / Claude 3.5 Sonnet).",
            "Cloud infrastructure (FastAPI backend, PostgreSQL / Supabase, Redis queues).",
            "Security compliance audits (SOC2, HIPAA readiness).",
            "Customer acquisition, direct sales, and dev-rel marketing."
        ]
    )

    # 9. Revenue Streams Box
    revenue_content = create_box(
        "9. REVENUE STREAMS",
        [
            "Subscription tier per 'Digital Employee' based on complexity ($199 - $999/mo).",
            "Usage-based workflow execution credit model ($X per 1,000 runs).",
            "Enterprise custom connectors & hands-on setup fees."
        ]
    )

    # Col widths (Landscape Page printable width = 720 points)
    # 5 columns = 144 points each
    col_widths = [144, 144, 144, 144, 144]
    
    # Rows:
    # Row 0: Problem, Solution, UVP, Advantage, Segments
    # Row 1: Problem (spanned), Metrics, UVP (spanned), Channels, Segments (spanned)
    # Row 2: Cost Structure (spans col 0-2), Revenue Streams (spans col 3-4)
    row_heights = [180, 180, 140]

    data = [
        [problem_content, solution_content, uvp_content, advantage_content, segments_content],
        ["", metrics_content, "", channels_content, ""],
        [cost_content, "", "", revenue_content, ""]
    ]

    canvas_table = Table(data, colWidths=col_widths, rowHeights=row_heights)
    
    canvas_table.setStyle(TableStyle([
        # Spans
        ('SPAN', (0, 0), (0, 1)), # Problem
        ('SPAN', (2, 0), (2, 1)), # UVP
        ('SPAN', (4, 0), (4, 1)), # Segments
        ('SPAN', (0, 2), (2, 2)), # Cost Structure
        ('SPAN', (3, 2), (4, 2)), # Revenue Streams
        
        # Grid line styles
        ('GRID', (0, 0), (-1, -1), 1.5, colors.HexColor('#cbd5e1')),
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f8fafc')), # Slate-50 background
        
        # Specific background highlights
        ('BACKGROUND', (2, 0), (2, 1), colors.HexColor('#eff6ff')),  # Blue-50 for UVP
        ('BACKGROUND', (0, 0), (0, 1), colors.HexColor('#f1f5f9')),  # Gray-100 for Problem
        ('BACKGROUND', (4, 0), (4, 1), colors.HexColor('#f0fdf4')),  # Green-50 for Customer Segments
        
        # Alignment
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('TOPPADDING', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
        ('LEFTPADDING', (0, 0), (-1, -1), 10),
        ('RIGHTPADDING', (0, 0), (-1, -1), 10),
    ]))

    story = []
    
    # Title Block
    title_text = "AutoOps AI — Lean Product Canvas"
    story.append(Paragraph(title_text, title_style))
    
    subtitle_text = "<b>Theme: AI Agents for Enterprise (RPA 2.0)</b> | Strategy: High product execution, clear market opportunity, autonomous workflows."
    story.append(Paragraph(subtitle_text, subtitle_style))
    
    story.append(canvas_table)
    
    doc.build(story)
    print(f"Canvas PDF generated successfully at: {pdf_path}")

if __name__ == "__main__":
    build_pdf()
