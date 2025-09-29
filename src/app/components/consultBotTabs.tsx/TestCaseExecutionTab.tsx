// src/app/execution/page.tsx

'use client';

import React, { useEffect, useState } from 'react';

interface ExecutionTask {
  _id: string;
  selected_filters?: {
    groups: string[];
  };
  status: 'pending' | 'started' | 'in_progress' | 'completed';
  result?: {
    summary?: {
      success: number;
      failed: number;
    };
    overview?: string;
  };
  cAt?: string;
  uAt?: string;
}

export default function ExecutionTasksPage() {
  const [tasks, setTasks] = useState<ExecutionTask[]>([]);
  const [selectedTask, setSelectedTask] = useState<ExecutionTask | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshingTasks, setRefreshingTasks] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/consult/get_test_case_executions`, {
        method: 'POST',
      });
      const json = await res.json();
      if (json.success) {
        setTasks(json.data);
      } else {
        setError('Failed to fetch execution tasks');
      }
    } catch (err) {
      setError('Server error');
    } finally {
      setLoading(false);
    }
  };

  const refreshSingleTask = async (taskId: string) => {
    setRefreshingTasks(prev => new Set(prev).add(taskId));
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/consult/get_test_case_executions`, {
        method: 'POST',
      });
      const json = await res.json();
      if (json.success) {
        // Update only this specific task
        const updatedTask = json.data.find((task: ExecutionTask) => task._id === taskId);
        if (updatedTask) {
          setTasks(prev => prev.map(task => 
            task._id === taskId ? updatedTask : task
          ));
        }
      }
    } catch (err) {
      console.error('Failed to refresh task:', err);
    } finally {
      setRefreshingTasks(prev => {
        const newSet = new Set(prev);
        newSet.delete(taskId);
        return newSet;
      });
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded border">Completed</span>;
      case 'in_progress':
        return <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded border">In Progress</span>;
      case 'started':
        return <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded border">Started</span>;
      case 'pending':
        return <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded border">Pending</span>;
      default:
        return <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded border">{status}</span>;
    }
  };

  const formatDateTime = (dateString?: string) => {
    if (!dateString) return '—';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
    } catch {
      return '—';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-xl font-semibold text-gray-900 mb-1">Test Execution Tasks</h1>
            <p className="text-sm text-gray-600">{tasks.length} task{tasks.length !== 1 ? 's' : ''} found</p>
          </div>
          <button
            onClick={fetchTasks}
            disabled={loading}
            className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && <div className="text-red-600 py-4">{error}</div>}

      {/* Execution Tasks Table */}
      <div className="border border-gray-300">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Task ID</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Groups</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Results</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Created</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {tasks.map((task, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <code className="text-xs bg-gray-100 px-2 py-1 rounded border">
                    {task._id}
                  </code>
                </td>
                <td className="px-4 py-3">
                  {task.selected_filters?.groups?.length ? (
                    <div className="flex flex-wrap gap-1">
                      {task.selected_filters.groups.map((group, idx) => (
                        <span
                          key={idx}
                          className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
                        >
                          {group}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {getStatusBadge(task.status)}
                </td>
                <td className="px-4 py-3">
                  {task.result?.summary ? (
                    <div className="text-sm">
                      <span className="text-green-600">✓ {task.result.summary.success}</span>
                      {' '}
                      <span className="text-red-600">✗ {task.result.summary.failed}</span>
                    </div>
                  ) : (
                    <span className="text-gray-400 text-sm">No results</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-gray-600">
                    {formatDateTime(task.cAt || task.uAt)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => refreshSingleTask(task._id)}
                      disabled={refreshingTasks.has(task._id)}
                      className="text-xs px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 min-w-[60px] disabled:opacity-50"
                    >
                      {refreshingTasks.has(task._id) ? '...' : 'Refresh'}
                    </button>
                    <button
                      onClick={() => setSelectedTask(task)}
                      className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 min-w-[80px]"
                    >
                      View Details
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {tasks.length === 0 && !loading && (
          <div className="text-center py-8 text-gray-500">
            No execution tasks found
          </div>
        )}
      </div>

      {/* Task Details Modal */}
      {selectedTask && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white border w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="border-b px-4 py-3">
              <h3 className="text-lg font-medium">Task Details</h3>
            </div>
            <div className="p-4 overflow-y-auto max-h-[70vh]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Task ID</label>
                  <code className="block text-sm bg-gray-100 px-3 py-2 rounded border">
                    {selectedTask._id}
                  </code>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <div>{getStatusBadge(selectedTask.status)}</div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Groups</label>
                  <div className="text-sm">
                    {selectedTask.selected_filters?.groups?.join(', ') || 'No groups specified'}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Created</label>
                  <div className="text-sm text-gray-600">
                    {formatDateTime(selectedTask.cAt || selectedTask.uAt)}
                  </div>
                </div>
                
                {selectedTask.result?.summary && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Results</label>
                    <div className="text-sm">
                      <div className="text-green-600">Passed: {selectedTask.result.summary.success}</div>
                      <div className="text-red-600">Failed: {selectedTask.result.summary.failed}</div>
                    </div>
                  </div>
                )}
              </div>

              {selectedTask.result?.overview && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Detailed Overview</label>
                  <pre className="bg-gray-50 text-xs p-3 border overflow-auto max-h-80 whitespace-pre-wrap">
                    {JSON.stringify(selectedTask.result.overview, null, 2)}
                  </pre>
                </div>
              )}
            </div>
            <div className="border-t px-4 py-3 text-right">
              <button
                onClick={() => setSelectedTask(null)}
                className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}