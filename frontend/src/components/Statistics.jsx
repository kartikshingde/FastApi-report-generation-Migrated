// src/components/Statistics.jsx
import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Gauge, Zap, Wind, Navigation as NavIcon } from 'lucide-react';
import { sensorAPI, statisticsAPI } from '../services/api';

const Statistics = () => {
    const [vessels, setVessels] = useState([]);
    const [selectedVessel, setSelectedVessel] = useState('');
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchVessels();
    }, []);

    const fetchVessels = async () => {
        try {
            const vesselList = await sensorAPI.getAllVessels();
            setVessels(vesselList);
            if (vesselList.length > 0) {
                setSelectedVessel(vesselList[0]);
            }
        } catch (error) {
            console.error('Error fetching vessels:', error);
        }
    };

    const handleCalculateStats = async () => {
        if (!selectedVessel) return;

        setLoading(true);
        try {
            const stats = await statisticsAPI.getVesselStatistics(selectedVessel);
            setStatistics(stats);
        } catch (error) {
            console.error('Error fetching statistics:', error);
            alert('Error fetching statistics');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Performance Analytics</h1>
                    <p className="text-slate-500 mt-1">Detailed vessel performance metrics and history</p>
                </div>

                {/* Vessel Selection Tool */}
                <div className="flex items-center gap-3 bg-white p-2 pr-2 rounded-2xl shadow-sm border border-slate-200">
                    <select
                        value={selectedVessel}
                        onChange={(e) => setSelectedVessel(e.target.value)}
                        className="px-4 py-2 bg-transparent border-none focus:ring-0 text-slate-700 font-semibold cursor-pointer outline-none"
                    >
                        {vessels.map((vessel) => (
                            <option key={vessel} value={vessel}>{vessel}</option>
                        ))}
                    </select>
                    <div className="h-6 w-px bg-slate-200"></div>
                    <button
                        onClick={handleCalculateStats}
                        disabled={loading}
                        className="bg-primary text-black px-6 py-2 rounded-xl font-medium hover:bg-primary-light transition-colors shadow-md shadow-primary/20 whitespace-nowrap"
                    >
                        {loading ? 'Analyzing...' : 'Run Analysis'}
                    </button>
                </div>
            </div>

            {statistics ? (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <MetricCard
                            label="Avg Speed"
                            value={`${statistics.avg_speed.toFixed(1)} kn`}
                            subtext={`Max: ${statistics.max_speed.toFixed(1)}`}
                            icon={Wind}
                            color="cyan"
                        />
                        <MetricCard
                            label="Avg Engine Temp"
                            value={`${statistics.avg_engine_temp.toFixed(1)}°C`}
                            subtext={`Max: ${statistics.max_engine_temp.toFixed(1)}`}
                            icon={Gauge}
                            color="orange"
                        />
                        <MetricCard
                            label="Fuel Usage"
                            value={`${statistics.total_fuel_used.toFixed(0)} L`}
                            subtext={`${statistics.avg_fuel_consumption.toFixed(1)} L/hr avg`}
                            icon={Zap}
                            color="indigo"
                        />
                        <MetricCard
                            label="Total Readings"
                            value={statistics.total_readings}
                            subtext={`${statistics.warning_count} Warnings`}
                            icon={TrendingUp}
                            color="emerald"
                        />
                    </div>

                    <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6">
                        <h3 className="text-lg font-bold text-slate-900 mb-6">Raw Telemetry Data</h3>
                        <pre className="bg-slate-900 text-slate-50 p-6 rounded-xl overflow-x-auto text-xs font-mono leading-relaxed">
                            {JSON.stringify(statistics, null, 2)}
                        </pre>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center p-20 bg-white rounded-2xl border border-dashed border-slate-300">
                    <div className="bg-slate-50 p-4 rounded-full mb-4">
                        <BarChart3 className="text-slate-300" size={48} />
                    </div>
                    <p className="text-slate-500 font-medium">Select a vessel and run analysis to view data</p>
                </div>
            )}
        </div>
    );
};

const MetricCard = ({ label, value, subtext, icon: Icon, color }) => {
    const colors = {
        cyan: 'bg-cyan-50 text-cyan-600',
        orange: 'bg-orange-50 text-orange-600',
        indigo: 'bg-indigo-50 text-indigo-600',
        emerald: 'bg-emerald-50 text-emerald-600',
    };

    return (
        <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100">
            <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl ${colors[color]}`}>
                    <Icon size={24} />
                </div>
                {subtext.includes('Warnings') && (
                    <span className="bg-amber-100 text-amber-700 text-xs px-2 py-1 rounded-full font-bold">Alerts</span>
                )}
            </div>
            <div>
                <p className="text-slate-500 text-sm font-medium mb-1">{label}</p>
                <p className="text-2xl font-bold text-slate-900 tracking-tight">{value}</p>
                <p className="text-slate-400 text-xs mt-1 font-medium">{subtext}</p>
            </div>
        </div>
    );
}

export default Statistics;
