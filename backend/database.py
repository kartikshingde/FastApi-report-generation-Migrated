# backend/database.py
from typing import List, Optional
from datetime import datetime, timezone
from models import SensorReadingResponse, SensorStatus

# In-memory database (replace with PostgreSQL/MongoDB later)
class InMemoryDB:
    def __init__(self):
        self.readings: List[dict] = []
        self.id_counter = 1
    
    def add_reading(self, reading_data: dict) -> dict:
        """Add a sensor reading"""
        reading = {
            'id': self.id_counter,
            'timestamp': datetime.now(timezone.utc),
            **reading_data
        }
        
        # Determine status based on sensor values
        status = "normal"
        if reading['engine_temp'] > 95 or reading['engine_temp'] < 60:
            status = "warning"
        if reading['oil_pressure'] < 30:
            status = "critical"
        
        reading['status'] = status
        self.readings.append(reading)
        self.id_counter += 1
        return reading
    
    def get_all_readings(self) -> List[dict]:
        """Get all readings"""
        return self.readings
    
    def get_readings_by_vessel(self, vessel_id: str) -> List[dict]:
        """Get readings for specific vessel"""
        return [r for r in self.readings if r['vessel_id'] == vessel_id]
    
    def get_readings_by_date_range(self, vessel_id: str, start_date: datetime, end_date: datetime) -> List[dict]:
        """Get readings within date range"""
        # Ensure start_date and end_date are aware (assume UTC if naive)
        if start_date.tzinfo is None:
            start_date = start_date.replace(tzinfo=timezone.utc)
        if end_date.tzinfo is None:
            end_date = end_date.replace(tzinfo=timezone.utc)
            
        vessel_readings = self.get_readings_by_vessel(vessel_id)
        
        filtered_readings = []
        for r in vessel_readings:
            r_ts = r['timestamp']
            # Ensure reading timestamp is aware
            if r_ts.tzinfo is None:
                r_ts = r_ts.replace(tzinfo=timezone.utc)
                
            if start_date <= r_ts <= end_date:
                filtered_readings.append(r)
                
        return filtered_readings
    
    def get_reading_by_id(self, reading_id: int) -> Optional[dict]:
        """Get single reading by ID"""
        for reading in self.readings:
            if reading['id'] == reading_id:
                return reading
        return None
    
    def get_unique_vessels(self) -> List[str]:
        """Get list of unique vessel IDs"""
        return list(set(r['vessel_id'] for r in self.readings))

# Global database instance
db = InMemoryDB()
