'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import type { Asset } from '@/types';
import { Building2, Search, Filter } from 'lucide-react';

export default function AssetsPage() {
    const [assets, setAssets] = useState<Asset[]>([]);
    const [filteredAssets, setFilteredAssets] = useState<Asset[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState<string>('ALL');
    const [stateFilter, setStateFilter] = useState<string>('ALL');
    const [flagsOnly, setFlagsOnly] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAssets();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [assets, searchTerm, typeFilter, stateFilter, flagsOnly]);

    const loadAssets = async () => {
        try {
            setLoading(true);
            const data = await api.getAssets();
            setAssets(data);
        } catch (error) {
            console.error('Failed to load assets:', error);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = assets;

        if (searchTerm) {
            filtered = filtered.filter(a =>
                a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                a.asset_id.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (typeFilter !== 'ALL') {
            filtered = filtered.filter(a => a.type === typeFilter);
        }

        if (stateFilter !== 'ALL') {
            filtered = filtered.filter(a => a.state === stateFilter);
        }

        if (flagsOnly) {
            filtered = filtered.filter(a => a.flags.length > 0);
        }

        setFilteredAssets(filtered);
    };

    return (
        <div className="p-8 space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Asset Cockpit</h1>
                <p className="text-gray-600 mt-1">Manage and diagnose individual assets</p>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search assets..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                    </div>

                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                        <option value="ALL">All Types</option>
                        <option value="RETAIL">Retail</option>
                        <option value="OFFICE">Office</option>
                        <option value="LOGISTICS">Logistics</option>
                    </select>

                    <select
                        value={stateFilter}
                        onChange={(e) => setStateFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                        <option value="ALL">All States</option>
                        <option value="NSW">NSW</option>
                        <option value="VIC">VIC</option>
                        <option value="QLD">QLD</option>
                        <option value="SA">SA</option>
                        <option value="WA">WA</option>
                        <option value="TAS">TAS</option>
                    </select>

                    <label className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                        <input
                            type="checkbox"
                            checked={flagsOnly}
                            onChange={(e) => setFlagsOnly(e.target.checked)}
                            className="rounded text-primary-500 focus:ring-primary-500"
                        />
                        <span className="text-sm text-gray-700">Issues only</span>
                    </label>
                </div>
            </div>

            {/* Assets Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAssets.map((asset) => (
                    <Link
                        key={asset.asset_id}
                        href={`/assets/${asset.asset_id}`}
                        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 card-hover"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="bg-primary-50 p-3 rounded-lg">
                                <Building2 className="w-6 h-6 text-primary-600" />
                            </div>
                            <span className="badge badge-info">{asset.type}</span>
                        </div>

                        <h3 className="text-lg font-semibold text-gray-900 mb-2">{asset.name}</h3>

                        <div className="space-y-2 text-sm text-gray-600 mb-4">
                            <div className="flex justify-between">
                                <span>State:</span>
                                <span className="font-medium">{asset.state}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Size:</span>
                                <span className="font-medium">{asset.size_m2.toLocaleString()} m²</span>
                            </div>
                            <div className="flex justify-between">
                                <span>NABERS:</span>
                                <span className="font-medium">
                                    {asset.nabers_rating_actual?.toFixed(1) || 'N/A'} / {asset.nabers_rating_target?.toFixed(1) || 'N/A'}
                                </span>
                            </div>
                        </div>

                        {asset.flags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                                {asset.flags.map((flag) => (
                                    <span key={flag} className="badge badge-warning text-xs">
                                        {flag}
                                    </span>
                                ))}
                            </div>
                        )}

                        {asset.flags.length === 0 && (
                            <div className="text-sm text-green-600 font-medium">
                                ✓ Performing well
                            </div>
                        )}
                    </Link>
                ))}
            </div>

            {filteredAssets.length === 0 && (
                <div className="text-center py-12">
                    <Filter className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No assets match your filters</p>
                </div>
            )}
        </div>
    );
}
