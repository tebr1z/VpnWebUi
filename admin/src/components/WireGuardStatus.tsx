import React, { useEffect, useState } from 'react';
import { getWireGuardStatus, type WireGuardStatus as WireGuardStatusData } from '../services/api';

export const WireGuardStatus: React.FC = () => {
  const [status, setStatus] = useState<WireGuardStatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState('');
  const [testResult, setTestResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchStatus = async () => {
    try {
      setError('');
      const data = await getWireGuardStatus();
      setStatus(data);
    } catch (err: any) {
      console.error('Failed to fetch WireGuard status:', err);
      setError(err.response?.data?.message || 'Failed to fetch WireGuard status');
      // Set default down status on error
      setStatus({
        success: false,
        status: 'down',
        interface: 'wg0',
        port: null,
        peers: 0,
        lastHandshake: null,
        error: err.message
      });
    } finally {
      setLoading(false);
    }
  };

  const testWireGuard = async () => {
    setTesting(true);
    setTestResult(null);

    try {
      const data = await getWireGuardStatus();

      if (data.status === 'up') {
        setTestResult({
          type: 'success',
          message: `WireGuard is running! Port: ${data.port || 'N/A'}, Peers: ${data.peers}`
        });
        setStatus(data);
      } else {
        setTestResult({
          type: 'error',
          message: 'WireGuard interface is down. Please check the service status.'
        });
        setStatus(data);
      }
    } catch (err: any) {
      console.error('WireGuard test failed:', err);
      setTestResult({
        type: 'error',
        message: err.response?.data?.message || 'Failed to test WireGuard connection'
      });
    } finally {
      setTesting(false);

      // Auto-hide alert after 5 seconds
      setTimeout(() => {
        setTestResult(null);
      }, 5000);
    }
  };

  useEffect(() => {
    fetchStatus();

    // Auto-refresh every 10 seconds
    const interval = setInterval(() => {
      fetchStatus();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-8 bg-gray-200 rounded w-1/6 mb-4"></div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  const isOnline = status?.status === 'up';
  const statusColor = isOnline ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  const statusText = isOnline ? 'Online' : 'Offline';

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">WireGuard Status</h2>
        <div className="flex gap-2">
          <button
            onClick={fetchStatus}
            className="text-primary-600 hover:text-primary-800 text-sm font-medium px-3 py-1 rounded transition"
            disabled={loading}
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            onClick={testWireGuard}
            disabled={testing || loading}
            className="px-4 py-1.5 bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {testing ? (
              <>
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Testing...
              </>
            ) : (
              'Test WireGuard'
            )}
          </button>
        </div>
      </div>

      {status?.status === 'down' && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <svg
              className="h-5 w-5 text-red-400 mr-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div>
              <p className="text-sm font-medium text-red-800">
                WireGuard interface is down
              </p>
              {status.error && (
                <p className="text-xs text-red-600 mt-1">{status.error}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {testResult && (
        <div
          className={`mb-4 border rounded-lg p-4 flex items-start ${
            testResult.type === 'success'
              ? 'bg-green-50 border-green-200'
              : 'bg-red-50 border-red-200'
          }`}
        >
          <div className="flex-shrink-0">
            {testResult.type === 'success' ? (
              <svg
                className="h-5 w-5 text-green-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            ) : (
              <svg
                className="h-5 w-5 text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            )}
          </div>
          <div className="ml-3 flex-1">
            <p
              className={`text-sm font-medium ${
                testResult.type === 'success' ? 'text-green-800' : 'text-red-800'
              }`}
            >
              {testResult.message}
            </p>
          </div>
          <button
            onClick={() => setTestResult(null)}
            className="ml-3 flex-shrink-0"
          >
            <svg
              className={`h-4 w-4 ${
                testResult.type === 'success' ? 'text-green-400' : 'text-red-400'
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      )}

      {error && (
        <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">{error}</p>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Status:</span>
          <span
            className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColor}`}
          >
            {statusText}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Interface:</span>
          <span className="text-sm text-gray-900 font-mono">
            {status?.interface || 'N/A'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Port:</span>
          <span className="text-sm text-gray-900 font-mono">
            {status?.port ? status.port : 'N/A'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Peers:</span>
          <span className="text-sm text-gray-900 font-semibold">
            {status?.peers || 0}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Last Handshake:</span>
          <span className="text-sm text-gray-900">
            {status?.lastHandshake ? (
              <span className="font-mono">{status.lastHandshake}</span>
            ) : (
              <span className="text-gray-400">Never</span>
            )}
          </span>
        </div>
      </div>
    </div>
  );
};
