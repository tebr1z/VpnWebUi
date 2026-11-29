import React, { useState, useEffect } from 'react';
import type { User } from '../types/api';
import { apiService } from '../services/api';

interface UserDetailModalProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

export const UserDetailModal: React.FC<UserDetailModalProps> = ({
  user,
  isOpen,
  onClose,
  onUpdate,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [multiLoginLimit, setMultiLoginLimit] = useState<number>(user?.multiLoginLimit || 3);
  const [premiumStartAt, setPremiumStartAt] = useState<string>('');
  const [premiumEndAt, setPremiumEndAt] = useState<string>('');

  // Update multiLoginLimit when user changes
  useEffect(() => {
    if (user?.multiLoginLimit !== undefined) {
      setMultiLoginLimit(user.multiLoginLimit);
    }
    const toInputDate = (value?: string | Date | null): string => {
      if (!value) return '';
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return '';
      return date.toISOString().slice(0, 10);
    };
    setPremiumStartAt(toInputDate(user?.premiumStartAt || null));
    setPremiumEndAt(toInputDate(user?.premiumEndAt || null));
  }, [user]);

  if (!isOpen || !user) return null;

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleBan = async () => {
    if (!confirm(`Are you sure you want to ban ${user.email}?`)) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await apiService.banUser(user.id, '7d', 'Banned by admin');
      setSuccess('User banned successfully');
      setTimeout(() => {
        onUpdate();
        onClose();
      }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to ban user');
    } finally {
      setLoading(false);
    }
  };

  const handleUnban = async () => {
    if (!confirm(`Are you sure you want to unban ${user.email}?`)) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await apiService.unbanUser(user.id);
      setSuccess('User unbanned successfully');
      setTimeout(() => {
        onUpdate();
        onClose();
      }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to unban user');
    } finally {
      setLoading(false);
    }
  };

  const handleResetQuota = async () => {
    if (!confirm(`Are you sure you want to reset quota for ${user.email}?`)) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await apiService.updateUser(user.id, { resetQuota: true });
      setSuccess('Quota reset successfully');
      setTimeout(() => {
        onUpdate();
        onClose();
      }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reset quota');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMultiLoginLimit = async () => {
    if (multiLoginLimit < 1) {
      setError('Multi-login limit must be at least 1');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await apiService.updateUser(user.id, { multiLoginLimit });
      setSuccess('Multi-login limit updated successfully');
      setTimeout(() => {
        onUpdate();
        onClose();
      }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update multi-login limit');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnectUser = async () => {
    if (!confirm(`Disconnect active connections for ${user.email}?`)) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await apiService.adminDisconnect({ userId: user.id });
      if (!result.success) {
        throw new Error(result.message || 'Failed to disconnect user');
      }
      setSuccess('User disconnected successfully');
      setTimeout(() => {
        onUpdate();
      }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to disconnect user');
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePremium = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (!user.premium) {
        if (!premiumStartAt || !premiumEndAt) {
          setError('Set premium start and end dates first');
          return;
        }
        await apiService.updateUser(user.id, {
          premium: true,
          premiumStartAt,
          premiumEndAt
        });
        setSuccess('User upgraded to Premium successfully');
      } else {
        await apiService.updateUser(user.id, { premium: false });
        setSuccess('User downgraded to Free successfully');
      }
      setTimeout(() => {
        onUpdate();
      }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update user plan');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePremiumDates = async () => {
    setError('');
    setSuccess('');

    if (!premiumStartAt || !premiumEndAt) {
      setError('Start and end dates are required');
      return;
    }

    setLoading(true);
    try {
      await apiService.updateUser(user.id, {
        premium: true,
        premiumStartAt,
        premiumEndAt
      });
      setSuccess('Premium dates updated successfully');
      setTimeout(() => {
        onUpdate();
      }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update premium dates');
    } finally {
      setLoading(false);
    }
  };

  const usagePercent = user.dataLimit > 0
    ? ((user.dataUsed / user.dataLimit) * 100).toFixed(1)
    : '0';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">User Details</h2>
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

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
              {success}
            </div>
          )}

          {/* User Info */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">User Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                <p className="text-gray-900">{user.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                <span
                  className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    user.emailVerified
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {user.emailVerified ? 'Verified' : 'Unverified'}
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Plan</label>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      user.premium
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {user.premium ? 'Premium' : 'Free'}
                  </span>
                  <button
                    onClick={handleTogglePremium}
                    disabled={loading}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed ${
                      user.premium
                        ? 'bg-gray-500 hover:bg-gray-600 text-white'
                        : 'bg-purple-500 hover:bg-purple-600 text-white'
                    }`}
                  >
                    {loading ? '...' : user.premium ? 'Downgrade to Free' : 'Upgrade to Premium'}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Premium Start</label>
                <p className="text-gray-900">{premiumStartAt || '-'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Premium End</label>
                <p className="text-gray-900">{premiumEndAt || '-'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Active Connections</label>
                <p className="text-gray-900">{user.activeConnections || 0}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Ban Status</label>
                <span
                  className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    user.isBanned
                      ? 'bg-red-100 text-red-800'
                      : 'bg-green-100 text-green-800'
                  }`}
                >
                  {user.isBanned ? 'Banned' : 'Active'}
                </span>
              </div>
              {user.isBanned && user.banUntil && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Ban Until</label>
                  <p className="text-gray-900">{new Date(user.banUntil).toLocaleString()}</p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Multi-Login Limit</label>
                <p className="text-gray-900">{user.multiLoginLimit || 3}</p>
              </div>
            </div>
          </div>

          {/* Premium Period */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Premium Period</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-2">Start Date</label>
                <input
                  type="date"
                  value={premiumStartAt}
                  onChange={(e) => setPremiumStartAt(e.target.value)}
                  disabled={loading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-2">End Date</label>
                <input
                  type="date"
                  value={premiumEndAt}
                  onChange={(e) => setPremiumEndAt(e.target.value)}
                  disabled={loading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>
              <button
                onClick={handleUpdatePremiumDates}
                disabled={loading}
                className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Saving...' : 'Save Premium Dates'}
              </button>
            </div>
          </div>

          {/* Multi-Login Limit */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Multi-Login Limit</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-2">
                  Maximum simultaneous connections
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={multiLoginLimit}
                    onChange={(e) => setMultiLoginLimit(parseInt(e.target.value) || 1)}
                    disabled={loading}
                    className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  />
                  <button
                    onClick={handleUpdateMultiLoginLimit}
                    disabled={loading || multiLoginLimit === (user.multiLoginLimit || 3)}
                    className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Updating...' : 'Update Limit'}
                  </button>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Current: {user.multiLoginLimit || 3} connections | Active: {user.activeConnections || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Quota Info */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quota Information</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-500">Data Used</span>
                  <span className="text-gray-900 font-medium">{formatBytes(user.dataUsed)}</span>
                </div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-500">Data Limit</span>
                  <span className="text-gray-900 font-medium">{formatBytes(user.dataLimit)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      parseFloat(usagePercent) < 50
                        ? 'bg-green-500'
                        : parseFloat(usagePercent) < 80
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(parseFloat(usagePercent), 100)}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-500 mt-1">{usagePercent}% used</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {user.isBanned ? (
                <button
                  onClick={handleUnban}
                  disabled={loading}
                  className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Processing...' : 'Unban User'}
                </button>
              ) : (
                <button
                  onClick={handleBan}
                  disabled={loading}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Processing...' : 'Ban User'}
                </button>
              )}

              <button
                onClick={handleResetQuota}
                disabled={loading}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Processing...' : 'Reset Quota'}
              </button>

              {user.activeConnections ? (
                <button
                  onClick={handleDisconnectUser}
                  disabled={loading}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Processing...' : 'Disconnect User'}
                </button>
              ) : null}
            </div>
          </div>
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
