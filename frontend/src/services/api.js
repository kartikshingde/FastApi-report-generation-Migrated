// src/services/api.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Sensor Readings API
export const sensorAPI = {
    // Get all readings
    getAllReadings: async (skip = 0, limit = 100) => {
        const response = await api.get(`/api/sensors/readings?skip=${skip}&limit=${limit}`);
        return response.data;
    },

    // Get single reading
    getReadingById: async (id) => {
        const response = await api.get(`/api/sensors/readings/${id}`);
        return response.data;
    },

    // Get readings by vessel
    getVesselReadings: async (vesselId) => {
        const response = await api.get(`/api/sensors/vessels/${vesselId}/readings`);
        return response.data;
    },

    // Create new reading
    createReading: async (readingData) => {
        const response = await api.post('/api/sensors/readings', readingData);
        return response.data;
    },

    // Get all vessels
    getAllVessels: async () => {
        const response = await api.get('/api/sensors/vessels');
        return response.data;
    },
};

// Statistics API
export const statisticsAPI = {
    // Get vessel statistics
    getVesselStatistics: async (vesselId) => {
        const response = await api.get(`/api/statistics/vessels/${vesselId}`);
        return response.data;
    },

    // Get overall summary
    getOverallSummary: async () => {
        const response = await api.get('/api/statistics/summary');
        return response.data;
    },
};

// Alerts API
export const alertsAPI = {
    // Get all critical alerts
    getCriticalAlerts: async () => {
        const response = await api.get('/api/alerts/critical');
        return response.data;
    },

    // Get vessel alerts
    getVesselAlerts: async (vesselId) => {
        const response = await api.get(`/api/alerts/vessels/${vesselId}`);
        return response.data;
    },
};

// Reports API
export const reportsAPI = {
    // Generate report
    generateReport: async (vesselId, startDate, endDate) => {
        const response = await api.post('/api/reports/generate', {
            vessel_id: vesselId,
            start_date: startDate,
            end_date: endDate,
        });
        return response.data;
    },

    // Download PDF report
    downloadPDFReport: async (vesselId, startDate, endDate) => {
        const response = await api.post(
            '/api/reports/generate/pdf',
            {
                vessel_id: vesselId,
                start_date: startDate,
                end_date: endDate,
            },
            {
                responseType: 'blob',
            }
        );

        // Create download link
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `vessel_report_${vesselId}_${new Date().getTime()}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();

        return response.data;
    },

    // Export CSV
    exportCSV: async (vesselId) => {
        const response = await api.get(`/api/reports/vessels/${vesselId}/export/csv`, {
            responseType: 'blob',
        });

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `sensor_data_${vesselId}_${new Date().getTime()}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();

        return response.data;
    },
};

// Utility API
export const utilsAPI = {
    // Generate sample data
    generateSampleData: async (vesselCount = 2, readingsPerVessel = 20) => {
        const response = await api.post(
            `/api/utils/generate-sample-data?vessel_count=${vesselCount}&readings_per_vessel=${readingsPerVessel}`
        );
        return response.data;
    },

    // Clear all data
    clearAllData: async () => {
        const response = await api.delete('/api/utils/clear-all-data');
        return response.data;
    },

    // Health check
    healthCheck: async () => {
        const response = await api.get('/health');
        return response.data;
    },
};

export default api;
