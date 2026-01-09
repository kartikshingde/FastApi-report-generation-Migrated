# backend/services/report_service.py
import pandas as pd
from datetime import datetime, timezone
from typing import List, Optional
from models import VesselReport

def generate_vessel_report(readings: List[dict], vessel_id: str, start_date: datetime, end_date: datetime) -> Optional[VesselReport]:
    """Generate comprehensive vessel report"""
    if not readings:
        return None
    
    df = pd.DataFrame(readings)
    
    # Calculate all metrics
    summary = {
        'total_readings': len(df),
        'operational_hours': len(df) * 0.5,
        'total_distance_nm': float(df['speed'].sum() * 0.5),
        'total_fuel_consumed': float(df['fuel_consumption'].sum()),
        'fuel_efficiency': float(df['fuel_consumption'].sum() / (df['speed'].sum() * 0.5)) if df['speed'].sum() > 0 else 0
    }
    
    engine_performance = {
        'avg_temperature': float(df['engine_temp'].mean()),
        'max_temperature': float(df['engine_temp'].max()),
        'min_temperature': float(df['engine_temp'].min()),
        'temp_std_dev': float(df['engine_temp'].std()),
        'avg_oil_pressure': float(df['oil_pressure'].mean()),
        'min_oil_pressure': float(df['oil_pressure'].min())
    }
    
    navigation = {
        'avg_speed': float(df['speed'].mean()),
        'max_speed': float(df['speed'].max()),
        'min_speed': float(df['speed'].min()),
        'start_position': {
            'lat': float(df.iloc[0]['gps_lat']),
            'lon': float(df.iloc[0]['gps_lon'])
        },
        'end_position': {
            'lat': float(df.iloc[-1]['gps_lat']),
            'lon': float(df.iloc[-1]['gps_lon'])
        }
    }
    
    alerts = {
        'warning_count': len(df[df['status'] == 'warning']),
        'critical_count': len(df[df['status'] == 'critical']),
        'normal_count': len(df[df['status'] == 'normal'])
    }
    
    electrical = {
        'avg_battery_voltage': float(df['battery_voltage'].mean()),
        'min_battery_voltage': float(df['battery_voltage'].min())
    }
    
    report = VesselReport(
        vessel_id=vessel_id,
        report_period=f"{start_date.date()} to {end_date.date()}",
        generated_at=datetime.now(timezone.utc),
        summary=summary,
        engine_performance=engine_performance,
        navigation=navigation,
        alerts=alerts,
        electrical=electrical
    )
    
    return report
