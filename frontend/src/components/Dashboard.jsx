// src/components/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Ship, AlertTriangle, Activity, Fuel, Droplet, Gauge, Wind, Battery, Settings, X, Maximize2, Minimize2 } from 'lucide-react';
import { sensorAPI, statisticsAPI, alertsAPI, utilsAPI } from '../services/api';

const Dashboard = () => {
    const [summary, setSummary] = useState(null);
    const [readings, setReadings] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [devToolsExpanded, setDevToolsExpanded] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [summaryData, readingsData, alertsData] = await Promise.all([
                statisticsAPI.getOverallSummary(),
                sensorAPI.getAllReadings(0, 10),
                alertsAPI.getCriticalAlerts(),
            ]);

            setSummary(summaryData);
            setReadings(readingsData.readings);
            setAlerts(alertsData.critical_alerts);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateSampleData = async () => {
        try {
            await utilsAPI.generateSampleData(2, 20);
            alert('Sample data generated successfully!');
            fetchDashboardData();
        } catch (error) {
            alert('Error generating sample data');
        }
    };

    const handleClearData = async () => {
        if (window.confirm('Clear all data? This cannot be undone.')) {
            try {
                await utilsAPI.clearAllData();
                alert('All data cleared!');
                fetchDashboardData();
            } catch (error) {
                alert('Error clearing data');
            }
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            critical: 'bg-red-50 text-red-700 border-red-200 ring-red-100',
            warning: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-100',
            normal: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-100',
        };

        const icons = {
            critical: <AlertTriangle size={12} className="mr-1" />,
            warning: <AlertTriangle size={12} className="mr-1" />,
            normal: <Activity size={12} className="mr-1" />,
        };

        const style = styles[status] || styles.normal;

        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ring-1 ring-inset ${style}`}>
                {icons[status] || icons.normal}
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-80px)]">
                <div className="relative">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-xs font-bold text-primary">
                        LOADING
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="relative">
            {/* DevTools Bar */}
            <div className={`fixed bottom-0 right-0 z-50 transition-all duration-300 ${devToolsExpanded ? 'w-96' : 'w-12'}`}>
                {devToolsExpanded ? (
                    // Expanded DevTools
                    <div className="bg-slate-900 text-white shadow-2xl rounded-tl-2xl border-t border-l border-slate-700">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 bg-slate-800">
                            <div className="flex items-center space-x-2">
                                <Settings size={16} className="text-blue-400" />
                                <span className="text-sm font-bold">Dev Tools</span>
                            </div>
                            <button
                                onClick={() => setDevToolsExpanded(false)}
                                className="hover:bg-slate-700 p-1 rounded transition-colors"
                                title="Minimize"
                            >
                                <Minimize2 size={16} />
                            </button>
                        </div>
                        <div className="p-4 space-y-3">
                            <button
                                onClick={handleGenerateSampleData}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center"
                            >
                                <Activity size={16} className="mr-2" />
                                Generate Sample Data
                            </button>
                            <button
                                onClick={handleClearData}
                                className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center"
                            >
                                <X size={16} className="mr-2" />
                                Clear All Data
                            </button>
                            <button
                                onClick={fetchDashboardData}
                                className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center"
                            >
                                <Activity size={16} className="mr-2" />
                                Refresh Dashboard
                            </button>
                            <div className="pt-3 border-t border-slate-700 text-xs text-slate-400">
                                <p className="mb-1"><strong>Status:</strong> Development Mode</p>
                                <p><strong>Backend:</strong> localhost:8000</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    // Minimized DevTools
                    <button
                        onClick={() => setDevToolsExpanded(true)}
                        className="bg-slate-900 hover:bg-slate-800 text-white p-3 rounded-tl-lg shadow-2xl border-t border-l border-slate-700 transition-all"
                        title="Open Dev Tools"
                    >
                        <Settings size={20} className="text-blue-400" />
                    </button>
                )}
            </div>

            {/* Main Dashboard Content */}
            <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
                {/* Header */}
                <div className="flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Fleet Overview</h1>
                        <p className="text-slate-500 mt-1">Real-time monitoring and fleet analytics</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-medium text-slate-500">Last Updated</p>
                        <p className="text-sm font-mono text-slate-900">{new Date().toLocaleTimeString()}</p>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <SummaryCard
                        title="Total Readings"
                        value={summary?.total_readings || 0}
                        icon={Activity}
                        color="blue"
                        trend="+12% from yesterday"
                    />
                    <SummaryCard
                        title="Active Vessels"
                        value={summary?.unique_vessels || 0}
                        icon={Ship}
                        color="indigo"
                        trend="All systems operational"
                    />
                    <SummaryCard
                        title="Critical Alerts"
                        value={summary?.critical_alerts || 0}
                        icon={AlertTriangle}
                        color="red"
                        trend="Action required immediately"
                        isAlert={summary?.critical_alerts > 0}
                    />
                    <SummaryCard
                        title="Warnings"
                        value={summary?.warnings || 0}
                        icon={Fuel}
                        color="amber"
                        trend="Monitor closely"
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Table */}
                    <div className="lg:col-span-2 bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0">
                            <h2 className="text-lg font-bold text-slate-900">Recent Sensor Telemetry</h2>
                            <button className="text-sm text-accent hover:text-accent-hover font-medium">View All</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-100">
                                <thead className="bg-slate-50/50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Vessel</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Telemetry</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Time</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-50">
                                    {readings.map((reading) => (
                                        <tr key={reading.id} className="hover:bg-slate-50/80 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-8 w-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs mr-3">
                                                        {reading.vessel_id.slice(-2)}
                                                    </div>
                                                    <span className="font-medium text-slate-900">{reading.vessel_id}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex space-x-4 text-sm">
                                                    <div className="flex items-center text-slate-600" title="Engine Temp">
                                                        <Gauge size={14} className="mr-1.5 text-slate-400" />
                                                        {reading.engine_temp.toFixed(1)}°C
                                                    </div>
                                                    <div className="flex items-center text-slate-600" title="Speed">
                                                        <Wind size={14} className="mr-1.5 text-slate-400" />
                                                        {reading.speed.toFixed(1)} kn
                                                    </div>
                                                    <div className="flex items-center text-slate-600" title="Fuel">
                                                        <Droplet size={14} className="mr-1.5 text-slate-400" />
                                                        {reading.fuel_consumption.toFixed(1)} L/h
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {getStatusBadge(reading.status)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-slate-500 font-mono">
                                                {new Date(reading.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Side Panel - Alerts */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6">
                            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                                <AlertTriangle className="text-red-500 mr-2" size={20} />
                                Active System Alerts
                            </h2>
                            {alerts.length > 0 ? (
                                <div className="space-y-3">
                                    {alerts.slice(0, 5).map((alert) => (
                                        <div key={alert.id} className="p-4 rounded-xl bg-red-50 border border-red-100">
                                            <div className="flex justify-between items-start mb-1">
                                                <span className="font-bold text-red-900 text-sm">{alert.vessel_id}</span>
                                                <span className="text-xs text-red-700/70 font-mono">
                                                    {new Date(alert.timestamp).toLocaleTimeString()}
                                                </span>
                                            </div>
                                            <div className="text-xs text-red-800 space-y-1">
                                                {alert.engine_temp > 95 && <p>• High Engine Temp: {alert.engine_temp.toFixed(1)}°C</p>}
                                                {alert.oil_pressure < 30 && <p>• Low Oil Pressure: {alert.oil_pressure.toFixed(1)} PSI</p>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-slate-400">
                                    <div className="bg-emerald-50 h-12 w-12 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <Activity className="text-emerald-500" />
                                    </div>
                                    <p className="text-sm">No active alerts</p>
                                    <p className="text-xs mt-1">System operating normally</p>
                                </div>
                            )}
                        </div>

                        {/* Quick Stats or Promo */}
                        <div className="bg-primary rounded-2xl shadow-lg p-6 text-black relative overflow-hidden">
                            <div className="relative z-10">
                                <h3 className="font-bold text-lg mb-2">System Status</h3>
                                <div className="space-y-2 text-sm text-black">
                                    <div className="flex justify-between">
                                        <span>Server Uptime</span>
                                        <span className="font-mono">99.9%</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Database Sync</span>
                                        <span className="font-mono text-emerald-300">Active</span>
                                    </div>
                                </div>
                            </div>
                            {/* Decorative background circle */}
                            <div className="absolute -bottom-10 -right-10 h-32 w-32 bg-yellow-500 rounded-full blur-2xl"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SummaryCard = ({ title, value, icon: Icon, color, trend, isAlert }) => {
    const colorMap = {
        blue: 'bg-blue-50 text-blue-600',
        indigo: 'bg-indigo-50 text-indigo-600',
        red: 'bg-red-50 text-red-600',
        amber: 'bg-amber-50 text-amber-600',
    };

    return (
        <div className={`bg-white rounded-2xl p-6 shadow-card border border-slate-100 transition-all duration-200 hover:shadow-card-hover ${isAlert ? 'ring-2 ring-red-100' : ''}`}>
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500">{title}</p>
                    <h3 className="text-3xl font-bold text-slate-900 mt-2 tracking-tight">{value}</h3>
                </div>
                <div className={`p-3 rounded-xl ${colorMap[color] || 'bg-slate-100 text-slate-600'}`}>
                    <Icon size={24} />
                </div>
            </div>
            <div className={`mt-4 text-xs font-medium ${isAlert ? 'text-red-500' : 'text-slate-400'}`}>
                {trend}
            </div>
        </div>
    );
};

export default Dashboard;
