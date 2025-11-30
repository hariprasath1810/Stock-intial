'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import type { Asset, AssetMetrics, DiagnosticResult } from '@/types';
import {
    Building2,
    MapPin,
    Maximize,
    TrendingUp,
    AlertCircle,
    Lightbulb,
    DollarSign,
    Sparkles,
    RefreshCw,
    Mail,
    CheckSquare
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AssetDetailPage() {
    const params = useParams();
    const assetId = params.assetId as string;

    const [asset, setAsset] = useState<Asset | null>(null);
    const [metrics, setMetrics] = useState<AssetMetrics[]>([]);
    const [diagnostic, setDiagnostic] = useState<DiagnosticResult | null>(null);
    const [loading, setLoading] = useState(true);
    const [generatingDiagnostic, setGeneratingDiagnostic] = useState(false);

    useEffect(() => {
        loadAssetData();
    }, [assetId]);

    const loadAssetData = async () => {
        try {
            setLoading(true);
            const [assetData, metricsData] = await Promise.all([
                api.getAsset(assetId),
                api.getAssetMetrics(assetId, { last_n_months: 6 })
            ]);

            setAsset(assetData);
            setMetrics(metricsData.reverse()); // Oldest first for chart
        } catch (error) {
            console.error('Failed to load asset data:', error);
        } finally {
            setLoading(false);
        }
    };

    const generateDiagnostic = async () => {
        try {
            setGeneratingDiagnostic(true);
            const diagnosticData = await api.generateAssetDiagnostic(assetId);
            setDiagnostic(diagnosticData);
        } catch (error) {
            console.error('Failed to generate diagnostic:', error);
        } finally {
            setGeneratingDiagnostic(false);
        }
    };

    const createTask = async (title: string, description: string) => {
        try {
            await api.createTask({
                title,
                description,
                asset_id: assetId,
                owner_role: 'OPS_MANAGER'
            });
            alert('Task created successfully!');
        } catch (error) {
            console.error('Failed to create task:', error);
        }
    };

    const generateEmail = async () => {
        try {
            await api.generateEmail({
                context_type: 'ASSET',
                context_id: assetId,
                recipient_type: 'OPS_MANAGER'
            });
            alert('Email draft generated! Check Workflow & Comms.');
        } catch (error) {
            console.error('Failed to generate email:', error);
        }
    };

    if (loading || !asset) {
        return (
            <div className="flex items-center justify-center h-full">
                <RefreshCw className="w-8 h-8 animate-spin text-primary-500" />
            </div>
        );
    }

    const latestMetrics = metrics[metrics.length - 1];

    return (
        <div className="p-8 space-y-8">
            {/* Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                        <div className="bg-primary-50 p-3 rounded-lg">
                            <Building2 className="w-8 h-8 text-primary-600" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">{asset.name}</h1>
                            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                                <span className="flex items-center">
                                    <MapPin className="w-4 h-4 mr-1" />
                                    {asset.state}
                                </span>
                                <span className="flex items-center">
                                    <Maximize className="w-4 h-4 mr-1" />
                                    {asset.size_m2.toLocaleString()} m²
                                </span>
                                <span className="badge badge-info">{asset.type}</span>
                            </div>
                            <div className="mt-3 flex items-center space-x-2">
                                {asset.flags.map((flag) => (
                                    <span key={flag} className="badge badge-warning">
                                        {flag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-sm text-gray-600">NABERS Rating</div>
                        <div className="text-2xl font-bold text-gray-900">
                            {asset.nabers_rating_actual?.toFixed(1) || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                            Target: {asset.nabers_rating_target?.toFixed(1) || 'N/A'}
                        </div>
                    </div>
                </div>
            </div>

            {/* Metrics Overview */}
            {latestMetrics && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <MetricCard
                        title="Energy Intensity"
                        value={`${latestMetrics.kwh_per_m2.toFixed(1)} kWh/m²`}
                        trend={latestMetrics.variance_to_benchmark_pct}
                    />
                    <MetricCard
                        title="Total Energy"
                        value={`${(latestMetrics.energy_kwh / 1000).toFixed(0)} MWh`}
                    />
                    <MetricCard
                        title="Emissions"
                        value={`${latestMetrics.emissions_tonnes.toFixed(1)} tCO2e`}
                    />
                    <MetricCard
                        title="Cost"
                        value={`$${(latestMetrics.cost / 1000).toFixed(0)}k`}
                    />
                </div>
            )}

            {/* Energy Trend Chart */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Energy Intensity Trend</h2>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={metrics}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="period" />
                        <YAxis label={{ value: 'kWh/m²', angle: -90, position: 'insideLeft' }} />
                        <Tooltip />
                        <Line
                            type="monotone"
                            dataKey="kwh_per_m2"
                            stroke="#0ea5e9"
                            strokeWidth={2}
                            dot={{ fill: '#0ea5e9' }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Diagnostic Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-2">
                        <Sparkles className="w-5 h-5 text-primary-500" />
                        <h2 className="text-lg font-semibold text-gray-900">AI Diagnostic Analysis</h2>
                    </div>
                    <button
                        onClick={generateDiagnostic}
                        disabled={generatingDiagnostic}
                        className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 flex items-center space-x-2"
                    >
                        {generatingDiagnostic ? (
                            <>
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                <span>Analyzing...</span>
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-4 h-4" />
                                <span>Generate Diagnostic</span>
                            </>
                        )}
                    </button>
                </div>

                {diagnostic ? (
                    <div className="space-y-6">
                        {/* Explanation */}
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <div className="flex items-start space-x-3">
                                <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                                <div>
                                    <h3 className="font-semibold text-blue-900 mb-2">Root Cause Analysis</h3>
                                    <p className="text-blue-800">{diagnostic.explanation}</p>
                                </div>
                            </div>
                        </div>

                        {/* Quick Wins */}
                        <div>
                            <div className="flex items-center space-x-2 mb-3">
                                <Lightbulb className="w-5 h-5 text-yellow-600" />
                                <h3 className="font-semibold text-gray-900">Operational Quick Wins</h3>
                            </div>
                            <div className="space-y-3">
                                {diagnostic.quick_wins.map((win, idx) => (
                                    <div key={idx} className="bg-gray-50 rounded-lg p-4">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <h4 className="font-medium text-gray-900">{win.title}</h4>
                                                <p className="text-sm text-gray-600 mt-1">{win.description}</p>
                                                <span className="inline-block mt-2 text-xs font-medium text-green-700">
                                                    Est. savings: {win.estimated_saving_pct}%
                                                </span>
                                            </div>
                                            <div className="flex space-x-2 ml-4">
                                                <button
                                                    onClick={() => createTask(win.title, win.description)}
                                                    className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg"
                                                    title="Create Task"
                                                >
                                                    <CheckSquare className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button
                                onClick={generateEmail}
                                className="mt-4 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center space-x-2"
                            >
                                <Mail className="w-4 h-4" />
                                <span>Generate Email to Ops Manager</span>
                            </button>
                        </div>

                        {/* CAPEX Options */}
                        <div>
                            <div className="flex items-center space-x-2 mb-3">
                                <DollarSign className="w-5 h-5 text-green-600" />
                                <h3 className="font-semibold text-gray-900">CAPEX Investment Options</h3>
                            </div>
                            <div className="space-y-3">
                                {diagnostic.capex_options.map((option, idx) => (
                                    <div key={idx} className="bg-gray-50 rounded-lg p-4">
                                        <h4 className="font-medium text-gray-900">{option.title}</h4>
                                        <p className="text-sm text-gray-600 mt-1">{option.description}</p>
                                        <div className="flex items-center space-x-4 mt-2 text-xs">
                                            <span className="font-medium text-green-700">
                                                Est. savings: {option.estimated_saving_pct}%
                                            </span>
                                            {option.capex_estimate && (
                                                <span className="text-gray-600">
                                                    CAPEX: ${(option.capex_estimate / 1000).toFixed(0)}k
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <p className="text-gray-500 italic text-center py-8">
                        Click "Generate Diagnostic" to get AI-powered insights about this asset's performance.
                    </p>
                )}
            </div>
        </div>
    );
}

function MetricCard({ title, value, trend }: { title: string; value: string; trend?: number }) {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="text-sm text-gray-600 mb-1">{title}</div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            {trend !== undefined && (
                <div className={`text-sm mt-1 ${trend > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {trend > 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}% vs benchmark
                </div>
            )}
        </div>
    );
}
