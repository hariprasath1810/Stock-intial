'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Building2,
    FlaskConical,
    FileText,
    Workflow,
    Zap
} from 'lucide-react';
import clsx from 'clsx';

const navigation = [
    { name: 'Executive Command Centre', href: '/', icon: LayoutDashboard },
    { name: 'Asset Cockpit', href: '/assets', icon: Building2 },
    { name: 'Scenario & Program Lab', href: '/scenarios', icon: FlaskConical },
    { name: 'Policy & Governance', href: '/policy', icon: FileText },
    { name: 'Workflow & Comms', href: '/workflow', icon: Workflow },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
            {/* Logo */}
            <div className="p-6 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                    <div className="bg-stockland-green p-2 rounded-lg">
                        <Zap className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-gray-900">Energy Advisor</h1>
                        <p className="text-xs text-gray-600">Stockland</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1">
                {navigation.map((item) => {
                    const isActive = pathname === item.href ||
                        (item.href !== '/' && pathname.startsWith(item.href));

                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={clsx(
                                'flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors',
                                isActive
                                    ? 'bg-stockland-green text-white'
                                    : 'text-gray-700 hover:bg-gray-100 hover:text-stockland-green'
                            )}
                        >
                            <item.icon className="w-5 h-5" />
                            <span className="text-sm font-medium">{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200">
                <div className="text-xs text-gray-600">
                    <p>Powered by Gemini 2.5 Flash</p>
                    <p className="mt-1">© 2025 Stockland</p>
                </div>
            </div>
        </div>
    );
}
