'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Scenario, Program, Measure, Asset } from '@/types';
import { FlaskConical, Plus, TrendingDown, DollarSign, Leaf, RefreshCw } from 'lucide-react';

export default function ScenariosPage() {
    const [scenarios, setScenarios] = useState<Scenario[]>([]);
    const [programs, setPrograms] = useState<Program[]>([]);
    const [measures, setMeasures] = useState<Measure[]>([]);
    const [assets, setAssets] = useState<Asset[]>([]);
    const [loading, setLoading] = useState(true);

    // Scenario builder state
    const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
    const [selectedMeasures, setSelectedMeasures] = useState<string[]>([]);
    const [creatingScenario, setCreatingScenario] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [scenariosData, programsData, measuresData, assetsData] = await Promise.all([
                api.getAllScenarios(),
                api.getAllPrograms(),
                api.getMeasures(),
                api.getAssets()
            ]);

            setScenarios(scenariosData);
            setPrograms(programsData);
            setMeasures(measuresData);
            setAssets(assetsData);
        } catch (error) {
            console.error('Failed to load data:', error);
        } finally {
            setLoading(false);
        }
    };

    const createScenario = async () => {
        if (selectedAssets.length === 0 || selectedMeasures.length === 0) {
            alert('Please select at least one asset and one measure');
            return;
        }

        try {
            setCreatingScenario(true);
            const scenario = await api.createScenario({
                scope_type: 'ASSETS',
                asset_ids: selectedAssets,
                measure_ids: selectedMeasures
            });

            setScenarios([scenario, ...scenarios]);
            setSelectedAssets([]);
            setSelectedMeasures([]);
            alert('Scenario created successfully!');
        } catch (error) {
            console.error('Failed to create scenario:', error);
            alert('Failed to create scenario');
        } finally {
            setCreatingScenario(false);
        }
    };

    const createProgram = async (scenarioId: string) => {
        const name = prompt('Enter program name:');
        if (!name) return;

        try {
            const program = await api.createProgram({ name, scenario_id: scenarioId });
            setPrograms([program, ...programs]);
            alert('Program created successfully!');
        } catch (error) {
            console.error('Failed to create program:', error);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <RefreshCw className="w-8 h-8 animate-spin text-primary-500" />
            </div>
        );
    }

    return (
        <div className="p-8 space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Scenario & Program Lab</h1>
                <p className="text-gray-600 mt-1">Model energy efficiency scenarios and manage programs</p>
            </div>

            {/* Scenario Builder */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center space-x-2 mb-6">
                    <FlaskConical className="w-5 h-5 text-primary-500" />
                    <h2 className="text-lg font-semibold text-gray-900">Scenario Builder</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Asset Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Assets ({selectedAssets.length} selected)
                        </label>
                        <div className="border border-gray-300 rounded-lg max-h-64 overflow-y-auto p-3 space-y-2">
                            {assets.map((asset) => (
                                <label key={asset.asset_id} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                                    <input
                                        type="checkbox"
                                        checked={selectedAssets.includes(asset.asset_id)}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                setSelectedAssets([...selectedAssets, asset.asset_id]);
                                            } else {
                                                setSelectedAssets(selectedAssets.filter(id => id !== asset.asset_id));
                                            }
                                        }}
                                        className="rounded text-primary-500 focus:ring-primary-500"
                                    />
                                    <span className="text-sm text-gray-700">{asset.name}</span>
                                    <span className="text-xs text-gray-500">({asset.type})</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Measure Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Measures ({selectedMeasures.length} selected)
                        </label>
                        <div className="border border-gray-300 rounded-lg max-h-64 overflow-y-auto p-3 space-y-2">
                            {measures.map((measure) => (
                                <label key={measure.measure_id} className="flex items-start space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                                    <input
                                        type="checkbox"
                                        checked={selectedMeasures.includes(measure.measure_id)}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                setSelectedMeasures([...selectedMeasures, measure.measure_id]);
                                            } else {
                                                setSelectedMeasures(selectedMeasures.filter(id => id !== measure.measure_id));
                                            }
                                        }}
                                        className="rounded text-primary-500 focus:ring-primary-500 mt-1"
                                    />
                                    <div className="flex-1">
                                        <div className="text-sm font-medium text-gray-900">{measure.name}</div>
                                        <div className="text-xs text-gray-500">
                                            {measure.category} • {(measure.default_saving_pct * 100).toFixed(0)}% savings
                                        </div>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-6">
                    <button
                        onClick={createScenario}
                        disabled={creatingScenario || selectedAssets.length === 0 || selectedMeasures.length === 0}
                        className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                        {creatingScenario ? (
                            <>
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                <span>Creating Scenario...</span>
                            </>
                        ) : (
                            <>
                                <Plus className="w-4 h-4" />
                                <span>Create Scenario</span>
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Scenarios List */}
            <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Scenarios</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {scenarios.map((scenario) => (
                        <ScenarioCard
                            key={scenario.scenario_id}
                            scenario={scenario}
                            onCreateProgram={() => createProgram(scenario.scenario_id)}
                        />
                    ))}
                </div>
                {scenarios.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                        <FlaskConical className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">No scenarios created yet</p>
                    </div>
                )}
            </div>

            {/* Programs List */}
            <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Programs</h2>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {programs.map((program) => (
                                <tr key={program.program_id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{program.name}</td>
                                    <td className="px-6 py-4">
                                        <span className={`badge ${getStatusColor(program.status)}`}>
                                            {program.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {new Date(program.created_at).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {programs.length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-600">No programs created yet</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function ScenarioCard({ scenario, onCreateProgram }: { scenario: Scenario; onCreateProgram: () => void }) {
    const energyReduction = ((scenario.baseline.energy_kwh - scenario.scenario.energy_kwh) / scenario.baseline.energy_kwh) * 100;
    const emissionsReduction = ((scenario.baseline.emissions_tonnes - scenario.scenario.emissions_tonnes) / scenario.baseline.emissions_tonnes) * 100;
    const costSavings = scenario.baseline.cost - scenario.scenario.cost;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-start justify-between mb-4">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                        {scenario.scope_type} Scenario
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                        {scenario.asset_ids.length} assets • {scenario.measure_ids.length} measures
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
                <div>
                    <div className="flex items-center space-x-1 text-sm text-gray-600 mb-1">
                        <TrendingDown className="w-4 h-4" />
                        <span>Energy</span>
                    </div>
                    <div className="text-lg font-bold text-green-600">
                        -{energyReduction.toFixed(1)}%
                    </div>
                </div>
                <div>
                    <div className="flex items-center space-x-1 text-sm text-gray-600 mb-1">
                        <Leaf className="w-4 h-4" />
                        <span>Emissions</span>
                    </div>
                    <div className="text-lg font-bold text-green-600">
                        -{emissionsReduction.toFixed(1)}%
                    </div>
                </div>
                <div>
                    <div className="flex items-center space-x-1 text-sm text-gray-600 mb-1">
                        <DollarSign className="w-4 h-4" />
                        <span>Savings</span>
                    </div>
                    <div className="text-lg font-bold text-green-600">
                        ${(costSavings / 1000).toFixed(0)}k
                    </div>
                </div>
            </div>

            <div className="border-t border-gray-200 pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                    <span className="text-gray-600">CAPEX:</span>
                    <span className="font-medium">${(scenario.scenario.capex / 1000).toFixed(0)}k</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-gray-600">Payback:</span>
                    <span className="font-medium">{scenario.scenario.payback_years?.toFixed(1) || 'N/A'} years</span>
                </div>
            </div>

            {scenario.narrative && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm text-gray-700">
                    {scenario.narrative.substring(0, 150)}...
                </div>
            )}

            <button
                onClick={onCreateProgram}
                className="mt-4 w-full px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 flex items-center justify-center space-x-2"
            >
                <Plus className="w-4 h-4" />
                <span>Create Program</span>
            </button>
        </div>
    );
}

function getStatusColor(status: string): string {
    const colors: Record<string, string> = {
        DRAFT: 'badge-neutral',
        UNDER_REVIEW: 'badge-info',
        APPROVED: 'badge-success',
        IN_DELIVERY: 'badge-warning',
        CLOSED: 'badge-neutral',
    };
    return colors[status] || 'badge-neutral';
}
