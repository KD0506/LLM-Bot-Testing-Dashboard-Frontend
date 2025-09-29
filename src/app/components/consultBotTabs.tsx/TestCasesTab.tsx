'use client';

import React, { useEffect, useState } from 'react';
import { ConsultTestCase } from '@/types';

export default function ConsultTestCasesPage() {
  const [testCases, setTestCases] = useState<ConsultTestCase[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [selectedTestCase, setSelectedTestCase] = useState<ConsultTestCase | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showGroupDropdown, setShowGroupDropdown] = useState(false);
  const [selectedTestCases, setSelectedTestCases] = useState<Set<string>>(new Set());
  const [newTestCase, setNewTestCase] = useState({
    summary: '',
    description: '',
    example_conversation: '',
    groups: '',
  });

  useEffect(() => {
    fetchTestCases([]);
  }, []);

  const fetchTestCases = async (groups: string[]) => {
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/consult/get_test_cases`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groups })
      });

      const json = await res.json();
      if (json.success) {
        setTestCases(json.data);
      } else {
        setError('Failed to load test cases');
      }
    } catch (err) {
      setError('Server error');
    } finally {
      setLoading(false);
    }
  };

  const handleRun = async (groups: string[]) => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/consult/start_test_case_execution`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ selected_filters: { groups } })
    });

    const result = await response.json();
    alert(result.message);
  };

  const handleDelete = async (summary: string) => {
    const confirmed = window.confirm(`Are you sure you want to delete test case: ${summary}?`);
    if (!confirmed) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/consult/delete_test_case`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ summary })
      });

      const result = await res.json();
      if (result.success) {
        alert('Test case deleted successfully');
        fetchTestCases(selectedGroups);
      } else {
        alert(result.message || 'Failed to delete');
      }
    } catch (error) {
      alert('Server error while deleting test case');
    }
  };

  const handleSaveTestCase = async () => {
    const payload = {
      summary: newTestCase.summary,
      description: newTestCase.description,
      example_conversation: newTestCase.example_conversation
        .split('\n')
        .filter((line) => line.trim() !== ''),
      groups: newTestCase.groups.split(',').map((g) => g.trim()),
    };

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/consult/save_test_case`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await res.json();
      if (result.success) {
        setShowAddModal(false);
        setNewTestCase({ summary: '', description: '', example_conversation: '', groups: '' });
        fetchTestCases(selectedGroups);
        alert('Test case saved successfully');
      } else {
        alert('Failed to save test case');
      }
    } catch (error) {
      alert('Server error');
    }
  };

  const allGroups = [...new Set(testCases.flatMap(tc => tc.groups))];

  const toggleGroupSelection = (group: string) => {
    setSelectedGroups(prev => {
      const newSelectedGroups = prev.includes(group) 
        ? prev.filter(g => g !== group)
        : [...prev, group];
      
      // Auto-select test cases when group is selected
      if (!prev.includes(group)) {
        // Group is being added - select all test cases in this group
        const testCasesInGroup = testCases.filter(tc => tc.groups.includes(group));
        const newSelectedTestCases = new Set(selectedTestCases);
        testCasesInGroup.forEach(tc => newSelectedTestCases.add(tc.summary));
        setSelectedTestCases(newSelectedTestCases);
      } else {
        // Group is being removed - deselect all test cases in this group
        const testCasesInGroup = testCases.filter(tc => tc.groups.includes(group));
        const newSelectedTestCases = new Set(selectedTestCases);
        testCasesInGroup.forEach(tc => newSelectedTestCases.delete(tc.summary));
        setSelectedTestCases(newSelectedTestCases);
      }
      
      return newSelectedGroups;
    });
  };

  const clearAllFilters = () => {
    setSelectedGroups([]);
    setSelectedTestCases(new Set());
  };

  const toggleTestCaseSelection = (summary: string) => {
    setSelectedTestCases(prev => {
      const newSet = new Set(prev);
      if (newSet.has(summary)) {
        newSet.delete(summary);
      } else {
        newSet.add(summary);
      }
      return newSet;
    });
  };

  const handleRunSelected = async () => {
    if (selectedTestCases.size === 0) return;

    const selectedCases = testCases.filter(tc => selectedTestCases.has(tc.summary));
    const allGroups = [...new Set(selectedCases.flatMap(tc => tc.groups))];

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/consult/start_test_case_execution`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selected_filters: { groups: allGroups } })
      });

      const result = await response.json();
      alert(result.message);
      
      // Clear selection after running
      setSelectedTestCases(new Set());
    } catch (error) {
      alert('Error running selected test cases');
    }
  };

  useEffect(() => {
    fetchTestCases(selectedGroups);
  }, [selectedGroups]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900 mb-2">Test Cases</h1>
        
        {/* Controls */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
          <div className="flex items-center space-x-4">
            {/* Filter Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowGroupDropdown(!showGroupDropdown)}
                disabled={allGroups.length === 0}
                className={`flex items-center space-x-2 border rounded px-3 py-2 text-sm ${
                  allGroups.length === 0 
                    ? 'bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span>
                  {allGroups.length === 0 
                    ? 'No groups available' 
                    : `Filter (${selectedGroups.length})`
                  }
                </span>
              </button>
              
              {showGroupDropdown && allGroups.length > 0 && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowGroupDropdown(false)}
                  />
                  <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-gray-300 shadow-lg z-20 max-h-60 overflow-y-auto">
                    <div className="p-2">
                      {allGroups.map((group) => (
                        <label
                          key={group}
                          className="flex items-center space-x-2 p-2 hover:bg-gray-50 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedGroups.includes(group)}
                            onChange={() => toggleGroupSelection(group)}
                            className="w-4 h-4"
                          />
                          <span className="text-sm">{group}</span>
                          <span className="text-xs text-gray-500 ml-auto">
                            ({testCases.filter(tc => tc.groups.includes(group)).length})
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
            
            {/* Selected Filters */}
            {selectedGroups.length > 0 && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Filters:</span>
                {selectedGroups.map((group) => (
                  <span
                    key={group}
                    className="inline-flex items-center px-2 py-1 text-xs bg-gray-100 text-gray-800 border rounded"
                  >
                    {group}
                    <button
                      onClick={() => toggleGroupSelection(group)}
                      className="ml-1 text-gray-600 hover:text-gray-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
                <button
                  onClick={clearAllFilters}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleRunSelected}
              disabled={selectedTestCases.size === 0}
              className={`px-4 py-2 rounded text-sm ${
                selectedTestCases.size === 0
                  ? 'bg-green-100 text-green-500 hover:bg-green-50'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              Run Selected ({selectedTestCases.size})
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
            >
              Add Test Case
            </button>
          </div>
        </div>
      </div>

      {/* Loading/Error States */}
      {loading && <div className="text-center py-4">Loading test cases...</div>}
      {error && <div className="text-red-600 py-4">{error}</div>}

      {/* Test Cases Table */}
      {!loading && (
        <div className="border border-gray-300">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase w-12">
                  <input
                    type="checkbox"
                    checked={selectedTestCases.size === testCases.length && testCases.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedTestCases(new Set(testCases.map(tc => tc.summary)));
                      } else {
                        setSelectedTestCases(new Set());
                      }
                    }}
                    className="w-4 h-4"
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Title</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Groups</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {testCases.map((tc, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={selectedTestCases.has(tc.summary)}
                      onChange={() => toggleTestCaseSelection(tc.summary)}
                      className="w-4 h-4"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{tc.summary}</div>
                    <div className="text-sm text-gray-600">{tc.description}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {tc.groups.map((group, idx) => (
                        <span
                          key={idx}
                          className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
                        >
                          {group}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => setSelectedTestCase(tc)}
                        className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 min-w-[50px]"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleRun(tc.groups)}
                        className="text-xs px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 min-w-[50px]"
                      >
                        Run
                      </button>
                      <button
                        onClick={() => handleDelete(tc.summary)}
                        className="text-xs px-3 py-1.5 bg-red-600 text-white rounded hover:bg-red-700 min-w-[50px]"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {testCases.length === 0 && !loading && (
            <div className="text-center py-8 text-gray-500">
              No test cases found
            </div>
          )}
        </div>
      )}

      {/* View Test Case Modal */}
      {selectedTestCase && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white border w-full max-w-2xl max-h-[90vh] overflow-hidden">
            <div className="border-b px-4 py-3">
              <h3 className="text-lg font-medium">{selectedTestCase.summary}</h3>
            </div>
            <div className="p-4 overflow-y-auto max-h-[70vh]">
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Description</h4>
                <p className="text-gray-600">{selectedTestCase.description}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Example Conversation</h4>
                <pre className="text-xs bg-gray-50 p-3 border overflow-auto">
                  {JSON.stringify(selectedTestCase.example_conversation, null, 2)}
                </pre>
              </div>
            </div>
            <div className="border-t px-4 py-3 text-right">
              <button
                onClick={() => setSelectedTestCase(null)}
                className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Test Case Modal */}
      {showAddModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white border w-full max-w-2xl max-h-[90vh] overflow-hidden">
            <div className="border-b px-4 py-3">
              <h3 className="text-lg font-medium">Add New Test Case</h3>
            </div>
            <div className="p-4 space-y-4 overflow-y-auto max-h-[70vh]">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Summary</label>
                <input
                  type="text"
                  value={newTestCase.summary}
                  onChange={(e) => setNewTestCase({ ...newTestCase, summary: e.target.value })}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  placeholder="Enter test case summary..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newTestCase.description}
                  onChange={(e) => setNewTestCase({ ...newTestCase, description: e.target.value })}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  rows={3}
                  placeholder="Enter test case description..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Example Conversation</label>
                <textarea
                  value={newTestCase.example_conversation}
                  onChange={(e) => setNewTestCase({ ...newTestCase, example_conversation: e.target.value })}
                  className="w-full border border-gray-300 rounded px-3 py-2 font-mono text-sm"
                  rows={4}
                  placeholder="Enter example conversation (one per line)..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Groups</label>
                <input
                  type="text"
                  value={newTestCase.groups}
                  onChange={(e) => setNewTestCase({ ...newTestCase, groups: e.target.value })}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  placeholder="Enter groups (comma separated)..."
                />
              </div>
            </div>
            <div className="border-t px-4 py-3 text-right space-x-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveTestCase}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}