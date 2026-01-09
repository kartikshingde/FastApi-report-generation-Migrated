# backend/services/pdf_service.py
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from io import BytesIO
import pandas as pd
from datetime import datetime
from typing import List, Dict

def create_vessel_pdf_report(report: dict, vessel_readings: List[dict]) -> BytesIO:
    """Create comprehensive PDF report from vessel data - matches Streamlit version"""
    
    pdf_buffer = BytesIO()
    doc = SimpleDocTemplate(
        pdf_buffer, 
        pagesize=letter,
        rightMargin=72, 
        leftMargin=72,
        topMargin=72, 
        bottomMargin=18
    )
    
    elements = []
    styles = getSampleStyleSheet()
    
    # Custom Styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#003366'),
        spaceAfter=30,
        alignment=1  # Center
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#003366'),
        spaceAfter=12,
        spaceBefore=12
    )
    
    # ==================== TITLE ====================
    title = Paragraph("MARITIME VESSEL SENSOR REPORT", title_style)
    elements.append(title)
    elements.append(Spacer(1, 0.2*inch))
    
    # ==================== REPORT HEADER ====================
    header_data = [
        ['Vessel ID:', report['vessel_id']],
        ['Report Period:', report['report_period']],
        ['Generated:', str(report['generated_at'])[:19]],
        ['Total Readings:', str(report['summary']['total_readings'])]
    ]
    
    header_table = Table(header_data, colWidths=[2*inch, 4*inch])
    header_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#E8F4F8')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('TOPPADDING', (0, 0), (-1, -1), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    elements.append(header_table)
    elements.append(Spacer(1, 0.3*inch))
    
    # ==================== VOYAGE SUMMARY ====================
    elements.append(Paragraph("VOYAGE SUMMARY", heading_style))
    
    summary_data = [
        ['Metric', 'Value', 'Unit'],
        ['Operational Hours', f"{report['summary']['operational_hours']:.1f}", 'hours'],
        ['Total Distance', f"{report['summary']['total_distance_nm']:.1f}", 'nautical miles'],
        ['Fuel Consumed', f"{report['summary']['total_fuel_consumed']:.1f}", 'liters'],
        ['Fuel Efficiency', f"{report['summary']['fuel_efficiency']:.2f}", 'L/nm']
    ]
    
    summary_table = Table(summary_data, colWidths=[2.5*inch, 2*inch, 1.5*inch])
    summary_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#003366')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('TOPPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F0F0F0')])
    ]))
    elements.append(summary_table)
    elements.append(Spacer(1, 0.3*inch))
    
    # ==================== ENGINE PERFORMANCE ====================
    elements.append(Paragraph("ENGINE PERFORMANCE", heading_style))
    
    engine_data = [
        ['Parameter', 'Average', 'Maximum', 'Minimum', 'Unit'],
        [
            'Temperature', 
            f"{report['engine_performance']['avg_temperature']:.1f}",
            f"{report['engine_performance']['max_temperature']:.1f}",
            f"{report['engine_performance']['min_temperature']:.1f}",
            '°C'
        ],
        [
            'Oil Pressure',
            f"{report['engine_performance']['avg_oil_pressure']:.1f}",
            '-',
            f"{report['engine_performance']['min_oil_pressure']:.1f}",
            'PSI'
        ],
        [
            'Temp Std Dev',
            f"{report['engine_performance']['temp_std_dev']:.2f}",
            '-',
            '-',
            '°C'
        ]
    ]
    
    engine_table = Table(engine_data, colWidths=[1.5*inch, 1.2*inch, 1.2*inch, 1.2*inch, 0.9*inch])
    engine_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#003366')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('TOPPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F0F0F0')])
    ]))
    elements.append(engine_table)
    elements.append(Spacer(1, 0.3*inch))
    
    # ==================== NAVIGATION SUMMARY ====================
    elements.append(Paragraph("NAVIGATION SUMMARY", heading_style))
    
    nav_data = [
        ['Metric', 'Value', 'Unit'],
        ['Average Speed', f"{report['navigation']['avg_speed']:.1f}", 'knots'],
        ['Maximum Speed', f"{report['navigation']['max_speed']:.1f}", 'knots'],
        ['Minimum Speed', f"{report['navigation']['min_speed']:.1f}", 'knots'],
        [
            'Start Position', 
            f"Lat: {report['navigation']['start_position']['lat']:.4f}, Lon: {report['navigation']['start_position']['lon']:.4f}", 
            'degrees'
        ],
        [
            'End Position', 
            f"Lat: {report['navigation']['end_position']['lat']:.4f}, Lon: {report['navigation']['end_position']['lon']:.4f}", 
            'degrees'
        ]
    ]
    
    nav_table = Table(nav_data, colWidths=[2*inch, 3*inch, 1.5*inch])
    nav_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#003366')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('FONTSIZE', (0, 1), (-1, -1), 9),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('TOPPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F0F0F0')])
    ]))
    elements.append(nav_table)
    elements.append(Spacer(1, 0.3*inch))
    
    # ==================== ELECTRICAL SYSTEM ====================
    elements.append(Paragraph("ELECTRICAL SYSTEM", heading_style))
    
    electrical_data = [
        ['Parameter', 'Average', 'Minimum', 'Unit'],
        [
            'Battery Voltage',
            f"{report['electrical']['avg_battery_voltage']:.2f}",
            f"{report['electrical']['min_battery_voltage']:.2f}",
            'Volts'
        ]
    ]
    
    electrical_table = Table(electrical_data, colWidths=[2*inch, 1.5*inch, 1.5*inch, 1.5*inch])
    electrical_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#003366')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('TOPPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    elements.append(electrical_table)
    elements.append(Spacer(1, 0.3*inch))
    
    # ==================== ALERTS & WARNINGS ====================
    elements.append(Paragraph("ALERTS & WARNINGS", heading_style))
    
    alert_data = [
        ['Alert Type', 'Count', 'Percentage'],
        [
            'Normal Status', 
            str(report['alerts']['normal_count']),
            f"{(report['alerts']['normal_count'] / report['summary']['total_readings'] * 100):.1f}%"
        ],
        [
            'Warnings', 
            str(report['alerts']['warning_count']),
            f"{(report['alerts']['warning_count'] / report['summary']['total_readings'] * 100):.1f}%"
        ],
        [
            'Critical Alerts', 
            str(report['alerts']['critical_count']),
            f"{(report['alerts']['critical_count'] / report['summary']['total_readings'] * 100):.1f}%"
        ]
    ]
    
    alert_table = Table(alert_data, colWidths=[2.5*inch, 1.5*inch, 1.5*inch])
    alert_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#003366')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('TOPPADDING', (0, 0), (-1, 0), 12),
        # Color code by status
        ('BACKGROUND', (0, 1), (-1, 1), colors.HexColor('#90EE90')),  # Normal - Green
        ('BACKGROUND', (0, 2), (-1, 2), colors.HexColor('#FFD700')),  # Warning - Yellow
        ('BACKGROUND', (0, 3), (-1, 3), colors.HexColor('#FF6B6B')),  # Critical - Red
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    elements.append(alert_table)
    elements.append(Spacer(1, 0.3*inch))
    
    # ==================== PAGE BREAK BEFORE DETAILED READINGS ====================
    elements.append(PageBreak())
    
    # ==================== DETAILED SENSOR READINGS ====================
    elements.append(Paragraph("DETAILED SENSOR READINGS (Last 20)", heading_style))
    
    if vessel_readings and len(vessel_readings) > 0:
        readings_df = pd.DataFrame(vessel_readings)
        
        # Table headers
        readings_data = [
            ['Timestamp', 'Temp\n(°C)', 'Fuel\n(L/h)', 'Speed\n(kt)', 'Oil\n(PSI)', 'Batt\n(V)', 'Status']
        ]
        
        # Last 20 readings
        for idx, row in readings_df.tail(20).iterrows():
            readings_data.append([
                str(row['timestamp'])[:19],
                f"{row['engine_temp']:.1f}",
                f"{row['fuel_consumption']:.1f}",
                f"{row['speed']:.1f}",
                f"{row['oil_pressure']:.1f}",
                f"{row['battery_voltage']:.1f}",
                row['status'][:4].upper()
            ])
        
        readings_table = Table(
            readings_data, 
            colWidths=[1.4*inch, 0.7*inch, 0.7*inch, 0.7*inch, 0.7*inch, 0.7*inch, 0.7*inch]
        )
        readings_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#003366')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 8),
            ('FONTSIZE', (0, 1), (-1, -1), 7),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
            ('TOPPADDING', (0, 0), (-1, 0), 8),
            ('BOTTOMPADDING', (0, 1), (-1, -1), 4),
            ('TOPPADDING', (0, 1), (-1, -1), 4),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.black),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F5F5F5')]),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE')
        ]))
        elements.append(readings_table)
    else:
        elements.append(Paragraph("No detailed readings available.", styles['Normal']))
    
    elements.append(Spacer(1, 0.4*inch))
    
    # ==================== SUMMARY STATISTICS TABLE ====================
    elements.append(Paragraph("SUMMARY STATISTICS", heading_style))
    
    stats_data = [
        ['Category', 'Metric', 'Value'],
        ['Voyage', 'Total Readings', str(report['summary']['total_readings'])],
        ['Voyage', 'Operational Hours', f"{report['summary']['operational_hours']:.1f} hrs"],
        ['Voyage', 'Distance Covered', f"{report['summary']['total_distance_nm']:.1f} nm"],
        ['Fuel', 'Total Consumed', f"{report['summary']['total_fuel_consumed']:.1f} L"],
        ['Fuel', 'Efficiency', f"{report['summary']['fuel_efficiency']:.2f} L/nm"],
        ['Engine', 'Avg Temperature', f"{report['engine_performance']['avg_temperature']:.1f}°C"],
        ['Engine', 'Max Temperature', f"{report['engine_performance']['max_temperature']:.1f}°C"],
        ['Navigation', 'Avg Speed', f"{report['navigation']['avg_speed']:.1f} knots"],
        ['Navigation', 'Max Speed', f"{report['navigation']['max_speed']:.1f} knots"],
        ['Electrical', 'Avg Battery', f"{report['electrical']['avg_battery_voltage']:.2f}V"],
    ]
    
    stats_table = Table(stats_data, colWidths=[1.5*inch, 2.5*inch, 2*inch])
    stats_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#003366')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 10),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 10),
        ('TOPPADDING', (0, 0), (-1, 0), 10),
        ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F0F0F0')]),
        ('FONTNAME', (0, 1), (0, -1), 'Helvetica-Bold'),
        ('BACKGROUND', (0, 1), (0, -1), colors.HexColor('#E8F4F8'))
    ]))
    elements.append(stats_table)
    
    # ==================== FOOTER ====================
    elements.append(Spacer(1, 0.5*inch))
    
    footer_text = Paragraph(
        f"<i>Report automatically generated by Maritime Vessel Monitoring System on {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} IST</i>",
        styles['Normal']
    )
    elements.append(footer_text)
    
    # Build PDF
    doc.build(elements)
    pdf_buffer.seek(0)
    
    return pdf_buffer
