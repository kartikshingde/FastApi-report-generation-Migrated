# backend/main.py
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from typing import List, Optional
from datetime import datetime, timezone
import pandas as pd

from models import (
    SensorReadingCreate, 
    SensorReadingResponse, 
    SensorReadingList,
    VesselStatistics,
    ReportRequest,
    VesselReport
)
from database import db
from services.sensor_service import (
    calculate_vessel_statistics,
    validate_sensor_reading,
    get_critical_alerts,
    get_vessel_summary
)
from services.report_service import generate_vessel_report
from services.pdf_service import create_vessel_pdf_report

# Initialize FastAPI app
app = FastAPI(
    title="Maritime Vessel Monitoring API",
    description="API for vessel sensor data monitoring and reporting",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== HEALTH CHECK ====================
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "vessel-monitoring-api",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

# ==================== SENSOR READINGS ENDPOINTS ====================

@app.post("/api/sensors/readings", response_model=SensorReadingResponse, status_code=201)
async def create_sensor_reading(reading: SensorReadingCreate):
    """
    Create a new sensor reading
    
    - **vessel_id**: Unique vessel identifier
    - **engine_temp**: Engine temperature in Celsius (0-150)
    - **fuel_consumption**: Fuel consumption in L/hr
    - **speed**: Vessel speed in knots
    - **oil_pressure**: Oil pressure in PSI
    - **battery_voltage**: Battery voltage in V
    - **gps_lat**: GPS Latitude (-90 to 90)
    - **gps_lon**: GPS Longitude (-180 to 180)
    """
    reading_dict = reading.model_dump()
    
    # Validate reading
    is_valid, message = validate_sensor_reading(reading_dict)
    if not is_valid:
        raise HTTPException(status_code=400, detail=message)
    
    # Add to database
    new_reading = db.add_reading(reading_dict)
    
    return new_reading

@app.get("/api/sensors/readings", response_model=SensorReadingList)
async def get_all_sensor_readings(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return")
):
    """
    Get all sensor readings with pagination
    
    - **skip**: Number of records to skip (default: 0)
    - **limit**: Maximum records to return (default: 100, max: 1000)
    """
    all_readings = db.get_all_readings()
    total_count = len(all_readings)
    
    # Apply pagination
    paginated_readings = all_readings[skip:skip + limit]
    
    return {
        "readings": paginated_readings,
        "total_count": total_count
    }

@app.get("/api/sensors/readings/{reading_id}", response_model=SensorReadingResponse)
async def get_sensor_reading_by_id(reading_id: int):
    """Get a specific sensor reading by ID"""
    reading = db.get_reading_by_id(reading_id)
    
    if not reading:
        raise HTTPException(status_code=404, detail=f"Reading with ID {reading_id} not found")
    
    return reading

@app.get("/api/sensors/vessels/{vessel_id}/readings", response_model=SensorReadingList)
async def get_vessel_readings(vessel_id: str):
    """Get all sensor readings for a specific vessel"""
    readings = db.get_readings_by_vessel(vessel_id)
    
    if not readings:
        raise HTTPException(status_code=404, detail=f"No readings found for vessel {vessel_id}")
    
    return {
        "readings": readings,
        "total_count": len(readings)
    }

@app.get("/api/sensors/vessels", response_model=List[str])
async def get_all_vessels():
    """Get list of all unique vessel IDs"""
    vessels = db.get_unique_vessels()
    
    if not vessels:
        raise HTTPException(status_code=404, detail="No vessels found")
    
    return vessels

# ==================== STATISTICS ENDPOINTS ====================

@app.get("/api/statistics/vessels/{vessel_id}", response_model=VesselStatistics)
async def get_vessel_statistics(vessel_id: str):
    """
    Calculate and return statistics for a specific vessel
    
    Returns aggregated metrics including:
    - Average, min, max temperatures
    - Fuel consumption totals
    - Speed statistics
    - Alert counts
    """
    readings = db.get_readings_by_vessel(vessel_id)
    
    if not readings:
        raise HTTPException(status_code=404, detail=f"No data found for vessel {vessel_id}")
    
    stats = calculate_vessel_statistics(readings)
    
    return stats

@app.get("/api/statistics/summary")
async def get_overall_summary():
    """Get overall system summary statistics"""
    all_readings = db.get_all_readings()
    
    if not all_readings:
        raise HTTPException(status_code=404, detail="No sensor data available")
    
    df = pd.DataFrame(all_readings)
    
    summary = {
        "total_readings": len(df),
        "unique_vessels": len(df['vessel_id'].unique()),
        "critical_alerts": len(df[df['status'] == 'critical']),
        "warnings": len(df[df['status'] == 'warning']),
        "normal_readings": len(df[df['status'] == 'normal']),
        "avg_engine_temp_all": float(df['engine_temp'].mean()),
        "avg_fuel_consumption_all": float(df['fuel_consumption'].mean()),
        "avg_speed_all": float(df['speed'].mean())
    }
    
    return summary

# ==================== ALERTS ENDPOINTS ====================

@app.get("/api/alerts/critical")
async def get_critical_alerts_all():
    """Get all critical alerts across all vessels"""
    all_readings = db.get_all_readings()
    critical = get_critical_alerts(all_readings)
    
    return {
        "critical_alerts": critical,
        "count": len(critical)
    }

@app.get("/api/alerts/vessels/{vessel_id}")
async def get_vessel_alerts(vessel_id: str):
    """Get all alerts for a specific vessel"""
    readings = db.get_readings_by_vessel(vessel_id)
    
    if not readings:
        raise HTTPException(status_code=404, detail=f"No data found for vessel {vessel_id}")
    
    alerts = [r for r in readings if r['status'] in ['warning', 'critical']]
    
    return {
        "vessel_id": vessel_id,
        "alerts": alerts,
        "count": len(alerts)
    }

# ==================== REPORT ENDPOINTS ====================

@app.post("/api/reports/generate", response_model=VesselReport)
async def generate_report(report_request: ReportRequest):
    """
    Generate comprehensive vessel report for a date range
    
    - **vessel_id**: Vessel to generate report for
    - **start_date**: Report start date (ISO format)
    - **end_date**: Report end date (ISO format)
    """
    readings = db.get_readings_by_date_range(
        report_request.vessel_id,
        report_request.start_date,
        report_request.end_date
    )
    
    if not readings:
        raise HTTPException(
            status_code=404,
            detail=f"No data found for vessel {report_request.vessel_id} in the specified date range"
        )
    
    report = generate_vessel_report(
        readings,
        report_request.vessel_id,
        report_request.start_date,
        report_request.end_date
    )
    
    return report

@app.post("/api/reports/generate/pdf")
async def generate_pdf_report(report_request: ReportRequest):
    """
    Generate and download PDF report for a vessel
    
    Returns a PDF file as a downloadable attachment
    """
    readings = db.get_readings_by_date_range(
        report_request.vessel_id,
        report_request.start_date,
        report_request.end_date
    )
    
    if not readings:
        raise HTTPException(
            status_code=404,
            detail=f"No data found for vessel {report_request.vessel_id} in the specified date range"
        )
    
    report = generate_vessel_report(
        readings,
        report_request.vessel_id,
        report_request.start_date,
        report_request.end_date
    )
    
    # Convert report to dict
    report_dict = report.model_dump()
    
    # Generate PDF
    pdf_buffer = create_vessel_pdf_report(report_dict, readings)
    
    filename = f"vessel_report_{report_request.vessel_id}_{datetime.now(timezone.utc).strftime('%Y%m%d_%H%M%S')}.pdf"
    
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        }
    )

@app.get("/api/reports/vessels/{vessel_id}/export/csv")
async def export_vessel_data_csv(vessel_id: str):
    """Export vessel sensor data as CSV"""
    readings = db.get_readings_by_vessel(vessel_id)
    
    if not readings:
        raise HTTPException(status_code=404, detail=f"No data found for vessel {vessel_id}")
    
    df = pd.DataFrame(readings)
    csv_data = df.to_csv(index=False)
    
    filename = f"sensor_data_{vessel_id}_{datetime.now(timezone.utc).strftime('%Y%m%d')}.csv"
    
    return StreamingResponse(
        iter([csv_data]),
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        }
    )

# ==================== UTILITY ENDPOINTS ====================

@app.post("/api/utils/generate-sample-data")
async def generate_sample_data(vessel_count: int = 2, readings_per_vessel: int = 20):
    """
    Generate sample sensor data for testing
    
    - **vessel_count**: Number of vessels to create data for (default: 2)
    - **readings_per_vessel**: Number of readings per vessel (default: 20)
    """
    import numpy as np
    
    vessels = [f"VES{str(i+1).zfill(3)}" for i in range(vessel_count)]
    created_count = 0
    
    for _ in range(readings_per_vessel):
        for vessel_id in vessels:
            reading_data = {
                'vessel_id': vessel_id,
                'engine_temp': float(np.random.uniform(70, 100)),
                'fuel_consumption': float(np.random.uniform(10, 50)),
                'speed': float(np.random.uniform(5, 20)),
                'oil_pressure': float(np.random.uniform(28, 45)),
                'battery_voltage': float(np.random.uniform(23, 28)),
                'gps_lat': float(np.random.uniform(18.0, 20.0)),
                'gps_lon': float(np.random.uniform(72.0, 74.0))
            }
            db.add_reading(reading_data)
            created_count += 1
    
    return {
        "message": "Sample data generated successfully",
        "vessels_created": vessel_count,
        "total_readings": created_count
    }

@app.delete("/api/utils/clear-all-data")
async def clear_all_data():
    """Clear all sensor data (USE WITH CAUTION)"""
    db.readings.clear()
    db.id_counter = 1
    
    return {
        "message": "All data cleared successfully"
    }

# ==================== ROOT ENDPOINT ====================

@app.get("/")
async def root():
    """API root endpoint with basic information"""
    return {
        "service": "Maritime Vessel Monitoring API",
        "version": "1.0.0",
        "status": "operational",
        "documentation": "/docs",
        "endpoints": {
            "health": "/health",
            "sensors": "/api/sensors/*",
            "statistics": "/api/statistics/*",
            "alerts": "/api/alerts/*",
            "reports": "/api/reports/*",
            "utilities": "/api/utils/*"
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
