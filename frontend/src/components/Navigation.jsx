// src/components/Navigation.jsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, PlusCircle, BarChart3, FileText, Anchor } from 'lucide-react';

const Navigation = () => {
    const location = useLocation();

    const navItems = [
        { path: '/', label: 'Dasboard', icon: Home },
        { path: '/add-sensor', label: 'Log Data', icon: PlusCircle },
        { path: '/statistics', label: 'Analytics', icon: BarChart3 },
        { path: '/reports', label: 'Reports', icon: FileText },
    ];

    return (
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                    {/* Logo */}
                    <div className="flex items-center space-x-3">
                        <div className="bg-primary p-2 rounded-lg">
                            <Anchor className="text-white" size={24} />
                        </div>
                        <div>
                            <span className="text-primary text-xl font-bold tracking-tight block">
                                VesselGuard
                            </span>
                            <span className="text-slate-400 text-xs font-medium tracking-wider uppercase">
                                Monitoring System
                            </span>
                        </div>
                    </div>

                    {/* Humburger / Mobile menu could go here, for now desktop links */}
                    <div className="hidden md:flex space-x-8">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;

                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`group flex items-center px-1 py-1 border-b-2 text-sm font-medium transition-all duration-200 ${isActive
                                            ? 'border-accent text-primary'
                                            : 'border-transparent text-slate-500 hover:text-primary hover:border-slate-300'
                                        }`}
                                >
                                    <Icon
                                        size={18}
                                        className={`mr-2 transition-colors duration-200 ${isActive ? 'text-accent' : 'text-slate-400 group-hover:text-primary'
                                            }`}
                                    />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>

                    {/* User Profile / Settings Placeholder */}
                    <div className="flex items-center space-x-4">
                        <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 font-bold text-xs">
                            OP
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navigation;
