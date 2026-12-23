import { useEffect, useState } from 'react';
import { MapPin, PartyPopper, Palette, Search, X, Loader2, Compass } from 'lucide-react';
import { WORLD_REGIONS } from '../data/worldRegions';

const STATES_API = 'https://countriesnow.space/api/v0.1/countries/states';

export default function CountryRegionsExplorer({
  country,
  lang = 'en',
  onExploreTerm,
}) {
  const isHi = lang === 'hi';
  const curated = WORLD_REGIONS[country.name] || null;

  const [regions, setRegions] = useState(curated?.regions || []);
  const [loading, setLoading] = useState(!curated);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    if (curated) {
      setRegions(curated.regions);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setRegions([]);

    fetch(STATES_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ country: country.name }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        const list = data?.data?.states?.map((s) => s.name).filter(Boolean) || [];
        setRegions(list);
      })
      .catch(() => {
        if (!cancelled) setRegions([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [country.name, curated]);

  const filteredRegions = regions.filter((r) =>
    r.toLowerCase().includes(filter.trim().toLowerCase())
  );

  const festivals = curated?.festivals || [
    `${country.name} Traditional Festival`,
    `${country.name} New Year Celebration`,
    `${country.name} Cultural Fair`,
  ];

  const cultureItems = curated?.culture || [
    `${country.name} Traditional Food`,
    `${country.name} Traditional Dress`,
    `${country.name} Folk Dance & Music`,
    `${country.name} Heritage & Art`,
  ];

  return (
    <section className="animate-modal-pop mb-8 rounded-3xl bg-gradient-to-br from-stone-900/95 via-stone-900/90 to-amber-950/35 backdrop-blur-xl border border-amber-400/35 p-5 sm:p-6 shadow-2xl shadow-amber-950/30 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
            <img
              src={country.flag}
              alt={country.name}
              className="w-7 h-5 object-cover rounded-sm border border-white/15"
            />
            {isHi
              ? `${country.name} — राज्य / ज़िले, त्योहार व संस्कृति`
              : `${country.name} — Regions, Festivals & Culture`}
          </h2>
          <p className="text-xs text-stone-400 mt-0.5">
            {isHi
              ? 'किसी भी क्षेत्र, त्योहार या संस्कृति पर क्लिक करके फोटो व पूरी जानकारी देखें।'
              : 'Click any region, festival, or culture tag to view photos and full details.'}
          </p>
        </div>

        {regions.length > 0 && (
          <div className="relative w-full sm:w-60 shrink-0">
            <Search className="w-3.5 h-3.5 text-amber-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={isHi ? 'ज़िला / राज्य खोजें...' : 'Filter region/state...'}
              className="w-full bg-stone-950/90 border border-stone-700/80 focus:border-amber-400/70 rounded-xl pl-8 pr-7 py-1.5 text-xs text-white placeholder-stone-500 focus:outline-none"
            />
            {filter && (
              <button
                type="button"
                onClick={() => setFilter('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Festivals */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5 mb-2">
          <PartyPopper className="w-3.5 h-3.5" />
          {isHi ? 'प्रमुख त्योहार (Festivals)' : 'Major Festivals'}
        </h3>
        <div className="flex flex-wrap gap-2">
          {festivals.map((fest) => (
            <button
              key={fest}
              type="button"
              onClick={() => onExploreTerm(fest)}
              className="px-3 py-1.5 rounded-full bg-rose-500/10 hover:bg-rose-500/25 border border-rose-400/30 text-rose-200 text-xs font-medium transition cursor-pointer"
            >
              {fest}
            </button>
          ))}
        </div>
      </div>

      {/* Culture & Food */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5 mb-2">
          <Palette className="w-3.5 h-3.5" />
          {isHi ? 'संस्कृति, कला व खाना (Culture & Food)' : 'Culture, Art & Food'}
        </h3>
        <div className="flex flex-wrap gap-2">
          {cultureItems.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onExploreTerm(item)}
              className="px-3 py-1.5 rounded-full bg-amber-500/10 hover:bg-amber-500/25 border border-amber-400/30 text-amber-200 text-xs font-medium transition cursor-pointer"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* States / Provinces / Districts */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-orange-300 flex items-center gap-1.5 mb-2">
          <MapPin className="w-3.5 h-3.5" />
          {isHi
            ? `राज्य / प्रांत / ज़िले ${regions.length ? `(${regions.length})` : ''}`
            : `States / Provinces / Districts ${regions.length ? `(${regions.length})` : ''}`}
        </h3>

        {loading ? (
          <div className="flex items-center gap-2 text-xs text-stone-400 py-2">
            <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
            <span>{isHi ? 'ज़िले व राज्य लोड हो रहे हैं...' : 'Loading states & regions...'}</span>
          </div>
        ) : filteredRegions.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
            {filteredRegions.map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => onExploreTerm(`${reg} ${country.name}`)}
                className="px-2.5 py-1 rounded-lg bg-stone-950/70 hover:bg-orange-500/20 border border-stone-800 hover:border-orange-400/40 text-stone-300 hover:text-orange-200 text-[11px] font-medium transition cursor-pointer"
              >
                {reg}
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onExploreTerm(`${country.name} cities regions travel`)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-950 border border-stone-800 text-xs text-stone-300 hover:text-white cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            {isHi ? `${country.name} के प्रमुख शहर देखें` : `Explore ${country.name} major cities`}
          </button>
        )}
      </div>
    </section>
  );
}
