import React, { useEffect, useState, useCallback } from 'react';
import { apiService } from '../services/api';

const bytesToGb = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0';
  }
  return (bytes / (1024 * 1024 * 1024)).toFixed(2);
};

const gbToBytes = (gb: number): number => Math.round(gb * 1024 * 1024 * 1024);

const AppSettings: React.FC = () => {
  const [guestLimitGb, setGuestLimitGb] = useState('1');
  const [userLimitGb, setUserLimitGb] = useState('10');
  const [privacyLastAuditDate, setPrivacyLastAuditDate] = useState('');
  const [privacyFullReportText, setPrivacyFullReportText] = useState('');
  const [appVersionLabel, setAppVersionLabel] = useState('');
  const [updateLatestVersion, setUpdateLatestVersion] = useState('');
  const [updateLatestVersionAndroid, setUpdateLatestVersionAndroid] = useState('');
  const [updateLatestVersionIos, setUpdateLatestVersionIos] = useState('');
  const [updateLevel, setUpdateLevel] = useState<'none' | 'optional' | 'force'>('none');
  const [updateLevelAndroid, setUpdateLevelAndroid] = useState<'' | 'none' | 'optional' | 'force'>('');
  const [updateLevelIos, setUpdateLevelIos] = useState<'' | 'none' | 'optional' | 'force'>('');
  const [updateTitle, setUpdateTitle] = useState('');
  const [updateMessage, setUpdateMessage] = useState('');
  const [updateStoreUrl, setUpdateStoreUrl] = useState('');
  const [updateStoreUrlAndroid, setUpdateStoreUrlAndroid] = useState('');
  const [updateStoreUrlIos, setUpdateStoreUrlIos] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadSettings = useCallback(async () => {
    try {
      setError('');
      const response = await apiService.getAppSettings();
      setGuestLimitGb(bytesToGb(response.settings.guestDataLimitBytes));
      setUserLimitGb(bytesToGb(response.settings.userMonthlyDataLimitBytes));
      setPrivacyLastAuditDate(response.settings.privacyLastAuditDate || '');
      setPrivacyFullReportText(response.settings.privacyFullReportText || '');
      setAppVersionLabel(response.settings.appVersionLabel || '');
      setUpdateLatestVersion(response.settings.updateLatestVersion || '');
      setUpdateLatestVersionAndroid(response.settings.updateLatestVersionAndroid || '');
      setUpdateLatestVersionIos(response.settings.updateLatestVersionIos || '');
      setUpdateLevel(response.settings.updateLevel || 'none');
      setUpdateLevelAndroid(response.settings.updateLevelAndroid || '');
      setUpdateLevelIos(response.settings.updateLevelIos || '');
      setUpdateTitle(response.settings.updateTitle || '');
      setUpdateMessage(response.settings.updateMessage || '');
      setUpdateStoreUrl(response.settings.updateStoreUrl || '');
      setUpdateStoreUrlAndroid(response.settings.updateStoreUrlAndroid || '');
      setUpdateStoreUrlIos(response.settings.updateStoreUrlIos || '');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load app settings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSave = async () => {
    setError('');
    setSuccess('');

    const guestGb = Number(guestLimitGb);
    const userGb = Number(userLimitGb);
    const auditDateValue = privacyLastAuditDate.trim();
    const reportTextValue = privacyFullReportText.trim();
    const versionLabelValue = appVersionLabel.trim();
    const latestVersionValue = updateLatestVersion.trim();
    const updateTitleValue = updateTitle.trim();
    const updateMessageValue = updateMessage.trim();
    const updateLatestAndroidValue = updateLatestVersionAndroid.trim();
    const updateLatestIosValue = updateLatestVersionIos.trim();
    const updateLevelAndroidValue = updateLevelAndroid.trim();
    const updateLevelIosValue = updateLevelIos.trim();
    const updateStoreUrlAndroidValue = updateStoreUrlAndroid.trim();
    const updateStoreUrlIosValue = updateStoreUrlIos.trim();

    if (!Number.isFinite(guestGb) || guestGb <= 0) {
      setError('Guest limit must be a positive number');
      return;
    }
    if (!Number.isFinite(userGb) || userGb <= 0) {
      setError('User limit must be a positive number');
      return;
    }
    if (!auditDateValue) {
      setError('Audit date must be provided');
      return;
    }
    if (!reportTextValue) {
      setError('Full report text must be provided');
      return;
    }
    if (!versionLabelValue) {
      setError('App version label must be provided');
      return;
    }
    if (!latestVersionValue && !updateLatestAndroidValue && !updateLatestIosValue) {
      setError('Provide a default latest version or platform-specific versions');
      return;
    }
    if (!updateTitleValue) {
      setError('Update title must be provided');
      return;
    }
    if (!updateMessageValue) {
      setError('Update message must be provided');
      return;
    }

    setSaving(true);
    try {
      const response = await apiService.updateAppSettings({
        guestDataLimitBytes: gbToBytes(guestGb),
        userMonthlyDataLimitBytes: gbToBytes(userGb),
        privacyLastAuditDate: auditDateValue,
        privacyFullReportText: reportTextValue,
        appVersionLabel: versionLabelValue,
        updateLatestVersion: latestVersionValue,
        updateLatestVersionAndroid: updateLatestAndroidValue,
        updateLatestVersionIos: updateLatestIosValue,
        updateLevelAndroid: (updateLevelAndroidValue || undefined) as 'none' | 'optional' | 'force' | undefined,
        updateLevelIos: (updateLevelIosValue || undefined) as 'none' | 'optional' | 'force' | undefined,
        updateLevel: updateLevel,
        updateTitle: updateTitleValue,
        updateMessage: updateMessageValue,
        updateStoreUrl: updateStoreUrl.trim(),
        updateStoreUrlAndroid: updateStoreUrlAndroidValue,
        updateStoreUrlIos: updateStoreUrlIosValue
      });
      setGuestLimitGb(bytesToGb(response.settings.guestDataLimitBytes));
      setUserLimitGb(bytesToGb(response.settings.userMonthlyDataLimitBytes));
      setPrivacyLastAuditDate(response.settings.privacyLastAuditDate || '');
      setPrivacyFullReportText(response.settings.privacyFullReportText || '');
      setAppVersionLabel(response.settings.appVersionLabel || '');
      setUpdateLatestVersion(response.settings.updateLatestVersion || '');
      setUpdateLatestVersionAndroid(response.settings.updateLatestVersionAndroid || '');
      setUpdateLatestVersionIos(response.settings.updateLatestVersionIos || '');
      setUpdateLevel(response.settings.updateLevel || 'none');
      setUpdateLevelAndroid(response.settings.updateLevelAndroid || '');
      setUpdateLevelIos(response.settings.updateLevelIos || '');
      setUpdateTitle(response.settings.updateTitle || '');
      setUpdateMessage(response.settings.updateMessage || '');
      setUpdateStoreUrl(response.settings.updateStoreUrl || '');
      setUpdateStoreUrlAndroid(response.settings.updateStoreUrlAndroid || '');
      setUpdateStoreUrlIos(response.settings.updateStoreUrlIos || '');
      setSuccess('Settings updated successfully');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">App Settings</h1>
        <p className="text-gray-500 mt-1">Manage guest and user data limits.</p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Guest Data Limit (GB)
            </label>
            <input
              type="number"
              min="0.1"
              step="0.1"
              value={guestLimitGb}
              onChange={(e) => setGuestLimitGb(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
            <p className="text-sm text-gray-500 mt-2">Applies to new and existing guest devices.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              User Monthly Data Limit (GB)
            </label>
            <input
              type="number"
              min="0.1"
              step="0.1"
              value={userLimitGb}
              onChange={(e) => setUserLimitGb(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
            <p className="text-sm text-gray-500 mt-2">Applies to all users in the system.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Privacy Audit Date
            </label>
            <input
              type="text"
              value={privacyLastAuditDate}
              onChange={(e) => setPrivacyLastAuditDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
            <p className="text-sm text-gray-500 mt-2">Shown in Privacy & Security screen.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              App Version Label
            </label>
            <input
              type="text"
              value={appVersionLabel}
              onChange={(e) => setAppVersionLabel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
            <p className="text-sm text-gray-500 mt-2">Shown in the profile screen.</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Privacy Full Report Text
          </label>
          <textarea
            rows={4}
            value={privacyFullReportText}
            onChange={(e) => setPrivacyFullReportText(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
          <p className="text-sm text-gray-500 mt-2">Displayed under the audit line.</p>
        </div>

        <div className="border-t border-gray-200 pt-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Force Update</h2>
            <p className="text-sm text-gray-500">Configure in-app update prompts.</p>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-800">Default (All Platforms)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Latest Version (Default)
                </label>
                <input
                  type="text"
                  value={updateLatestVersion}
                  onChange={(e) => setUpdateLatestVersion(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
                <p className="text-sm text-gray-500 mt-2">Used when no platform override is set.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Update Level (Default)
                </label>
                <select
                  value={updateLevel}
                  onChange={(e) => setUpdateLevel(e.target.value as 'none' | 'optional' | 'force')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="none">None</option>
                  <option value="optional">Optional</option>
                  <option value="force">Force</option>
                </select>
                <p className="text-sm text-gray-500 mt-2">Force disables skipping the update.</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-800">Platform Overrides</h3>
            <p className="text-sm text-gray-500">Leave empty to use the default settings above.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Latest Version (Android)
                </label>
                <input
                  type="text"
                  value={updateLatestVersionAndroid}
                  onChange={(e) => setUpdateLatestVersionAndroid(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Latest Version (iOS)
                </label>
                <input
                  type="text"
                  value={updateLatestVersionIos}
                  onChange={(e) => setUpdateLatestVersionIos(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Update Level (Android)
                </label>
                <select
                  value={updateLevelAndroid}
                  onChange={(e) => setUpdateLevelAndroid(e.target.value as '' | 'none' | 'optional' | 'force')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Use default</option>
                  <option value="none">None</option>
                  <option value="optional">Optional</option>
                  <option value="force">Force</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Update Level (iOS)
                </label>
                <select
                  value={updateLevelIos}
                  onChange={(e) => setUpdateLevelIos(e.target.value as '' | 'none' | 'optional' | 'force')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Use default</option>
                  <option value="none">None</option>
                  <option value="optional">Optional</option>
                  <option value="force">Force</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Update Title
              </label>
              <input
                type="text"
                value={updateTitle}
                onChange={(e) => setUpdateTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Store URL (Default)
              </label>
              <input
                type="text"
                value={updateStoreUrl}
                onChange={(e) => setUpdateStoreUrl(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Store URL (Android)
              </label>
              <input
                type="text"
                value={updateStoreUrlAndroid}
                onChange={(e) => setUpdateStoreUrlAndroid(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Store URL (iOS)
              </label>
              <input
                type="text"
                value={updateStoreUrlIos}
                onChange={(e) => setUpdateStoreUrlIos(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
              <p className="text-sm text-gray-500 mt-2">
                Example: https://apps.apple.com/app/id123456789
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Update Message
            </label>
            <textarea
              rows={3}
              value={updateMessage}
              onChange={(e) => setUpdateMessage(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            onClick={loadSettings}
            disabled={saving}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition disabled:opacity-50"
          >
            Reload
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppSettings;
