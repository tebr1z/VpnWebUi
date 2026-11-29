import React, { useEffect, useState, useCallback } from 'react';
import { apiService } from '../services/api';
import type { AbuseItem } from '../types/api';
import { getUserFriendlyMessage } from '../utils/errorHandler';
import { ErrorMessage } from '../components/ErrorMessage';

export const Abuse: React.FC = () => {
  const [items, setItems] = useState<AbuseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 50,
    totalCount: 0,
    totalPages: 1,
  });
  const [banningId, setBanningId] = useState<string | null>(null);
  const [unbanningId, setUnbanningId] = useState<string | null>(null);
  const [showBanModal, setShowBanModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<AbuseItem | null>(null);
  const [banDuration, setBanDuration] = useState('24h');
  const [banReason, setBanReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchAbuse = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getAbuse({
        page: pagination.page,
        limit: pagination.pageSize,
      });
      setItems(data.items || []);
      setPagination(data.pagination || pagination);
    } catch (err: any) {
      console.error('Failed to fetch abuse items:', err);
      setError(getUserFriendlyMessage(err));
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchAbuse();
  }, [fetchAbuse]);

  const handleBan = (item: AbuseItem) => {
    setSelectedItem(item);
    setBanDuration('24h');
    setBanReason('');
    setShowBanModal(true);
  };

  const handleConfirmBan = async () => {
    if (!selectedItem) return;

    try {
      setBanningId(selectedItem.id);
      await apiService.banAbuseItem(selectedItem.id, {
        duration: banDuration,
        reason: banReason || undefined,
      });
      setShowBanModal(false);
      setSelectedItem(null);
      await fetchAbuse();
    } catch (err: any) {
      setError(getUserFriendlyMessage(err));
    } finally {
      setBanningId(null);
    }
  };

  const handleUnban = async (item: AbuseItem) => {
    if (!confirm(`Unban ${item.identifier}?`)) return;
    try {
      setUnbanningId(item.id);
      await apiService.unbanAbuseItem(item.id);
      await fetchAbuse();
    } catch (err: any) {
      setError(getUserFriendlyMessage(err));
    } finally {
      setUnbanningId(null);
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'brute_force':
        return 'Brute Force';
      case 'multi_login':
        return 'Multi-Login';
      case 'quota_abuse':
        return 'Quota Abuse';
      case 'spam_email':
        return 'Spam Email';
      default:
        return type;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'ip':
        return 'IP Address';
      case 'email':
        return 'Email';
      case 'user':
        return 'User';
      default:
        return category;
    }
  };

  return (
    <div>
      {error && <ErrorMessage message={error} onDismiss={() => setError(null)} />}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Abuse Reports</h1>
          <p className="text-sm text-gray-500 mt-1">Suspicious activities and security violations</p>
        </div>
        <span className="text-gray-500">
          Total: {pagination.totalCount} | Page {pagination.page} of {pagination.totalPages}
        </span>
      </div>

      {/* Abuse Items Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Identifier
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Count
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Severity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Occurrence
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                          {getTypeLabel(item.type)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getCategoryLabel(item.category)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                        {item.identifier.length > 30 ? `${item.identifier.substring(0, 30)}...` : item.identifier}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.userEmail || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.count}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${getSeverityColor(item.severity)}`}>
                          {item.severity.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(item.lastOccurrence).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {item.banned ? (
                          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                            Banned
                            {item.banUntil && (
                              <span className="block text-xs mt-1">
                                Until: {new Date(item.banUntil).toLocaleString()}
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {!item.banned && (
                          <button
                            onClick={() => handleBan(item)}
                            disabled={banningId === item.id}
                            className="text-red-600 hover:text-red-900 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {banningId === item.id ? 'Banning...' : 'Ban'}
                          </button>
                        )}
                        {item.banned && (
                          <button
                            onClick={() => handleUnban(item)}
                            disabled={unbanningId === item.id}
                            className="text-emerald-600 hover:text-emerald-900 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {unbanningId === item.id ? 'Unbanning...' : 'Unban'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {items.length === 0 && !loading && (
              <div className="text-center py-12">
                <p className="text-gray-500">No abuse items found.</p>
              </div>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="bg-gray-50 px-6 py-4 flex items-center justify-between">
                <button
                  onClick={() => setPagination((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                  disabled={pagination.page === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-700">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  onClick={() => setPagination((prev) => ({ ...prev, page: Math.min(pagination.totalPages, prev.page + 1) }))}
                  disabled={pagination.page === pagination.totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Ban Modal */}
      {showBanModal && selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Ban Abuse Item</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="text-sm text-gray-500 mb-2">
                  Type: <span className="font-semibold text-gray-900">{getTypeLabel(selectedItem.type)}</span>
                </p>
                <p className="text-sm text-gray-500 mb-2">
                  Identifier: <span className="font-mono text-gray-900">{selectedItem.identifier}</span>
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ban Duration</label>
                <select
                  value={banDuration}
                  onChange={(e) => setBanDuration(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Permanent</option>
                  <option value="15m">15 minutes</option>
                  <option value="1h">1 hour</option>
                  <option value="24h">24 hours</option>
                  <option value="7d">7 days</option>
                  <option value="30d">30 days</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Reason (optional)</label>
                <textarea
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  rows={3}
                  placeholder="Ban reason..."
                />
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowBanModal(false);
                  setSelectedItem(null);
                }}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmBan}
                disabled={banningId === selectedItem.id}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {banningId === selectedItem.id ? 'Banning...' : 'Confirm Ban'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
