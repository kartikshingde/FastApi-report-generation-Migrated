# backend/services/sensor_service.py
import pandas as pd
from typing import List, Optional
from datetime import datetime
from models import VesselStatistics

def calculate_vessel_statistics(readings: List[dict]) -> Optional[VesselStatistics]:
    """Calculate statistics for vessel readings"""
    if not readings:
        return None
    
    df = pd.DataFrame(readings)
    
    stats = VesselStatistics(
        vessel_id=readings[0]['vessel_id'],
        total_readings=len(readings),
        avg_engine_temp=float(df['engine_temp'].mean()),
        max_engine_temp=float(df['engine_temp'].max()),
        min_engine_temp=float(df['engine_temp'].min()),
        avg_fuel_consumption=float(df['fuel_consumption'].mean()),
        total_fuel_used=float(df['fuel_consumption'].sum()),
        avg_speed=float(df['speed'].mean()),
        max_speed=float(df['speed'].max()),
        avg_oil_pressure=float(df['oil_pressure'].mean()),
        avg_battery_voltage=float(df['battery_voltage'].mean()),
        warning_count=len(df[df['status'] == 'warning']),
        critical_count=len(df[df['status'] == 'critical'])
    )
    
    return stats

def validate_sensor_reading(reading: dict) -> tuple[bool, str]:
    """Validate sensor reading values"""
    if reading['engine_temp'] < 0 or reading['engine_temp'] > 150:
        return False, "Engine temperature out of range"
    
    if reading['fuel_consumption'] < 0:
        return False, "Fuel consumption cannot be negative"
    
    if reading['speed'] < 0 or reading['speed'] > 50:
        return False, "Speed out of valid range"
    
    if reading['oil_pressure'] < 0:
        return False, "Oil pressure cannot be negative"
    
    return True, "Valid"

def get_critical_alerts(readings: List[dict]) -> List[dict]:
    """Get all critical alerts from readings"""
    return [r for r in readings if r['status'] == 'critical']

def get_vessel_summary(readings: List[dict]) -> dict:
    """Get summary information for vessel"""
    if not readings:
        return {}
    
    df = pd.DataFrame(readings)
    
    return {
        'total_readings': len(df),
        'operational_hours': len(df) * 0.5,
        'total_distance_nm': float(df['speed'].sum() * 0.5),
        'total_fuel_consumed': float(df['fuel_consumption'].sum()),
        'fuel_efficiency': float(df['fuel_consumption'].sum() / (df['speed'].sum() * 0.5)) if df['speed'].sum() > 0 else 0
    }
