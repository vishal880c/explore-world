import { useState } from 'react';
import { Map, X, Search, ExternalLink, Layers } from 'lucide-react';

const QUICK_PLACES = [
  'India',
  'Taj Mahal, Agra',
  'Tokyo, Japan',
  'Paris, France',
  'New York, USA',
  'Dubai, UAE',
  'London, UK',
  'Rome, Italy',
  'Mount Everest',
];

export default function WorldMapModal({ initialPlace = 'World', lang = 'en', onClose }) {
  const isHi = lang === 'hi';
  const [input, setInput] = useState(initialPlace === 'World' ? '' : initialPlace);
  const [activePlace, setActivePlace] = useState(initialPlace || 'India');
  const [mapType, setMapType] = useState('m'); // 'm' = normal map, 'k' = satellite

  const isWorld = !activePlace || activePlace.toLowerCase() === 'world';
  const zoom = isWorld ? 2 : 6;
  const query = isWorld ? 'World' : activePlace;
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=${mapType}&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
  const externalUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    setActivePlace(trimmed);
  };

  return (
    <div
      className="animate-backdrop-fade fixed inset-0 z-50 bg-stone-950/92 backdrop-blur-xl flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-pop max-w-6xl w-full h-[88vh] rounded-3xl bg-stone-900 border border-amber-400/35 shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-4 sm:px-5 border-b border-white/10 bg-stone-950/80 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center justify-between sm:justify-start gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow">
                <Map className="w-5 h-5 text-stone-950" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-white leading-tight">
                  {isHi ? 'वर्ल्ड गूगल मैप' : 'World Google Map'}
                </h2>
                <p className="text-[11px] text-amber-300 truncate max-w-[180px]">
                  {activePlace}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="sm:hidden p-2 rounded-full bg-stone-800 text-stone-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-amber-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isHi
                    ? 'कहीं का भी नाम लिखें (देश, शहर, ज़िला, जगह)...'
                    : 'Search any country, city, district, or place...'
                }
                className="w-full bg-stone-900 border border-stone-700 focus:border-amber-400 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-white placeholder-stone-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 font-bold text-xs sm:text-sm cursor-pointer shrink-0"
            >
              {isHi ? 'देखें' : 'Go'}
            </button>
          </form>

          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMapType((p) => (p === 'm' ? 'k' : 'm'))}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 text-xs font-semibold cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              {mapType === 'm'
                ? isHi ? 'सैटेलाइट' : 'Satellite'
                : isHi ? 'मैप' : 'Map'}
            </button>
            <a
              href={externalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 text-xs font-semibold"
            >
              <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
              Google Maps
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-stone-800 text-stone-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Jump Places */}
        <div className="px-4 py-2 border-b border-white/5 bg-stone-950/60 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {QUICK_PLACES.map((place) => (
            <button
              key={place}
              type="button"
              onClick={() => {
                setInput(place);
                setActivePlace(place);
              }}
              className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                activePlace === place
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                  : 'bg-stone-900 border-stone-800 text-stone-300 hover:text-white hover:border-stone-600'
              }`}
            >
              {place}
            </button>
          ))}
        </div>

        {/* Google Maps Iframe */}
        <div className="flex-1 bg-stone-950 relative">
          <iframe
            key={embedUrl}
            title={`Google Map - ${query}`}
            src={embedUrl}
            className="w-full h-full border-0"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
