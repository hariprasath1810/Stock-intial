'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import type { PolicyQueryResponse } from '@/types';
import { FileText, Send, Sparkles, RefreshCw, BookOpen } from 'lucide-react';

export default function PolicyPage() {
    const [query, setQuery] = useState('');
    const [response, setResponse] = useState<PolicyQueryResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState<Array<{ query: string; response: PolicyQueryResponse }>>([]);

    const sampleQueries = [
        "What are Stockland's net zero emissions targets?",
        "What governance approvals are required for a $1M CAPEX project?",
        "What are the requirements for tenant engagement in energy programs?",
        "What is Stockland's commitment to Indigenous businesses?",
        "What modern slavery compliance steps are required for suppliers?",
    ];

    const handleQuery = async () => {
        if (!query.trim()) return;

        try {
            setLoading(true);
            const result = await api.queryPolicy(query);
            setResponse(result);
            setHistory([{ query, response: result }, ...history]);
            setQuery('');
        } catch (error) {
            console.error('Failed to query policy:', error);
            alert('Failed to query policy documents');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Policy & Governance Brain</h1>
                    <p className="text-gray-600 mt-1">AI-powered Q&A over Stockland ESG policies</p>
                </div>
                <button
                    onClick={async () => {
                        if (confirm('This will rebuild the knowledge base from all PDF documents. Continue?')) {
                            try {
                                setLoading(true);
                                await api.rebuildRagIndex();
                                alert('Knowledge base rebuilt successfully!');
                            } catch (error) {
                                console.error('Failed to rebuild index:', error);
                                alert('Failed to rebuild knowledge base');
                            } finally {
                                setLoading(false);
                            }
                        }
                    }}
                    disabled={loading}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 flex items-center space-x-2"
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    <span>Refresh Knowledge Base</span>
                </button>
            </div>

            {/* Query Interface */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center space-x-2 mb-4">
                    <Sparkles className="w-5 h-5 text-primary-500" />
                    <h2 className="text-lg font-semibold text-gray-900">Ask a Question</h2>
                </div>

                <div className="space-y-4">
                    <div className="flex space-x-2">
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleQuery()}
                            placeholder="Ask about policies, governance, targets, or compliance..."
                            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                        <button
                            onClick={handleQuery}
                            disabled={loading || !query.trim()}
                            className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                        >
                            {loading ? (
                                <>
                                    <RefreshCw className="w-4 h-4 animate-spin" />
                                    <span>Searching...</span>
                                </>
                            ) : (
                                <>
                                    <Send className="w-4 h-4" />
                                    <span>Ask</span>
                                </>
                            )}
                        </button>
                    </div>

                    {/* Sample Queries */}
                    <div>
                        <p className="text-sm text-gray-600 mb-2">Try these questions:</p>
                        <div className="flex flex-wrap gap-2">
                            {sampleQueries.map((sample, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setQuery(sample)}
                                    className="text-xs px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200"
                                >
                                    {sample}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Current Response */}
                {response && (
                    <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-start space-x-3">
                            <FileText className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                                <h3 className="font-semibold text-blue-900 mb-2">Answer</h3>
                                <p className="text-blue-800 whitespace-pre-wrap">{response.answer}</p>

                                {response.sources.length > 0 && (
                                    <div className="mt-4">
                                        <h4 className="text-sm font-semibold text-blue-900 mb-2">Sources:</h4>
                                        <div className="space-y-2">
                                            {response.sources.map((source, idx) => (
                                                <div key={idx} className="text-sm bg-white rounded p-3">
                                                    <div className="font-medium text-blue-900 mb-1">
                                                        {source.doc_id.replace(/_/g, ' ')}
                                                        {source.page && ` (Page ${source.page})`}
                                                    </div>
                                                    <p className="text-gray-600 text-xs">{source.snippet}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Query History */}
            {history.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center space-x-2 mb-4">
                        <BookOpen className="w-5 h-5 text-gray-600" />
                        <h2 className="text-lg font-semibold text-gray-900">Query History</h2>
                    </div>

                    <div className="space-y-4">
                        {history.map((item, idx) => (
                            <div key={idx} className="border-b border-gray-200 pb-4 last:border-0">
                                <div className="font-medium text-gray-900 mb-2">Q: {item.query}</div>
                                <div className="text-sm text-gray-700 bg-gray-50 rounded p-3">
                                    {item.response.answer.substring(0, 200)}...
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Policy Documents Info */}
            <div className="bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl border border-primary-200 p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Available Policy Documents</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                        <span>Climate Transition Action Plan</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                        <span>Environmental Policy</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                        <span>Governance Management Approach</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                        <span>Social Management Approach</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                        <span>Reconciliation Action Plan</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                        <span>Modern Slavery Statement</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
