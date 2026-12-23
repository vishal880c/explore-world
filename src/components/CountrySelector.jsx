import { useState, useRef, useEffect } from 'react';
import { Globe2, ChevronDown, Search, X, Check } from 'lucide-react';

export default function CountrySelector({
  countries,
  loading,
  selectedCountry,
  onSelectCountry,
}) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setFilter('');
    }
  }, [open]);

  const filtered = countries.filter(
    (c) =>
      c.name.toLowerCase().includes(filter.toLowerCase()) ||
      c.region.toLowerCase().includes(filter.toLowerCase()) ||
      (c.capital || '').toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium border transition cursor-pointer ${
          selectedCountry
            ? 'bg-amber-500/15 border-amber-400/50 text-amber-200 hover:bg-amber-500/25'
            : 'bg-stone-900/90 border-stone-700/80 text-stone-200 hover:text-white hover:border-amber-400/40'
        }`}
      >
        {selectedCountry?.flag ? (
          <img
            src={selectedCountry.flag}
            alt={selectedCountry.name}
            className="w-4 h-3 object-cover rounded-[2px] shrink-0"
          />
        ) : (
          <Globe2 className="w-4 h-4 text-amber-400 shrink-0" />
        )}
        <span className="max-w-[120px] sm:max-w-[160px] truncate">
          {selectedCountry ? selectedCountry.name : 'All Countries'}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="animate-modal-pop absolute right-0 mt-2.5 w-72 sm:w-80 rounded-2xl bg-stone-900/95 backdrop-blur-2xl border border-amber-500/25 shadow-2xl shadow-black/70 z-50 overflow-hidden">
          <div className="p-2.5 border-b border-stone-800">
            <div className="flex items-center gap-2 bg-stone-950 border border-stone-800 focus-within:border-amber-500/60 rounded-xl px-2.5 py-2">
              <Search className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder={`Search ${countries.length || ''} countries...`}
                className="w-full bg-transparent text-sm text-white placeholder-stone-500 focus:outline-none"
              />
              {filter && (
                <button
                  type="button"
                  onClick={() => setFilter('')}
                  className="text-stone-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto p-1.5">
            {selectedCountry && (
              <button
                type="button"
                onClick={() => {
                  onSelectCountry(null);
                  setOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-300 hover:bg-rose-500/10 transition cursor-pointer mb-1"
              >
                <X className="w-4 h-4" />
                <span>Clear country filter (Show World)</span>
              </button>
            )}

            {loading ? (
              <div className="py-8 text-center text-xs text-stone-400">
                Loading countries...
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-8 text-center text-xs text-stone-400">
                No country matches &ldquo;{filter}&rdquo;
              </div>
            ) : (
              filtered.map((country) => {
                const isSelected = selectedCountry?.code === country.code;
                return (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => {
                      onSelectCountry(country);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/15 text-amber-200'
                        : 'text-stone-200 hover:bg-stone-800'
                    }`}
                  >
                    <img
                      src={country.flag}
                      alt={country.name}
                      loading="lazy"
                      className="w-6 h-4 object-cover rounded-sm shrink-0 bg-stone-800"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">
                        {country.name}
                      </div>
                      <div className="text-[11px] text-stone-400 truncate">
                        {country.region}
                        {country.capital && country.capital !== '—'
                          ? ` • ${country.capital}`
                          : ''}
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-amber-400 shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
