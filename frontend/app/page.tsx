'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { PortfolioKPIs, PortfolioSummaryResponse } from '@/types';
import {
    TrendingUp,
    TrendingDown,
    Zap,
    DollarSign,
    Cloud,
    AlertTriangle,
    Sparkles,
    RefreshCw
} from 'lucide-react';
import Link from 'next/link';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

export default function ExecutiveCommandCentre() {
    const [kpis, setKpis] = useState<PortfolioKPIs | null>(null);
    const [summary, setSummary] = useState<PortfolioSummaryResponse | null>(null);
    const [outliers, setOutliers] = useState<any[]>([]);
    const [periods, setPeriods] = useState<string[]>([]);
    const [selectedPeriod, setSelectedPeriod] = useState<string>('');
    const [trends, setTrends] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [generatingNarrative, setGeneratingNarrative] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);

            // Get available periods
            const periodsData = await api.getAvailablePeriods();
            setPeriods(periodsData.periods);

            // Get latest period KPIs
            const kpisData = await api.getPortfolioKPIs();
            setKpis(kpisData);
            setSelectedPeriod(kpisData.period);

            // Get outliers
            const outliersData = await api.getPortfolioOutliers(10);
            setOutliers(outliersData);

            // Get trends
            const trendsData = await api.getPortfolioTrends();
            setTrends(trendsData);

        } catch (error) {
            console.error('Failed to load data:', error);
        } finally {
            setLoading(false);
        }
    };

    const generateSummary = async () => {
        if (!selectedPeriod) return;

        try {
            setGeneratingNarrative(true);
            const summaryData = await api.getPortfolioSummary(selectedPeriod);
            setSummary(summaryData);
        } catch (error) {
            console.error('Failed to generate summary:', error);
        } finally {
            setGeneratingNarrative(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center">
                    <RefreshCw className="w-8 h-8 animate-spin text-primary-500 mx-auto mb-4" />
                    <p className="text-gray-600">Loading portfolio data...</p>
                </div>
            </div>
        );
    }

    if (!kpis) {
        return (
            <div className="flex items-center justify-center h-full">
                <p className="text-gray-600">No data available</p>
            </div>
        );
    }

    return (
        <div className="p-8 space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Executive Command Centre</h1>
                    <p className="text-gray-600 mt-1">Portfolio energy performance overview</p>
                </div>
                <div className="flex items-center space-x-4">
                    <select
                        value={selectedPeriod}
                        onChange={(e) => setSelectedPeriod(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                        {periods.map((period) => (
                            <option key={period} value={period}>{period}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard
                    title="Energy Intensity"
                    value={`${kpis.avg_energy_intensity.toFixed(1)} kWh/m²`}
                    change={kpis.variance_to_benchmark_pct}
                    icon={Zap}
                    color="blue"
                />
                <KPICard
                    title="Total Emissions"
                    value={`${kpis.total_emissions_tonnes.toFixed(0)} tCO2e`}
                    icon={Cloud}
                    color="green"
                />
                <KPICard
                    title="Energy Cost"
                    value={`$${(kpis.total_cost / 1000).toFixed(0)}k`}
                    icon={DollarSign}
                    color="yellow"
                />
                <KPICard
                    title="Red Flag Assets"
                    value={kpis.red_asset_count.toString()}
                    icon={AlertTriangle}
                    color="red"
                    badge={`${kpis.active_program_count} programs active`}
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Energy Intensity Trend */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Energy Intensity Trend</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trends}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="period" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line
                                    type="monotone"
                                    dataKey="avg_energy_intensity"
                                    name="Intensity (kWh/m²)"
                                    stroke="#006442"
                                    strokeWidth={2}
                                    dot={{ r: 4 }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Emissions Trend */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Total Emissions Trend</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={trends}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="period" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar
                                    dataKey="total_emissions_tonnes"
                                    name="Emissions (tCO2e)"
                                    fill="#0ea5e9"
                                    radius={[4, 4, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* AI Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                        <Sparkles className="w-5 h-5 text-primary-500" />
                        <h2 className="text-lg font-semibold text-gray-900">AI Portfolio Summary</h2>
                    </div>
                    <button
                        onClick={generateSummary}
                        disabled={generatingNarrative}
                        className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                        {generatingNarrative ? (
                            <>
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                <span>Generating...</span>
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-4 h-4" />
                                <span>Generate Summary</span>
                            </>
                        )}
                    </button>
                </div>

                {summary ? (
                    <div className="prose max-w-none">
                        <p className="text-gray-700 whitespace-pre-wrap">{summary.narrative}</p>
                        <p className="text-xs text-gray-500 mt-4">
                            Generated at {new Date(summary.generated_at).toLocaleString()}
                        </p>
                    </div>
                ) : (
                    <p className="text-gray-500 italic">
                        Click "Generate Summary" to get an AI-powered analysis of your portfolio performance.
                    </p>
                )}
            </div>

            {/* Outlier Assets */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Worst Performing Assets</h2>
                    <p className="text-sm text-gray-600 mt-1">Assets with highest variance to benchmark</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Asset
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Type
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    State
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Intensity
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Variance
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Flags
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {outliers.map((asset) => (
                                <tr key={asset.asset_id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {asset.name}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {asset.type}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {asset.state}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {asset.kwh_per_m2.toFixed(1)} kWh/m²
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${asset.variance_to_benchmark_pct > 20 ? 'bg-red-100 text-red-800' :
                                            asset.variance_to_benchmark_pct > 10 ? 'bg-yellow-100 text-yellow-800' :
                                                'bg-green-100 text-green-800'
                                            }`}>
                                            {asset.variance_to_benchmark_pct > 0 ? '+' : ''}{asset.variance_to_benchmark_pct.toFixed(1)}%
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        <div className="flex flex-wrap gap-1">
                                            {asset.flags.map((flag: string) => (
                                                <span key={flag} className="badge badge-warning text-xs">
                                                    {flag}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <Link
                                            href={`/assets/${asset.asset_id}`}
                                            className="text-primary-600 hover:text-primary-900 font-medium"
                                        >
                                            Diagnose →
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function KPICard({
    title,
    value,
    change,
    icon: Icon,
    color,
    badge
}: {
    title: string;
    value: string;
    change?: number;
    icon: any;
    color: string;
    badge?: string;
}) {
    const colorClasses = {
        blue: 'bg-blue-50 text-blue-600',
        green: 'bg-primary-50 text-primary-600',
        yellow: 'bg-yellow-50 text-yellow-600',
        red: 'bg-red-50 text-red-600',
    }[color];

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 card-hover">
            <div className="flex items-center justify-between">
                <div className={`p-3 rounded-lg ${colorClasses}`}>
                    <Icon className="w-6 h-6" />
                </div>
                {change !== undefined && (
                    <div className={`flex items-center space-x-1 text-sm ${change > 0 ? 'text-red-600' : 'text-green-600'
                        }`}>
                        {change > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        <span>{Math.abs(change).toFixed(1)}%</span>
                    </div>
                )}
            </div>
            <div className="mt-4">
                <h3 className="text-sm font-medium text-gray-600">{title}</h3>
                <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
                {badge && (
                    <span className="inline-block mt-2 text-xs text-gray-500">{badge}</span>
                )}
            </div>
        </div>
    );
}
