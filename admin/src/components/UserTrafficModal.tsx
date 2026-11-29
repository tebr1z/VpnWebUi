import React, { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import type { UserTrafficDetail } from '../types/api';

interface UserTrafficModalProps {
  userId: string;
  userEmail: string;
  isOpen: boolean;
  onClose: () => void;
}

const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const formatDuration = (seconds: number | null): string => {
  if (seconds === null) return 'Active';
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
};

export const UserTrafficModal: React.FC<UserTrafficModalProps> = ({
  userId,
  userEmail,
  isOpen,
  onClose,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState<UserTrafficDetail | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (isOpen && userId) {
      fetchTrafficData();
    }
  }, [isOpen, userId, startDate, endDate]);

  const fetchTrafficData = async () => {
    try {
      setLoading(true);
      setError('');
      const params: any = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await apiService.getUserTraffic(userId, params);
      setData(response as any);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch traffic data');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Traffic & Quota Details</h2>
              <p className="text-sm text-gray-500 mt-1">{userEmail}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Date Filters */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
            </div>
          ) : data ? (
            <>
              {/* Statistics */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Statistics</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500">Total Connections</p>
                    <p className="text-2xl font-bold text-gray-900">{data.statistics.totalConnections}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500">Active Connections</p>
                    <p className="text-2xl font-bold text-primary-600">{data.statistics.activeConnections}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500">Total Data Used</p>
                    <p className="text-2xl font-bold text-gray-900">{formatBytes(data.statistics.totalDataUsed)}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500">Multi-Login Limit</p>
                    <p className="text-2xl font-bold text-gray-900">{data.user.multiLoginLimit}</p>
                  </div>
                </div>
              </div>

              {/* Quota Usage */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quota Usage</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-500">Monthly Quota</span>
                      <span className="text-gray-900 font-medium">
                        {formatBytes(data.statistics.quotaUsage.monthly.used)} / {formatBytes(data.statistics.quotaUsage.monthly.limit)}
                        {' '}({data.statistics.quotaUsage.monthly.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full ${
                          parseFloat(data.statistics.quotaUsage.monthly.percentage) < 50
                            ? 'bg-green-500'
                            : parseFloat(data.statistics.quotaUsage.monthly.percentage) < 80
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(parseFloat(data.statistics.quotaUsage.monthly.percentage), 100)}%` }}
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-500">Daily Quota</span>
                      <span className="text-gray-900 font-medium">
                        {formatBytes(data.statistics.quotaUsage.daily.used)} / {formatBytes(data.statistics.quotaUsage.daily.limit)}
                        {' '}({data.statistics.quotaUsage.daily.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full ${
                          parseFloat(data.statistics.quotaUsage.daily.percentage) < 50
                            ? 'bg-green-500'
                            : parseFloat(data.statistics.quotaUsage.daily.percentage) < 80
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(parseFloat(data.statistics.quotaUsage.daily.percentage), 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Connection History */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Connection History</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Server</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Protocol</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Connected</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data Used</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {data.connections.map((conn) => (
                        <tr key={conn.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {conn.server ? `${conn.server.country} - ${conn.server.city}` : conn.country}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                              {conn.protocol}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {new Date(conn.connectedAt).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {formatDuration(conn.duration)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {formatBytes(conn.dataUsed)}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span
                              className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                conn.active
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {conn.active ? 'Active' : 'Disconnected'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-lg transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
