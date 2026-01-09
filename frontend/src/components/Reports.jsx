// src/components/Reports.jsx
import React, { useState, useEffect } from 'react';
import { FileText, Download, Calendar, ArrowRight } from 'lucide-react';
import { sensorAPI, reportsAPI } from '../services/api';

const Reports = () => {
    const [vessels, setVessels] = useState([]);
    const [selectedVessel, setSelectedVessel] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchVessels();
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 7);

        setStartDate(start.toISOString().split('T')[0]);
        setEndDate(end.toISOString().split('T')[0]);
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

    const handleGenerateReport = async () => {
        if (!selectedVessel || !startDate || !endDate) return;

        setLoading(true);
        try {
            const startDateTime = new Date(startDate).toISOString();
            const endDateTime = new Date(endDate + 'T23:59:59').toISOString();

            const reportData = await reportsAPI.generateReport(
                selectedVessel,
                startDateTime,
                endDateTime
            );
            setReport(reportData);
        } catch (error) {
            console.error('Error generating report:', error);
            alert('Error generating report.');
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadPDF = async () => {
        try {
            const startDateTime = new Date(startDate).toISOString();
            const endDateTime = new Date(endDate + 'T23:59:59').toISOString();
            await reportsAPI.downloadPDFReport(selectedVessel, startDateTime, endDateTime);
        } catch (error) {
            alert('Error downloading PDF');
        }
    };

    const handleDownloadCSV = async () => {
        try {
            await reportsAPI.exportCSV(selectedVessel);
        } catch (error) {
            alert('Error downloading CSV');
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto animate-fade-in">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Report Generator</h1>
                <p className="text-slate-500 mt-1">Export comprehensive vessel voyage logs</p>
            </div>

            <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6 mb-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700">Select Vessel</label>
                        <select
                            value={selectedVessel}
                            onChange={(e) => setSelectedVessel(e.target.value)}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none"
                        >
                            {vessels.map((vessel) => (
                                <option key={vessel} value={vessel}>{vessel}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700">Start Date</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700">End Date</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none"
                        />
                    </div>

                    <button
                        onClick={handleGenerateReport}
                        disabled={loading}
                        className="w-full bg-primary text-black py-2.5 px-4 rounded-xl font-semibold hover:bg-primary-light transition-all shadow-lg shadow-primary/20 disabled:opacity-70 h-[46px]"
                    >
                        {loading ? 'Processing...' : 'Generate Report'}
                    </button>
                </div>
            </div>

            {report && (
                <div className="space-y-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl shadow-card border border-slate-100">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">{report.vessel_id} Voyage Report</h2>
                            <p className="text-slate-500 text-sm mt-1">Period: {report.report_period}</p>
                        </div>
                        <div className="flex gap-3 mt-4 md:mt-0">
                            <button
                                onClick={handleDownloadPDF}
                                className="flex items-center px-4 py-2 bg-red-50 text-red-700 rounded-xl font-medium hover:bg-red-100 transition-colors border border-red-100"
                            >
                                <Download size={16} className="mr-2" />
                                PDF
                            </button>
                            <button
                                onClick={handleDownloadCSV}
                                className="flex items-center px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl font-medium hover:bg-emerald-100 transition-colors border border-emerald-100"
                            >
                                <Download size={16} className="mr-2" />
                                CSV
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-2xl shadow-card border border-slate-100">
                            <h3 className="font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">Voyage Summary</h3>
                            <div className="space-y-4">
                                <ReportItem label="Total Readings" value={report.summary.total_readings} />
                                <ReportItem label="Distance" value={`${report.summary.total_distance_nm.toFixed(1)} nm`} />
                                <ReportItem label="Fuel Consumed" value={`${report.summary.total_fuel_consumed.toFixed(1)} L`} />
                                <ReportItem label="Efficiency" value={`${report.summary.fuel_efficiency.toFixed(2)} L/nm`} />
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl shadow-card border border-slate-100">
                            <h3 className="font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">Alerts & Status</h3>
                            <div className="grid grid-cols-3 gap-4 text-center">
                                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                                    <div className="text-2xl font-bold text-emerald-700">{report.alerts.normal_count}</div>
                                    <div className="text-xs font-semibold text-emerald-600 uppercase mt-1">Normal</div>
                                </div>
                                <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                                    <div className="text-2xl font-bold text-amber-700">{report.alerts.warning_count}</div>
                                    <div className="text-xs font-semibold text-amber-600 uppercase mt-1">Warnings</div>
                                </div>
                                <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                                    <div className="text-2xl font-bold text-red-700">{report.alerts.critical_count}</div>
                                    <div className="text-xs font-semibold text-red-600 uppercase mt-1">Critical</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const ReportItem = ({ label, value }) => (
    <div className="flex justify-between items-center py-1">
        <span className="text-slate-500 font-medium text-sm">{label}</span>
        <span className="text-slate-900 font-bold">{value}</span>
    </div>
);

export default Reports;
