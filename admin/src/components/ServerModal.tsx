import React, { useEffect, useMemo, useState } from 'react';
import type { Server, Country, City } from '../types/api';
import { getCountries, getCities } from '../services/api';

interface ServerModalProps {
  server: Server | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (serverData: {
    country: string;
    city: string;
    ip: string;
    load: number;
    protocol: string;
    active?: boolean;
    publicKey?: string;
    ipRange?: string;
    port?: number;
    endpoint?: string;
    agentUrl?: string;
  }) => Promise<void>;
}

export const ServerModal: React.FC<ServerModalProps> = ({
  server,
  isOpen,
  onClose,
  onSave,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countries, setCountries] = useState<Country[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [locationsLoading, setLocationsLoading] = useState(false);
  const [selectedCountryId, setSelectedCountryId] = useState<string>('');
  const [selectedCityId, setSelectedCityId] = useState<string>('');
  const [formData, setFormData] = useState({
    country: '',
    city: '',
    ip: '',
    load: 0,
    protocol: 'WireGuard',
    active: true,
    publicKey: '',
    ipRange: '10.0.0.0/24',
    port: 51820,
    endpoint: '',
    agentUrl: '',
  });

  useEffect(() => {
    if (server) {
      const serverCountryName = typeof server.country === 'string' ? server.country : server.country.name;
      const serverCityName = typeof server.city === 'string' ? server.city : server.city.name;
      setFormData({
        country: serverCountryName || '',
        city: serverCityName || '',
        ip: server.ip || '',
        load: server.load || 0,
        protocol: server.protocol || 'WireGuard',
        active: server.active !== undefined ? server.active : true,
        publicKey: (server as any).publicKey || '',
        ipRange: (server as any).ipRange || '10.0.0.0/24',
        port: (server as any).port || 51820,
        endpoint: (server as any).endpoint || '',
        agentUrl: (server as any).agentUrl || '',
      });
    } else {
      setFormData({
        country: '',
        city: '',
        ip: '',
        load: 0,
        protocol: 'WireGuard',
        active: true,
        publicKey: '',
        ipRange: '10.0.0.0/24',
        port: 51820,
        endpoint: '',
        agentUrl: '',
      });
    }
    setError('');
  }, [server, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setLocationsLoading(true);
    setError('');
    Promise.all([getCountries(), getCities()])
      .then(([countriesResponse, citiesResponse]) => {
        const activeCountries = countriesResponse.countries.filter((country) => country.active);
        const activeCities = citiesResponse.cities.filter((city) => city.active);
        setCountries(activeCountries);
        setCities(activeCities);

        if (server) {
          const serverCountryName = typeof server.country === 'string' ? server.country : server.country.name;
          const serverCityName = typeof server.city === 'string' ? server.city : server.city.name;
          const countryMatch = activeCountries.find((c) => c.name === serverCountryName);
          if (countryMatch) {
            setSelectedCountryId(countryMatch.id);
            const cityMatch = activeCities.find(
              (c) =>
                (typeof c.country === 'string' ? c.country : c.country.id) === countryMatch.id &&
                c.name === serverCityName
            );
            if (cityMatch) {
              setSelectedCityId(cityMatch.id);
            } else {
              setSelectedCityId('');
            }
          } else {
            setSelectedCountryId('');
            setSelectedCityId('');
          }
        } else {
          setSelectedCountryId('');
          setSelectedCityId('');
        }
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Failed to load locations');
      })
      .finally(() => {
        setLocationsLoading(false);
      });
  }, [isOpen, server]);

  const filteredCities = useMemo(() => {
    if (!selectedCountryId) return [];
    return cities.filter((city) => {
      const countryId = typeof city.country === 'string' ? city.country : city.country.id;
      return countryId === selectedCountryId;
    });
  }, [cities, selectedCountryId]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const country = countries.find((c) => c.id === selectedCountryId);
      const city = cities.find((c) => c.id === selectedCityId);
      if (!country || !city) {
        setError('Please select a valid country and city');
        setLoading(false);
        return;
      }

      const managed = server?.management === 'ssh';
      await onSave({
        country: country.name,
        city: city.name,
        ip: managed ? server.ip : formData.ip,
        load: managed ? server.load : formData.load,
        protocol: managed ? server.protocol : formData.protocol,
        active: formData.active,
        publicKey: managed ? undefined : formData.publicKey || undefined,
        ipRange: managed ? undefined : formData.ipRange,
        port: managed ? undefined : formData.port,
        endpoint: managed ? undefined : formData.endpoint || undefined,
        agentUrl: managed ? undefined : formData.agentUrl || undefined,
      });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">
              {server ? 'Edit Server' : 'Add New Server'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Country *
              </label>
              <select
                required
                value={selectedCountryId}
                onChange={(e) => {
                  setSelectedCountryId(e.target.value);
                  setSelectedCityId('');
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                disabled={loading || locationsLoading}
              >
                <option value="">Select country</option>
                {countries.map((country) => (
                  <option key={country.id} value={country.id}>
                    {country.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                City *
              </label>
              <select
                required
                value={selectedCityId}
                onChange={(e) => setSelectedCityId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                disabled={loading || locationsLoading || !selectedCountryId}
              >
                <option value="">Select city</option>
                {filteredCities.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                IP Address *
              </label>
              <input
                type="text"
                required
                value={formData.ip}
                onChange={(e) => setFormData({ ...formData, ip: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                disabled={loading || server?.management === 'ssh'}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Protocol *
              </label>
              <select
                required
                value={formData.protocol}
                onChange={(e) => setFormData({ ...formData, protocol: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                disabled={loading || server?.management === 'ssh'}
              >
                <option value="WireGuard">WireGuard</option>
                <option value="OpenVPN">OpenVPN</option>
                <option value="IKEv2">IKEv2</option>
                <option value="L2TP">L2TP</option>
                <option value="PPTP">PPTP</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Load (%) *
              </label>
              <input
                type="number"
                required
                min="0"
                max="100"
                value={formData.load}
                onChange={(e) => setFormData({ ...formData, load: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                disabled={loading || server?.management === 'ssh'}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Port
              </label>
              <input
                type="number"
                value={formData.port}
                onChange={(e) => setFormData({ ...formData, port: parseInt(e.target.value) || 51820 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                disabled={loading || server?.management === 'ssh'}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                IP Range
              </label>
              <input
                type="text"
                value={formData.ipRange}
                onChange={(e) => setFormData({ ...formData, ipRange: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                disabled={loading || server?.management === 'ssh'}
                placeholder="10.0.0.0/24"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Endpoint
              </label>
              <input
                type="text"
                value={formData.endpoint}
                onChange={(e) => setFormData({ ...formData, endpoint: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                disabled={loading || server?.management === 'ssh'}
                placeholder="ip:port"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Agent URL
              </label>
              <input
                type="text"
                value={formData.agentUrl}
                onChange={(e) => setFormData({ ...formData, agentUrl: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                disabled={loading || server?.management === 'ssh'}
                placeholder="http://server-ip:3001"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Public Key
              </label>
              <textarea
                value={formData.publicKey}
                onChange={(e) => setFormData({ ...formData, publicKey: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                disabled={loading || server?.management === 'ssh'}
                rows={3}
                placeholder="WireGuard public key"
              />
            </div>

            <div className="col-span-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="mr-2"
                  disabled={loading}
                />
                <span className="text-sm font-medium text-gray-700">Active</span>
              </label>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-lg transition"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? 'Saving...' : server ? 'Update Server' : 'Create Server'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
