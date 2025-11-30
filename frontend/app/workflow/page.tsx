'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Task, EmailDraft } from '@/types';
import { Workflow, Mail, CheckSquare, Clock, AlertCircle } from 'lucide-react';
import clsx from 'clsx';

export default function WorkflowPage() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [emails, setEmails] = useState<EmailDraft[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedEmail, setSelectedEmail] = useState<EmailDraft | null>(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [tasksData, emailsData] = await Promise.all([
                api.getTasks(),
                api.getEmails()
            ]);

            setTasks(tasksData);
            setEmails(emailsData);
        } catch (error) {
            console.error('Failed to load data:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateTaskStatus = async (taskId: string, status: string) => {
        try {
            await api.updateTask(taskId, { status: status as any });
            await loadData();
        } catch (error) {
            console.error('Failed to update task:', error);
        }
    };

    const tasksByStatus = {
        BACKLOG: tasks.filter(t => t.status === 'BACKLOG'),
        IN_PROGRESS: tasks.filter(t => t.status === 'IN_PROGRESS'),
        WAITING_APPROVAL: tasks.filter(t => t.status === 'WAITING_APPROVAL'),
        DONE: tasks.filter(t => t.status === 'DONE'),
    };

    return (
        <div className="p-8 space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Workflow & Communications Hub</h1>
                <p className="text-gray-600 mt-1">Manage tasks and communications</p>
            </div>

            {/* Kanban Board */}
            <div>
                <div className="flex items-center space-x-2 mb-4">
                    <Workflow className="w-5 h-5 text-primary-500" />
                    <h2 className="text-lg font-semibold text-gray-900">Task Board</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <KanbanColumn
                        title="Backlog"
                        tasks={tasksByStatus.BACKLOG}
                        onUpdateStatus={updateTaskStatus}
                        color="gray"
                    />
                    <KanbanColumn
                        title="In Progress"
                        tasks={tasksByStatus.IN_PROGRESS}
                        onUpdateStatus={updateTaskStatus}
                        color="blue"
                    />
                    <KanbanColumn
                        title="Waiting Approval"
                        tasks={tasksByStatus.WAITING_APPROVAL}
                        onUpdateStatus={updateTaskStatus}
                        color="yellow"
                    />
                    <KanbanColumn
                        title="Done"
                        tasks={tasksByStatus.DONE}
                        onUpdateStatus={updateTaskStatus}
                        color="green"
                    />
                </div>
            </div>

            {/* Email Drafts */}
            <div>
                <div className="flex items-center space-x-2 mb-4">
                    <Mail className="w-5 h-5 text-primary-500" />
                    <h2 className="text-lg font-semibold text-gray-900">Email Drafts</h2>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Recipient</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Context</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {emails.map((email) => (
                                    <tr key={email.email_id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                            {email.subject}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {email.recipient_type.replace('_', ' ')}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {email.context_type}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {new Date(email.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <button
                                                onClick={() => setSelectedEmail(email)}
                                                className="text-primary-600 hover:text-primary-900 font-medium"
                                            >
                                                View →
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {emails.length === 0 && (
                        <div className="text-center py-12">
                            <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-600">No email drafts yet</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Email Modal */}
            {selectedEmail && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-900">Email Draft</h3>
                                <button
                                    onClick={() => setSelectedEmail(null)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">To:</label>
                                <div className="text-sm text-gray-900">{selectedEmail.recipient_type.replace('_', ' ')}</div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Subject:</label>
                                <div className="text-sm text-gray-900">{selectedEmail.subject}</div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Body:</label>
                                <div className="text-sm text-gray-900 whitespace-pre-wrap bg-gray-50 rounded p-4">
                                    {selectedEmail.body}
                                </div>
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
                            <button
                                onClick={() => setSelectedEmail(null)}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                            >
                                Close
                            </button>
                            <button
                                onClick={() => {
                                    navigator.clipboard.writeText(`To: ${selectedEmail.recipient_type}\nSubject: ${selectedEmail.subject}\n\n${selectedEmail.body}`);
                                    alert('Email copied to clipboard!');
                                }}
                                className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
                            >
                                Copy to Clipboard
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function KanbanColumn({
    title,
    tasks,
    onUpdateStatus,
    color
}: {
    title: string;
    tasks: Task[];
    onUpdateStatus: (taskId: string, status: string) => void;
    color: string;
}) {
    const headerColors = {
        gray: 'bg-gray-100 text-gray-700',
        blue: 'bg-blue-100 text-blue-700',
        yellow: 'bg-yellow-100 text-yellow-700',
        green: 'bg-green-100 text-green-700',
    }[color];

    return (
        <div className="bg-gray-50 rounded-lg p-4">
            <div className={clsx('px-3 py-2 rounded-lg mb-3', headerColors)}>
                <h3 className="font-semibold text-sm">{title}</h3>
                <span className="text-xs opacity-75">{tasks.length} tasks</span>
            </div>

            <div className="space-y-3">
                {tasks.map((task) => (
                    <div key={task.task_id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
                        <h4 className="font-medium text-sm text-gray-900 mb-1">{task.title}</h4>
                        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{task.description}</p>

                        <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-500">{task.owner_role}</span>
                            {task.due_date && (
                                <span className="flex items-center text-gray-500">
                                    <Clock className="w-3 h-3 mr-1" />
                                    {new Date(task.due_date).toLocaleDateString()}
                                </span>
                            )}
                        </div>

                        <select
                            value={task.status}
                            onChange={(e) => onUpdateStatus(task.task_id, e.target.value)}
                            className="mt-2 w-full text-xs px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
                        >
                            <option value="BACKLOG">Backlog</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="WAITING_APPROVAL">Waiting Approval</option>
                            <option value="DONE">Done</option>
                        </select>
                    </div>
                ))}
            </div>
        </div>
    );
}
