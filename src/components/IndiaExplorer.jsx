import { useState } from 'react';
import { MapPin, PartyPopper, Palette, Search, ChevronRight, Building2, X } from 'lucide-react';
import { INDIA_STATES } from '../data/indiaData';

export default function IndiaExplorer({ lang = 'en', onExploreTerm }) {
  const [stateFilter, setStateFilter] = useState('');
  const [selectedState, setSelectedState] = useState(INDIA_STATES[20]); // Rajasthan by default

  const isHi = lang === 'hi';

  const filteredStates = INDIA_STATES.filter((st) => {
    const q = stateFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      st.name.toLowerCase().includes(q) ||
      st.capital.toLowerCase().includes(q) ||
      st.districts.some((d) => d.toLowerCase().includes(q)) ||
      st.festivals.some((f) => f.toLowerCase().includes(q))
    );
  });

  return (
    <section className="animate-modal-pop mb-8 rounded-3xl bg-gradient-to-br from-stone-900/95 via-stone-900/90 to-orange-950/35 backdrop-blur-xl border border-amber-400/35 p-5 sm:p-6 shadow-2xl shadow-amber-950/30">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
            <span>🇮🇳</span>
            {isHi
              ? 'भारत के सभी राज्य, ज़िले, त्योहार व संस्कृति'
              : 'India States, Districts, Festivals & Culture'}
          </h2>
          <p className="text-xs sm:text-sm text-stone-400 mt-0.5">
            {isHi
              ? 'किसी भी राज्य को चुनें और उसके ज़िले, त्योहार व संस्कृति पर क्लिक करके फोटो व इतिहास देखें।'
              : 'Pick any State/UT to browse its districts, festivals & culture — click any chip to explore photos & history.'}
          </p>
        </div>

        {/* Search states or districts */}
        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="w-4 h-4 text-amber-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            placeholder={isHi ? 'राज्य या ज़िला खोजें...' : 'Filter state or district...'}
            className="w-full bg-stone-950/90 border border-stone-700/80 focus:border-amber-400/70 rounded-xl pl-9 pr-8 py-2 text-xs sm:text-sm text-white placeholder-stone-500 focus:outline-none"
          />
          {stateFilter && (
            <button
              type="button"
              onClick={() => setStateFilter('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* State Selection Grid */}
      <div className="flex gap-2 overflow-x-auto pb-2.5 mb-5 no-scrollbar">
        {filteredStates.map((st) => {
          const active = selectedState?.name === st.name;
          return (
            <button
              key={st.name}
              type="button"
              onClick={() => setSelectedState(st)}
              className={`shrink-0 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 border-amber-200 shadow-lg shadow-amber-500/20'
                  : 'bg-stone-950/70 text-stone-300 border-stone-800 hover:bg-stone-800 hover:text-white hover:border-amber-400/40'
              }`}
            >
              {st.name}
            </button>
          );
        })}
      </div>

      {/* Selected State Details */}
      {selectedState && (
        <div className="rounded-2xl bg-stone-950/65 border border-white/10 p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg sm:text-xl font-extrabold text-amber-300">
                  {selectedState.name}
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-semibold text-stone-300">
                  {selectedState.type}
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-0.5 inline-flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-amber-400" />
                {isHi ? 'राजधानी' : 'Capital'}: <strong className="text-stone-200">{selectedState.capital}</strong>
                <span className="mx-1.5">•</span>
                {selectedState.districts.length} {isHi ? 'ज़िले' : 'Districts'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onExploreTerm(`${selectedState.name} India culture heritage`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-semibold transition cursor-pointer"
            >
              {isHi ? `${selectedState.name} देखें` : `Explore ${selectedState.name}`}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Festivals */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5 mb-2">
              <PartyPopper className="w-3.5 h-3.5" />
              {isHi ? 'प्रमुख त्योहार (Festivals)' : 'Major Festivals'}
            </h4>
            <div className="flex flex-wrap gap-2">
              {selectedState.festivals.map((fest) => (
                <button
                  key={fest}
                  type="button"
                  onClick={() => onExploreTerm(`${fest} ${selectedState.name}`)}
                  className="px-3 py-1.5 rounded-full bg-rose-500/10 hover:bg-rose-500/25 border border-rose-400/30 text-rose-200 text-xs font-medium transition cursor-pointer"
                >
                  {fest}
                </button>
              ))}
            </div>
          </div>

          {/* Culture & Food */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5 mb-2">
              <Palette className="w-3.5 h-3.5" />
              {isHi ? 'संस्कृति, कला व खाना (Culture & Food)' : 'Culture, Art & Food'}
            </h4>
            <div className="flex flex-wrap gap-2">
              {selectedState.culture.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => onExploreTerm(`${item} ${selectedState.name}`)}
                  className="px-3 py-1.5 rounded-full bg-amber-500/10 hover:bg-amber-500/25 border border-amber-400/30 text-amber-200 text-xs font-medium transition cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Districts */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-orange-300 flex items-center gap-1.5 mb-2">
              <MapPin className="w-3.5 h-3.5" />
              {isHi
                ? `सभी ज़िले (${selectedState.districts.length} Districts)`
                : `All Districts (${selectedState.districts.length})`}
            </h4>
            <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pr-1">
              {selectedState.districts.map((dist) => (
                <button
                  key={dist}
                  type="button"
                  onClick={() => onExploreTerm(`${dist} ${selectedState.name}`)}
                  className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-orange-500/20 border border-stone-800 hover:border-orange-400/40 text-stone-300 hover:text-orange-200 text-[11px] font-medium transition cursor-pointer"
                >
                  {dist}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
