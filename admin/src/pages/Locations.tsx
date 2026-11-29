import { useState, useEffect } from 'react';
import { getCountries, createCountry, updateCountry, deleteCountry, getCities, createCity, updateCity, deleteCity } from '../services/api';
import type { Country, City } from '../types/api';
import ErrorMessage from '../components/ErrorMessage';

interface CountryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; code: string; flag?: string; active?: boolean }) => Promise<void>;
  country?: Country | null;
}

function CountryModal({ isOpen, onClose, onSave, country }: CountryModalProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [flag, setFlag] = useState('');
  const [active, setActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (country) {
      setName(country.name);
      setCode(country.code);
      setFlag(country.flag || '');
      setActive(country.active);
    } else {
      setName('');
      setCode('');
      setFlag('');
      setActive(true);
    }
    setError(null);
  }, [country, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await onSave({
        name: name.trim(),
        code: code.trim().toUpperCase(),
        flag: flag.trim() || undefined,
        active
      });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">
          {country ? 'Edit Country' : 'Add Country'}
        </h2>
        {error && <ErrorMessage message={error} />}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Code (ISO) *
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="US, TR, GB"
              maxLength={3}
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Flag (Emoji or URL)
            </label>
            <input
              type="text"
              value={flag}
              onChange={(e) => setFlag(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="🇺🇸 or https://..."
            />
          </div>
          <div className="mb-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="mr-2"
              />
              <span className="text-sm font-medium text-gray-700">Active</span>
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface CityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; country: string; active?: boolean }) => Promise<void>;
  city?: City | null;
  countryId?: string | null;
  countries: Country[];
}

function CityModal({ isOpen, onClose, onSave, city, countryId, countries }: CityModalProps) {
  const [name, setName] = useState('');
  const [active, setActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCountryId, setSelectedCountryId] = useState<string>('');

  useEffect(() => {
    if (city) {
      setName(city.name);
      setActive(city.active);
      const cityCountryId = typeof city.country === 'string' ? city.country : city.country.id;
      setSelectedCountryId(cityCountryId);
    } else {
      setName('');
      setActive(true);
      setSelectedCountryId(countryId || '');
    }
    setError(null);
  }, [city, isOpen, countryId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!selectedCountryId) {
        setError('Please select a country');
        setLoading(false);
        return;
      }
      await onSave({
        name: name.trim(),
        country: selectedCountryId,
        active
      });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">
          {city ? 'Edit City' : 'Add City'}
        </h2>
        {error && <ErrorMessage message={error} />}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Country *
            </label>
            <select
              value={selectedCountryId}
              onChange={(e) => setSelectedCountryId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select country</option>
              {countries.map((country, index) => (
                <option key={country.id || `${country.name}-${index}`} value={country.id}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div className="mb-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="mr-2"
              />
              <span className="text-sm font-medium text-gray-700">Active</span>
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Locations() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countryModalOpen, setCountryModalOpen] = useState(false);
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState<Country | null>(null);
  const [editingCity, setEditingCity] = useState<City | null>(null);

  useEffect(() => {
    loadCountries();
  }, []);

  useEffect(() => {
    if (selectedCountryId) {
      loadCities(selectedCountryId);
    } else {
      setCities([]);
    }
  }, [selectedCountryId]);

  const loadCountries = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getCountries();
      setCountries(response.countries || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load countries');
      setCountries([]);
    } finally {
      setLoading(false);
    }
  };

  const loadCities = async (countryId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await getCities(countryId);
      setCities(response.cities || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load cities');
      setCities([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCountry = async (data: { name: string; code: string; flag?: string; active?: boolean }) => {
    await createCountry(data);
    await loadCountries();
  };

  const handleUpdateCountry = async (data: { name: string; code: string; flag?: string; active?: boolean }) => {
    if (!editingCountry) return;
    await updateCountry(editingCountry.id, data);
    await loadCountries();
    setEditingCountry(null);
  };

  const handleDeleteCountry = async (id: string) => {
    if (!confirm('Are you sure you want to delete this country? All associated cities will also be deleted.')) {
      return;
    }
    try {
      await deleteCountry(id);
      await loadCountries();
      if (selectedCountryId === id) {
        setSelectedCountryId(null);
        setCities([]);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete country');
    }
  };

  const handleCreateCity = async (data: { name: string; country: string; active?: boolean }) => {
    await createCity(data);
    if (selectedCountryId) {
      await loadCities(selectedCountryId);
    }
  };

  const handleUpdateCity = async (data: { name: string; country: string; active?: boolean }) => {
    if (!editingCity) return;
    await updateCity(editingCity.id, data);
    if (selectedCountryId) {
      await loadCities(selectedCountryId);
    }
    setEditingCity(null);
  };

  const handleDeleteCity = async (id: string) => {
    if (!confirm('Are you sure you want to delete this city?')) {
      return;
    }
    try {
      await deleteCity(id);
      if (selectedCountryId) {
        await loadCities(selectedCountryId);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete city');
    }
  };

  const safeCountries = Array.isArray(countries) ? countries : [];
  const safeCities = Array.isArray(cities) ? cities : [];
  const selectedCountry = safeCountries.find(c => c.id === selectedCountryId);

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Locations Management</h1>
        <button
          onClick={() => {
            setEditingCountry(null);
            setCountryModalOpen(true);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Add Country
        </button>
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Countries List */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b">
            <h2 className="text-lg font-semibold">Countries ({safeCountries.length})</h2>
          </div>
          {loading && safeCountries.length === 0 ? (
            <div className="p-4 text-center text-gray-500">Loading...</div>
          ) : safeCountries.length === 0 ? (
            <div className="p-4 text-center text-gray-500">No countries found</div>
          ) : (
            <div className="divide-y">
              {safeCountries.map((country, index) => (
                <div
                  key={country.id || `${country.name}-${index}`}
                  className={`p-4 cursor-pointer hover:bg-gray-50 ${
                    selectedCountryId === country.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
                  }`}
                  onClick={() => setSelectedCountryId(country.id)}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      {country.flag && <span className="text-2xl">{country.flag}</span>}
                      <div>
                        <div className="font-medium">{country.name}</div>
                        <div className="text-sm text-gray-500">{country.code}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-1 text-xs rounded ${
                          country.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {country.active ? 'Active' : 'Inactive'}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingCountry(country);
                          setCountryModalOpen(true);
                        }}
                        className="px-2 py-1 text-sm text-blue-600 hover:text-blue-800"
                      >
                        Edit
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCountry(country.id);
                        }}
                        className="px-2 py-1 text-sm text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cities List */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">
              Cities {selectedCountry ? `(${safeCities.length})` : ''}
            </h2>
            <button
              onClick={() => {
                setEditingCity(null);
                setCityModalOpen(true);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
            >
              Add City
            </button>
          </div>
          {!selectedCountryId ? (
            <div className="p-4 text-center text-gray-500">
              Select a country to view cities
            </div>
          ) : loading && safeCities.length === 0 ? (
            <div className="p-4 text-center text-gray-500">Loading...</div>
          ) : safeCities.length === 0 ? (
            <div className="p-4 text-center text-gray-500">No cities found for {selectedCountry?.name}</div>
          ) : (
            <div className="divide-y">
              {safeCities.map((city, index) => (
                <div key={city.id || `${city.name}-${index}`} className="p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium">{city.name}</div>
                      {typeof city.country === 'object' && (
                        <div className="text-sm text-gray-500">{city.country.name}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-1 text-xs rounded ${
                          city.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {city.active ? 'Active' : 'Inactive'}
                      </span>
                      <button
                        onClick={() => {
                          setEditingCity(city);
                          setCityModalOpen(true);
                        }}
                        className="px-2 py-1 text-sm text-blue-600 hover:text-blue-800"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteCity(city.id)}
                        className="px-2 py-1 text-sm text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Country Modal */}
      <CountryModal
        isOpen={countryModalOpen}
        onClose={() => {
          setCountryModalOpen(false);
          setEditingCountry(null);
        }}
        onSave={editingCountry ? handleUpdateCountry : handleCreateCountry}
        country={editingCountry}
      />

      {/* City Modal */}
      <CityModal
        isOpen={cityModalOpen}
        onClose={() => {
          setCityModalOpen(false);
          setEditingCity(null);
        }}
        onSave={editingCity ? handleUpdateCity : handleCreateCity}
        city={editingCity}
        countryId={selectedCountryId}
        countries={countries}
      />
    </div>
  );
}
