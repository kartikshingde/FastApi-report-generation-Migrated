# backend/models.py
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class SensorStatus(str, Enum):
    NORMAL = "normal"
    WARNING = "warning"
    CRITICAL = "critical"

# Request Models
class SensorReadingCreate(BaseModel):
    vessel_id: str = Field(..., description="Vessel identifier")
    engine_temp: float = Field(..., ge=0, le=150, description="Engine temperature in Celsius")
    fuel_consumption: float = Field(..., ge=0, description="Fuel consumption in L/hr")
    speed: float = Field(..., ge=0, le=50, description="Speed in knots")
    oil_pressure: float = Field(..., ge=0, le=100, description="Oil pressure in PSI")
    battery_voltage: float = Field(..., ge=0, le=30, description="Battery voltage in V")
    gps_lat: float = Field(..., ge=-90, le=90, description="GPS Latitude")
    gps_lon: float = Field(..., ge=-180, le=180, description="GPS Longitude")

    class Config:
        json_schema_extra = {
            "example": {
                "vessel_id": "VES001",
                "engine_temp": 85.0,
                "fuel_consumption": 25.0,
                "speed": 12.5,
                "oil_pressure": 35.0,
                "battery_voltage": 24.5,
                "gps_lat": 19.0760,
                "gps_lon": 72.8777
            }
        }

# Response Models
class SensorReadingResponse(BaseModel):
    id: int
    timestamp: datetime
    vessel_id: str
    engine_temp: float
    fuel_consumption: float
    speed: float
    oil_pressure: float
    battery_voltage: float
    gps_lat: float
    gps_lon: float
    status: SensorStatus

    class Config:
        from_attributes = True

class VesselStatistics(BaseModel):
    vessel_id: str
    total_readings: int
    avg_engine_temp: float
    max_engine_temp: float
    min_engine_temp: float
    avg_fuel_consumption: float
    total_fuel_used: float
    avg_speed: float
    max_speed: float
    avg_oil_pressure: float
    avg_battery_voltage: float
    warning_count: int
    critical_count: int

class ReportRequest(BaseModel):
    vessel_id: str
    start_date: datetime
    end_date: datetime

class VesselReport(BaseModel):
    vessel_id: str
    report_period: str
    generated_at: datetime
    summary: dict
    engine_performance: dict
    navigation: dict
    alerts: dict
    electrical: dict

class SensorReadingList(BaseModel):
    readings: List[SensorReadingResponse]
    total_count: int
