// src/components/AddSensorData.jsx
import React, { useState } from 'react';
import { PlusCircle, AlertCircle, CheckCircle, Save, X } from 'lucide-react';
import { sensorAPI } from '../services/api';

const AddSensorData = () => {
    const [formData, setFormData] = useState({
        vessel_id: 'VES001',
        engine_temp: 85.0,
        fuel_consumption: 25.0,
        speed: 12.0,
        oil_pressure: 35.0,
        battery_voltage: 24.5,
        gps_lat: 19.076,
        gps_lon: 72.8777,
    });

    const [status, setStatus] = useState({ type: '', message: '' });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: parseFloat(value) || value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus({ type: '', message: '' });

        try {
            const response = await sensorAPI.createReading(formData);

            if (response.status === 'critical') {
                setStatus({
                    type: 'error',
                    message: `🚨 Critical Alert Triggered: Reading recorded with critical status.`,
                });
            } else if (response.status === 'warning') {
                setStatus({
                    type: 'warning',
                    message: `⚠️ System Warning: Reading recorded with warning status.`,
                });
            } else {
                setStatus({
                    type: 'success',
                    message: `Sensor reading successfully for ${formData.vessel_id}`,
                });
            }
        } catch (error) {
            setStatus({
                type: 'error',
                message: `Error: ${error.response?.data?.detail || error.message}`,
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto animate-fade-in">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Manual Log Entry</h1>
                <p className="text-slate-500 mt-1">Record new sensor telemetry manually</p>
            </div>

            {status.message && (
                <div
                    className={`mb-6 p-4 rounded-xl flex items-center border ${status.type === 'success'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : status.type === 'warning'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-red-50 text-red-800 border-red-200'
                        }`}
                >
                    {status.type === 'success' ? <CheckCircle className="mr-3" /> : <AlertCircle className="mr-3" />}
                    <span className="font-medium">{status.message}</span>
                    <button onClick={() => setStatus({ type: '', message: '' })} className="ml-auto hover:bg-white/20 p-1 rounded">
                        <X size={16} />
                    </button>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
                <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100">
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Sensor Parameters</h3>
                </div>

                <form onSubmit={handleSubmit} className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <InputField
                            label="Vessel ID"
                            name="vessel_id"
                            value={formData.vessel_id}
                            onChange={handleChange}
                            type="text"
                        />
                        <InputField
                            label="Engine Temp (°C)"
                            name="engine_temp"
                            value={formData.engine_temp}
                            onChange={handleChange}
                            min="60" max="150" step="0.1"
                        />
                        <InputField
                            label="Fuel Consumpt. (L/hr)"
                            name="fuel_consumption"
                            value={formData.fuel_consumption}
                            onChange={handleChange}
                            min="0" step="0.1"
                        />
                        <InputField
                            label="Speed (knots)"
                            name="speed"
                            value={formData.speed}
                            onChange={handleChange}
                            min="0" max="50" step="0.1"
                        />
                        <InputField
                            label="Oil Pressure (PSI)"
                            name="oil_pressure"
                            value={formData.oil_pressure}
                            onChange={handleChange}
                            min="0" max="100" step="0.1"
                        />
                        <InputField
                            label="Battery Voltage (V)"
                            name="battery_voltage"
                            value={formData.battery_voltage}
                            onChange={handleChange}
                            min="0" max="30" step="0.1"
                        />
                        <InputField
                            label="GPS Latitude"
                            name="gps_lat"
                            value={formData.gps_lat}
                            onChange={handleChange}
                            min="-90" max="90" step="0.0001"
                        />
                        <InputField
                            label="GPS Longitude"
                            name="gps_lon"
                            value={formData.gps_lon}
                            onChange={handleChange}
                            min="-180" max="180" step="0.0001"
                        />
                    </div>

                    <div className="mt-10 pt-6 border-t border-slate-100 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => window.history.back()}
                            className="px-6 py-2.5 rounded-xl text-slate-600 font-medium hover:bg-slate-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-primary text-black py-2.5 px-8 rounded-xl font-semibold hover:bg-primary-light transition-all shadow-lg shadow-primary/20 flex items-center disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-95"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white mr-2"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="mr-2" size={18} />
                                    Save Entry
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const InputField = ({ label, type = "number", ...props }) => (
    <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">
            {label}
        </label>
        <input
            type={type}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all outline-none font-medium text-slate-800"
            required
            {...props}
        />
    </div>
);

export default AddSensorData;
