import React, { useState, useEffect, useRef, useMemo } from 'react';
import { apiRequest } from '../api/client';
import { ChevronDown, Search, MapPin, Check, X, Loader2 } from 'lucide-react';

// Module-level caches so signup / profile / widgets avoid redundant API calls
let cachedStatesPromise = null;
const cachedDistrictsByState = new Map();
const cachedBlocksByDistrict = new Map();

export async function fetchAllIndiaStates() {
  if (!cachedStatesPromise) {
    cachedStatesPromise = apiRequest('/locations/states')
      .then((res) => res?.states || [])
      .catch((err) => {
        cachedStatesPromise = null;
        throw err;
      });
  }
  return cachedStatesPromise;
}

export async function fetchDistrictsForState(stateCode) {
  if (!stateCode) return [];
  const key = String(stateCode);
  if (cachedDistrictsByState.has(key)) {
    return cachedDistrictsByState.get(key);
  }
  const res = await apiRequest(`/locations/districts?state_code=${encodeURIComponent(key)}`);
  const list = res?.districts || [];
  cachedDistrictsByState.set(key, list);
  return list;
}

export async function fetchBlocksForDistrict(districtCode) {
  if (!districtCode) return { blocks: [], supports_block_dropdown: false };
  const key = String(districtCode);
  if (cachedBlocksByDistrict.has(key)) {
    return cachedBlocksByDistrict.get(key);
  }
  try {
    const res = await apiRequest(`/locations/blocks?district_code=${encodeURIComponent(key)}`);
    const payload = {
      blocks: res?.blocks || [],
      supports_block_dropdown: Boolean(res?.supports_block_dropdown)
    };
    cachedBlocksByDistrict.set(key, payload);
    return payload;
  } catch {
    return { blocks: [], supports_block_dropdown: false };
  }
}

/**
 * Accessible Searchable Dropdown Combobox (Pure JSX, zero external deps).
 */
function SearchableSelect({
  id,
  label,
  required = false,
  placeholder,
  searchPlaceholder,
  options = [],
  value = '',
  selectedLabel = '',
  disabled = false,
  loading = false,
  emptyText = 'No matching locations found',
  onSelect,
  renderOption,
  testId
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(0);
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (open && searchInputRef.current) {
      searchInputRef.current.focus();
    }
    if (!open) {
      setQuery('');
      setHighlightIdx(0);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => {
      const hay = `${opt.name || ''} ${opt.name_hi || ''} ${opt.entity_type || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [options, query]);

  useEffect(() => {
    setHighlightIdx(0);
  }, [query]);

  const handleKeyDown = (e) => {
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (!disabled) setOpen(true);
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((i) => Math.min(i + 1, Math.max(0, filtered.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && filtered[highlightIdx]) {
      e.preventDefault();
      onSelect(filtered[highlightIdx]);
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative" data-testid={testId}>
      <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1">
        {label} {required && <span className="text-rose-600">*</span>}
      </label>

      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left text-xs rounded-xl border transition-colors ${
          disabled
            ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
            : open
            ? 'bg-white border-emerald-600 ring-2 ring-emerald-600/20 text-slate-900'
            : 'bg-white border-slate-200 text-slate-900 hover:border-slate-300'
        }`}
      >
        <span className={`truncate ${selectedLabel ? 'text-slate-900 font-medium' : 'text-slate-400'}`}>
          {loading ? 'Loading...' : selectedLabel || placeholder}
        </span>
        <span className="flex items-center gap-1 shrink-0">
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 text-emerald-700 animate-spin" />
          ) : (
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
          )}
        </span>
      </button>

      {open && !disabled && (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden"
        >
          <div className="p-2 border-b border-slate-100 bg-slate-50/70">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={searchPlaceholder || 'Type to search...'}
                aria-label={searchPlaceholder || `Search ${label}`}
                className="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <ul className="max-h-56 overflow-y-auto divide-y divide-slate-50">
            {filtered.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-slate-400">{emptyText}</li>
            ) : (
              filtered.map((opt, idx) => {
                const isSelected = value && String(opt.value) === String(value);
                const isHighlighted = idx === highlightIdx;
                return (
                  <li key={opt.value}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setHighlightIdx(idx)}
                      onClick={() => {
                        onSelect(opt);
                        setOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors ${
                        isSelected
                          ? 'bg-emerald-50 text-emerald-900 font-semibold'
                          : isHighlighted
                          ? 'bg-slate-50 text-slate-900'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0 flex-1">{renderOption ? renderOption(opt) : opt.name}</div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

/**
 * Reusable All-India LGD Cascading Location Selector:
 * State/UT (36) -> District (790) -> Block/Tehsil -> Village (optional)
 */
export default function LocationSelector({
  value = {},
  onChange,
  required = true,
  showBlock = true,
  showVillage = true,
  language = 'en',
  compact = false
}) {
  const isHindi = language === 'hi';
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [blocksInfo, setBlocksInfo] = useState({ blocks: [], supports_block_dropdown: false });
  const [loadingStates, setLoadingStates] = useState(true);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingBlocks, setLoadingBlocks] = useState(false);
  const [loadError, setLoadError] = useState('');

  // Load all 36 States & Union Territories
  useEffect(() => {
    let active = true;
    setLoadingStates(true);
    fetchAllIndiaStates()
      .then((list) => {
        if (!active) return;
        setStates(list);
        setLoadError('');
      })
      .catch(() => {
        if (!active) return;
        setLoadError('Unable to load Indian States list. Please refresh.');
      })
      .finally(() => {
        if (active) setLoadingStates(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Resolve current selected state object (by state_code or case-insensitive name)
  const selectedStateObj = useMemo(() => {
    if (!states.length) return null;
    if (value.state_code) {
      const byCode = states.find((s) => String(s.state_code) === String(value.state_code));
      if (byCode) return byCode;
    }
    if (value.state) {
      const target = value.state.trim().toLowerCase();
      return states.find((s) => s.name.toLowerCase() === target) || null;
    }
    return null;
  }, [states, value.state_code, value.state]);

  // Fetch districts whenever selectedStateObj changes
  useEffect(() => {
    if (!selectedStateObj?.state_code) {
      setDistricts([]);
      setBlocksInfo({ blocks: [], supports_block_dropdown: false });
      return;
    }
    let active = true;
    setLoadingDistricts(true);
    fetchDistrictsForState(selectedStateObj.state_code)
      .then((list) => {
        if (!active) return;
        setDistricts(list);
      })
      .catch(() => {
        if (!active) return;
        setDistricts([]);
      })
      .finally(() => {
        if (active) setLoadingDistricts(false);
      });
    return () => {
      active = false;
    };
  }, [selectedStateObj?.state_code]);

  // Resolve selected district object
  const selectedDistrictObj = useMemo(() => {
    if (!districts.length) return null;
    if (value.district_code) {
      const byCode = districts.find((d) => String(d.district_code) === String(value.district_code));
      if (byCode) return byCode;
    }
    if (value.district) {
      const target = value.district.trim().toLowerCase();
      return districts.find((d) => d.name.toLowerCase() === target) || null;
    }
    return null;
  }, [districts, value.district_code, value.district]);

  // Fetch blocks whenever selectedDistrictObj changes
  useEffect(() => {
    if (!selectedDistrictObj?.district_code) {
      setBlocksInfo({ blocks: [], supports_block_dropdown: false });
      return;
    }
    let active = true;
    setLoadingBlocks(true);
    fetchBlocksForDistrict(selectedDistrictObj.district_code)
      .then((info) => {
        if (!active) return;
        setBlocksInfo(info);
      })
      .finally(() => {
        if (active) setLoadingBlocks(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDistrictObj?.district_code]);

  const stateOptions = useMemo(
    () =>
      states.map((s) => ({
        ...s,
        value: s.state_code
      })),
    [states]
  );

  const districtOptions = useMemo(
    () =>
      districts.map((d) => ({
        ...d,
        value: d.district_code
      })),
    [districts]
  );

  const blockOptions = useMemo(
    () =>
      (blocksInfo.blocks || []).map((b) => ({
        ...b,
        value: b.name
      })),
    [blocksInfo.blocks]
  );

  const handleStateSelect = (stOpt) => {
    // Changing State ALWAYS resets previously selected district and block
    onChange({
      ...value,
      state: stOpt.name,
      state_code: stOpt.state_code,
      district: '',
      district_code: '',
      block: '',
      country: 'India',
      latitude: stOpt.latitude,
      longitude: stOpt.longitude
    });
  };

  const handleDistrictSelect = (distOpt) => {
    // Changing District ALWAYS resets previously selected block
    onChange({
      ...value,
      state: selectedStateObj?.name || value.state,
      state_code: selectedStateObj?.state_code || value.state_code,
      district: distOpt.name,
      district_code: distOpt.district_code,
      block: '',
      country: 'India',
      latitude: distOpt.latitude,
      longitude: distOpt.longitude
    });
  };

  const handleBlockChange = (blockName) => {
    onChange({
      ...value,
      block: blockName
    });
  };

  const handleVillageChange = (villageName) => {
    onChange({
      ...value,
      village: villageName
    });
  };

  const stateDisplayLabel = selectedStateObj
    ? selectedStateObj.name_hi
      ? `${selectedStateObj.name} (${selectedStateObj.name_hi})`
      : selectedStateObj.name
    : value.state || '';

  const districtDisplayLabel = selectedDistrictObj ? selectedDistrictObj.name : value.district || '';

  return (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      {loadError && (
        <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">{loadError}</p>
      )}

      {/* Row 1: State / UT + District */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SearchableSelect
          id="km-location-state"
          testId="location-state-select"
          label={isHindi ? 'राज्य / केंद्र शासित प्रदेश (State / UT)' : 'State / Union Territory (राज्य)'}
          required={required}
          placeholder={isHindi ? 'अपना राज्य या केंद्र शासित प्रदेश चुनें' : 'Select State or Union Territory'}
          searchPlaceholder={isHindi ? 'राज्य खोजें (जैसे: बिहार, Bihar, पंजाब)...' : 'Search 28 States & 8 UTs (e.g. Bihar, बिहार)...'}
          options={stateOptions}
          value={selectedStateObj?.state_code || ''}
          selectedLabel={stateDisplayLabel}
          loading={loadingStates}
          emptyText={isHindi ? 'कोई राज्य नहीं मिला' : 'No matching State or UT found'}
          onSelect={handleStateSelect}
          renderOption={(opt) => (
            <div className="flex items-center justify-between gap-2">
              <div className="truncate">
                <span className="font-medium text-slate-900">{opt.name}</span>
                {opt.name_hi && <span className="ml-1.5 text-slate-500">({opt.name_hi})</span>}
              </div>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full shrink-0 font-semibold ${
                  opt.entity_type === 'Union Territory'
                    ? 'bg-sky-50 text-sky-700 border border-sky-200'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {opt.entity_type === 'Union Territory' ? 'UT' : `${opt.total_districts} dist`}
              </span>
            </div>
          )}
        />

        <SearchableSelect
          id="km-location-district"
          testId="location-district-select"
          label={isHindi ? 'जिला (District)' : 'District (जिला)'}
          required={required}
          placeholder={
            selectedStateObj
              ? isHindi
                ? `${selectedStateObj.name} का जिला चुनें`
                : `Select District in ${selectedStateObj.name}`
              : isHindi
              ? 'पहले राज्य चुनें'
              : 'Select a State first'
          }
          searchPlaceholder={isHindi ? 'जिला खोजें...' : 'Search district...'}
          options={districtOptions}
          value={selectedDistrictObj?.district_code || ''}
          selectedLabel={districtDisplayLabel}
          disabled={!selectedStateObj}
          loading={loadingDistricts}
          emptyText={isHindi ? 'इस राज्य में कोई जिला नहीं मिला' : 'No matching district found in this state'}
          onSelect={handleDistrictSelect}
          renderOption={(opt) => (
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-medium text-slate-900">{opt.name}</span>
              {opt.is_priority_agricultural_district && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 shrink-0">
                  Agri Hub
                </span>
              )}
            </div>
          )}
        />
      </div>

      {/* Row 2: Block / Tehsil + Village */}
      {(showBlock || showVillage) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {showBlock && (
            <div>
              {blocksInfo.supports_block_dropdown && blockOptions.length > 0 ? (
                <SearchableSelect
                  id="km-location-block"
                  testId="location-block-select"
                  label={isHindi ? 'प्रखंड / तहसील (Block / Tehsil)' : 'Block / Tehsil (प्रखंड / तहसील)'}
                  required={false}
                  placeholder={isHindi ? 'प्रखंड या तहसील चुनें' : 'Select Block / Tehsil'}
                  searchPlaceholder={isHindi ? 'प्रखंड खोजें...' : 'Search Block / Tehsil...'}
                  options={blockOptions}
                  value={value.block || ''}
                  selectedLabel={value.block || ''}
                  disabled={!selectedDistrictObj}
                  loading={loadingBlocks}
                  onSelect={(opt) => handleBlockChange(opt.name)}
                />
              ) : (
                <div>
                  <label htmlFor="km-location-block" className="block text-xs font-semibold text-slate-700 mb-1">
                    {isHindi ? 'प्रखंड / तहसील (Block / Tehsil)' : 'Block / Tehsil (प्रखंड / तहसील)'}
                  </label>
                  <input
                    id="km-location-block"
                    data-testid="location-block-input"
                    type="text"
                    disabled={!selectedDistrictObj}
                    value={value.block || ''}
                    onChange={(e) => handleBlockChange(e.target.value)}
                    placeholder={
                      selectedDistrictObj
                        ? isHindi
                          ? 'प्रखंड या तहसील का नाम (वैकल्पिक)'
                          : 'Enter Block / Tehsil (optional)'
                        : isHindi
                        ? 'पहले जिला चुनें'
                        : 'Select District first'
                    }
                    className={`block w-full px-3 py-2.5 text-xs border rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-hidden ${
                      selectedDistrictObj
                        ? 'bg-white border-slate-200 text-slate-900'
                        : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  />
                </div>
              )}
            </div>
          )}

          {showVillage && (
            <div>
              <label htmlFor="km-location-village" className="block text-xs font-semibold text-slate-700 mb-1">
                {isHindi ? 'गाँव / ग्राम पंचायत (वैकल्पिक)' : 'Village / Gram Panchayat (Optional)'}
              </label>
              <input
                id="km-location-village"
                data-testid="location-village-input"
                type="text"
                value={value.village || ''}
                onChange={(e) => handleVillageChange(e.target.value)}
                placeholder={isHindi ? 'गाँव का नाम लिखें' : 'Enter Village name (optional)'}
                className="block w-full px-3 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-hidden"
              />
            </div>
          )}
        </div>
      )}

      {/* Subtle LGD verification footer */}
      <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
        <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
        <span>
          {selectedStateObj && selectedDistrictObj
            ? isHindi
              ? `चयनित स्थान: ${selectedDistrictObj.name}, ${selectedStateObj.name} (भारत LGD सत्यापित)`
              : `Verified India LGD Location: ${selectedDistrictObj.name}, ${selectedStateObj.name}`
            : isHindi
            ? 'भारत के सभी 28 राज्य, 8 केंद्र शासित प्रदेश और 790 आधिकारिक जिले समर्थित हैं।'
            : 'All 28 Indian States, 8 Union Territories & 790 official LGD districts supported.'}
        </span>
      </div>
    </div>
  );
}
