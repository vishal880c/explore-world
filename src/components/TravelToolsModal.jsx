import { useState, useEffect } from 'react';
import {
  X,
  CloudSun,
  ArrowLeftRight,
  Clock,
  Languages,
  Youtube,
  Search,
  Loader2,
  Wind,
  Droplets,
  ExternalLink,
  Scale,
  CheckSquare,
  ShieldAlert,
  Check,
  Calculator,
  CalendarDays,
} from 'lucide-react';

const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'SGD', 'THB', 'KRW'];

const WORLD_CLOCKS = [
  { city: 'New Delhi (India)', tz: 'Asia/Kolkata' },
  { city: 'Tokyo (Japan)', tz: 'Asia/Tokyo' },
  { city: 'London (UK)', tz: 'Europe/London' },
  { city: 'Paris (France)', tz: 'Europe/Paris' },
  { city: 'New York (USA)', tz: 'America/New_York' },
  { city: 'Dubai (UAE)', tz: 'Asia/Dubai' },
  { city: 'Sydney (Australia)', tz: 'Australia/Sydney' },
  { city: 'Singapore', tz: 'Asia/Singapore' },
];

const PHRASE_BOOK = {
  Japanese: [
    ['Hello', 'こんにちは (Konnichiwa)'],
    ['Thank you', 'ありがとう (Arigatou)'],
    ['Water', '水 (Mizu)'],
    ['Sorry', 'すみません (Sumimasen)'],
    ['How much?', 'いくらですか (Ikura desu ka?)'],
  ],
  French: [
    ['Hello', 'Bonjour (बोंजूर)'],
    ['Thank you', 'Merci (मेर्सी)'],
    ['Water', "De l'eau (द लो)"],
    ['Sorry', 'Pardon (पार्दों)'],
    ['How much?', 'Combien? (कॉम्बियेँ?)'],
  ],
  Spanish: [
    ['Hello', 'Hola (ओला)'],
    ['Thank you', 'Gracias (ग्रासियास)'],
    ['Water', 'Agua (आगुआ)'],
    ['Sorry', 'Lo siento (लो सिएंतो)'],
    ['How much?', '¿Cuánto cuesta?'],
  ],
  Arabic: [
    ['Hello', 'مرحبا (Marhaba)'],
    ['Thank you', 'شكرا (Shukran)'],
    ['Water', 'ماء (Maa)'],
    ['Sorry', 'آسف (Aasif)'],
    ['How much?', 'بكم؟ (Bikam?)'],
  ],
  Korean: [
    ['Hello', '안녕하세요 (Annyeonghaseyo)'],
    ['Thank you', '감사합니다 (Gamsahabnida)'],
    ['Water', '물 (Mul)'],
    ['Sorry', '죄송합니다 (Joesonghamnida)'],
    ['How much?', '얼마예요? (Eolmayeyo?)'],
  ],
  German: [
    ['Hello', 'Hallo (हैलो)'],
    ['Thank you', 'Danke (दांके)'],
    ['Water', 'Wasser (वासर)'],
    ['Sorry', 'Entschuldigung'],
    ['How much?', 'Wie viel? (वी फील?)'],
  ],
  Italian: [
    ['Hello', 'Ciao (चाओ)'],
    ['Thank you', 'Grazie (ग्रात्सिए)'],
    ['Water', 'Acqua (आक्वा)'],
    ['Sorry', 'Scusa (स्कूज़ा)'],
    ['How much?', 'Quanto costa?'],
  ],
  Hindi: [
    ['Hello', 'नमस्ते (Namaste)'],
    ['Thank you', 'धन्यवाद (Dhanyavaad)'],
    ['Water', 'पानी (Paani)'],
    ['Sorry', 'माफ़ कीजिए (Maaf kijiye)'],
    ['How much?', 'कितने का है? (Kitne ka hai?)'],
  ],
};

function getWeatherLabel(code, isHi) {
  if (code === 0) return isHi ? 'साफ़ आसमान' : 'Clear Sky';
  if (code <= 3) return isHi ? 'आंशिक बादल' : 'Partly Cloudy';
  if (code <= 48) return isHi ? 'कोहरा' : 'Foggy';
  if (code <= 67) return isHi ? 'बारिश' : 'Rainy';
  if (code <= 77) return isHi ? 'बर्फ़बारी' : 'Snowy';
  if (code <= 82) return isHi ? 'तेज़ बारिश' : 'Showers';
  return isHi ? 'आंधी / तूफ़ान' : 'Thunderstorm';
}

const EMERGENCY_NUMBERS = [
  { country: 'India', police: '100 / 112', ambulance: '108 / 112', fire: '101' },
  { country: 'United States / Canada', police: '911', ambulance: '911', fire: '911' },
  { country: 'United Kingdom', police: '999', ambulance: '999', fire: '999' },
  { country: 'Europe (EU)', police: '112', ambulance: '112', fire: '112' },
  { country: 'Japan', police: '110', ambulance: '119', fire: '119' },
  { country: 'Australia', police: '000', ambulance: '000', fire: '000' },
  { country: 'UAE (Dubai)', police: '999', ambulance: '998', fire: '997' },
  { country: 'Thailand', police: '191', ambulance: '1669', fire: '199' },
];

const DEFAULT_PACKING = [
  { id: 'p1', label: 'Passport / ID Card', done: false },
  { id: 'p2', label: 'Phone Charger & Power Bank', done: false },
  { id: 'p3', label: 'Travel Adapter', done: false },
  { id: 'p4', label: 'First Aid & Medicines', done: false },
  { id: 'p5', label: 'Comfortable Walking Shoes', done: false },
  { id: 'p6', label: 'Local Cash & Cards', done: false },
  { id: 'p7', label: 'Weather-appropriate Clothes', done: false },
  { id: 'p8', label: 'Water Bottle & Sunglasses', done: false },
];

export default function TravelToolsModal({
  countries = [],
  initialPlace = 'New Delhi',
  lang = 'en',
  onClose,
}) {
  const isHi = lang === 'hi';
  const [tab, setTab] = useState('weather');

  // Weather state
  const [cityInput, setCityInput] = useState(initialPlace || 'New Delhi');
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  // Currency state
  const [amount, setAmount] = useState('100');
  const [fromCur, setFromCur] = useState('USD');
  const [toCur, setToCur] = useState('INR');
  const [converted, setConverted] = useState(null);

  // Clock state
  const [now, setNow] = useState(new Date());

  // Phrases state
  const [phraseLang, setPhraseLang] = useState('Japanese');

  // Compare countries state
  const [countryA, setCountryA] = useState('India');
  const [countryB, setCountryB] = useState('Japan');

  // Packing checklist state
  const [packing, setPacking] = useState(() => {
    try {
      const saved = localStorage.getItem('explore_world_packing_v1');
      return saved ? JSON.parse(saved) : DEFAULT_PACKING;
    } catch {
      return DEFAULT_PACKING;
    }
  });

  // Budget calculator state
  const [budget, setBudget] = useState({
    hotel: 3000,
    food: 1200,
    transport: 800,
    activities: 1000,
    days: 3,
  });

  // Itinerary generator state
  const [itinPlace, setItinPlace] = useState(initialPlace || 'India');
  const [itinDays, setItinDays] = useState(3);

  useEffect(() => {
    try {
      localStorage.setItem('explore_world_packing_v1', JSON.stringify(packing));
    } catch {
      // ignore
    }
  }, [packing]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadWeather = async (place) => {
    if (!place.trim()) return;
    setWeatherLoading(true);
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1`
      );
      const geoData = await geoRes.json();
      const loc = geoData?.results?.[0];
      if (!loc) {
        setWeather({ error: true });
        return;
      }
      const wRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
      );
      const wData = await wRes.json();
      setWeather({
        name: loc.name,
        country: loc.country || '',
        temp: wData?.current?.temperature_2m,
        humidity: wData?.current?.relative_humidity_2m,
        wind: wData?.current?.wind_speed_10m,
        code: wData?.current?.weather_code ?? 0,
      });
    } catch {
      setWeather({ error: true });
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'weather' && !weather) {
      loadWeather(cityInput);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  useEffect(() => {
    if (tab !== 'currency') return;
    const amt = Number(amount);
    if (!amt || fromCur === toCur) {
      setConverted(amt ? amt.toFixed(2) : '0.00');
      return;
    }
    fetch(`https://api.frankfurter.app/latest?amount=${amt}&from=${fromCur}&to=${toCur}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setConverted(d?.rates?.[toCur]?.toFixed(2) || null))
      .catch(() => setConverted(null));
  }, [tab, amount, fromCur, toCur]);

  const tabs = [
    { id: 'weather', label: isHi ? 'मौसम' : 'Weather', icon: CloudSun },
    { id: 'currency', label: isHi ? 'करेंसी' : 'Currency', icon: ArrowLeftRight },
    { id: 'clock', label: isHi ? 'लाइव टाइम' : 'Clock', icon: Clock },
    { id: 'phrases', label: isHi ? 'भाषा गाइड' : 'Phrases', icon: Languages },
    { id: 'videos', label: isHi ? 'वीडियो' : 'Videos', icon: Youtube },
    { id: 'compare', label: isHi ? 'तुलना' : 'Compare', icon: Scale },
    { id: 'packing', label: isHi ? 'पैकिंग' : 'Packing', icon: CheckSquare },
    { id: 'safety', label: isHi ? 'सुरक्षा' : 'Safety', icon: ShieldAlert },
    { id: 'budget', label: isHi ? 'बजट' : 'Budget', icon: Calculator },
    { id: 'itinerary', label: isHi ? 'प्लानर' : 'Itinerary', icon: CalendarDays },
  ];

  const totalBudget =
    (Number(budget.hotel) + Number(budget.food) + Number(budget.transport) + Number(budget.activities)) *
    Math.max(1, Number(budget.days) || 1);

  const generateDayPlan = (dayIdx, place) => {
    const plans = [
      isHi ? `${place} में पहुँचें, होटल चेक-इन करें और लोकल बाज़ार घूमते हुए स्ट्रीट फ़ूड का मज़ा लें।` : `Arrive in ${place}, check in, explore local markets and try famous street food.`,
      isHi ? `${place} की सबसे मशहूर ऐतिहासिक जगहों, मंदिरों/म्यूज़ियम की सैर करें और लोकल डिश खाएँ।` : `Visit ${place}'s iconic landmarks, heritage sites & museums; enjoy a traditional lunch.`,
      isHi ? `संस्कृति, कला, लोक नृत्य/संगीत देखें और शाम को किसी सुंदर व्यूपॉइंट पर सूर्यास्त देखें।` : `Experience local culture, art, and traditional performances; watch sunset at a scenic spot.`,
      isHi ? `आस-पास के शहर/प्रकृति की सैर (डे ट्रिप) और फ़ोटोग्राफी।` : `Take a day trip to nearby nature spots, towns, or scenic landscapes.`,
      isHi ? `शॉपिंग, स्थानीय स्मृति चिन्ह (souvenirs) खरीदें और यादगार डिनर के साथ ट्रिप पूरी करें।` : `Shop for local crafts and souvenirs, and wrap up with a memorable farewell dinner.`,
    ];
    return plans[dayIdx % plans.length];
  };

  const cA = countries.find((c) => c.name === countryA) || countries[0];
  const cB = countries.find((c) => c.name === countryB) || countries[1];

  const videoTopic = initialPlace || 'World Travel';

  return (
    <div
      className="animate-backdrop-fade fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-xl flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-pop max-w-2xl w-full max-h-[86vh] rounded-3xl bg-stone-900 border border-amber-400/35 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 sm:px-5 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-white">
            {isHi ? 'ट्रैवल टूल्स (Travel Toolkit)' : 'Travel Toolkit'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-stone-800 text-stone-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-4 py-2.5 border-b border-white/5 flex gap-2 overflow-x-auto no-scrollbar bg-stone-950/50">
          {tabs.map((tb) => {
            const Icon = tb.icon;
            const active = tab === tb.id;
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => setTab(tb.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 border-amber-200'
                    : 'bg-stone-900 text-stone-300 border-stone-800 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tb.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'weather' && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadWeather(cityInput);
                }}
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-amber-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    placeholder={isHi ? 'शहर या देश लिखें...' : 'Enter city or country...'}
                    className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl pl-9 pr-3 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 font-bold text-xs cursor-pointer"
                >
                  {isHi ? 'चेक करें' : 'Check'}
                </button>
              </form>

              {weatherLoading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-sm text-stone-400">
                  <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                  {isHi ? 'मौसम लोड हो रहा है...' : 'Loading weather...'}
                </div>
              ) : weather?.error ? (
                <p className="text-center text-sm text-rose-300 py-8">
                  {isHi ? 'इस जगह का मौसम नहीं मिला।' : 'Could not find weather for this place.'}
                </p>
              ) : weather ? (
                <div className="rounded-2xl bg-gradient-to-br from-amber-500/15 via-stone-950 to-orange-500/10 border border-amber-400/25 p-6 text-center">
                  <p className="text-sm text-amber-300 font-semibold">
                    {weather.name} {weather.country ? `• ${weather.country}` : ''}
                  </p>
                  <div className="text-5xl font-extrabold text-white my-2">
                    {weather.temp}°C
                  </div>
                  <p className="text-sm text-stone-200 mb-5">
                    {getWeatherLabel(weather.code, isHi)}
                  </p>
                  <div className="flex justify-center gap-6 text-xs text-stone-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Droplets className="w-4 h-4 text-amber-400" />
                      {isHi ? 'नमी' : 'Humidity'}: {weather.humidity}%
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Wind className="w-4 h-4 text-amber-400" />
                      {isHi ? 'हवा' : 'Wind'}: {weather.wind} km/h
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {tab === 'currency' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none"
                />
                <select
                  value={fromCur}
                  onChange={(e) => setFromCur(e.target.value)}
                  className="bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select
                  value={toCur}
                  onChange={(e) => setToCur(e.target.value)}
                  className="bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="rounded-2xl bg-stone-950/70 border border-amber-400/25 p-6 text-center">
                <p className="text-xs text-stone-400 mb-1">
                  {amount || 0} {fromCur} =
                </p>
                <p className="text-3xl font-extrabold text-amber-300">
                  {converted ? `${converted} ${toCur}` : '...'}
                </p>
              </div>
            </div>
          )}

          {tab === 'clock' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {WORLD_CLOCKS.map((c) => (
                <div
                  key={c.tz}
                  className="p-4 rounded-2xl bg-stone-950/70 border border-white/10 flex items-center justify-between"
                >
                  <span className="text-xs font-semibold text-stone-300">{c.city}</span>
                  <span className="text-sm font-extrabold text-amber-300 tabular-nums">
                    {now.toLocaleTimeString('en-IN', {
                      timeZone: c.tz,
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}

          {tab === 'phrases' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {Object.keys(PHRASE_BOOK).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setPhraseLang(l)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                      phraseLang === l
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-stone-950 border-stone-800 text-stone-300'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <div className="space-y-2">
                {PHRASE_BOOK[phraseLang].map(([en, tr]) => (
                  <div
                    key={en}
                    className="p-3 rounded-xl bg-stone-950/70 border border-white/10 flex items-center justify-between gap-3"
                  >
                    <span className="text-xs text-stone-400 font-medium">{en}</span>
                    <span className="text-sm font-bold text-amber-200 text-right">{tr}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'videos' && (
            <div className="space-y-3">
              {[
                { label: isHi ? `${videoTopic} ट्रैवल गाइड` : `${videoTopic} Travel Guide`, q: `${videoTopic} travel guide` },
                { label: isHi ? `${videoTopic} स्ट्रीट फ़ूड` : `${videoTopic} Street Food`, q: `${videoTopic} traditional street food` },
                { label: isHi ? `${videoTopic} संस्कृति व त्योहार` : `${videoTopic} Culture & Festivals`, q: `${videoTopic} culture traditions festival` },
              ].map((v) => (
                <a
                  key={v.q}
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(v.q)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-4 rounded-2xl bg-stone-950/70 hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/40 transition"
                >
                  <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-white">
                    <Youtube className="w-5 h-5 text-rose-500" />
                    {v.label}
                  </span>
                  <ExternalLink className="w-4 h-4 text-stone-400" />
                </a>
              ))}
            </div>
          )}

          {tab === 'compare' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={countryA}
                  onChange={(e) => setCountryA(e.target.value)}
                  className="bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3 py-2 text-xs sm:text-sm text-white"
                >
                  {countries.map((c) => (
                    <option key={c.code} value={c.name}>{c.name}</option>
                  ))}
                </select>
                <select
                  value={countryB}
                  onChange={(e) => setCountryB(e.target.value)}
                  className="bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3 py-2 text-xs sm:text-sm text-white"
                >
                  {countries.map((c) => (
                    <option key={c.code} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              {cA && cB && (
                <div className="grid grid-cols-2 gap-3">
                  {[cA, cB].map((c) => (
                    <div
                      key={c.code}
                      className="rounded-2xl bg-stone-950/70 border border-white/10 p-4 space-y-2 text-xs"
                    >
                      <img src={c.flag} alt={c.name} className="w-12 h-8 object-cover rounded border border-white/15" />
                      <div className="text-sm font-extrabold text-amber-300">{c.name}</div>
                      <div className="text-stone-400">{isHi ? 'क्षेत्र' : 'Region'}: <strong className="text-white">{c.region}</strong></div>
                      <div className="text-stone-400">{isHi ? 'राजधानी' : 'Capital'}: <strong className="text-white">{c.capital}</strong></div>
                      <div className="text-stone-400">{isHi ? 'भाषा' : 'Languages'}: <strong className="text-white">{c.languages}</strong></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'packing' && (
            <div className="space-y-2">
              {packing.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setPacking((prev) =>
                      prev.map((p) => (p.id === item.id ? { ...p, done: !p.done } : p))
                    )
                  }
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-stone-950/70 border border-white/10 text-left cursor-pointer hover:border-amber-400/40 transition"
                >
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                      item.done
                        ? 'bg-amber-400 border-amber-300 text-stone-950'
                        : 'border-stone-600'
                    }`}
                  >
                    {item.done && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <span className={`text-sm ${item.done ? 'line-through text-stone-500' : 'text-stone-100'}`}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          )}

          {tab === 'safety' && (
            <div className="space-y-2">
              {EMERGENCY_NUMBERS.map((e) => (
                <div
                  key={e.country}
                  className="p-3 rounded-xl bg-stone-950/70 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                >
                  <strong className="text-amber-300">{e.country}</strong>
                  <div className="flex flex-wrap gap-3 text-stone-200">
                    <span>Police: <strong>{e.police}</strong></span>
                    <span>Ambulance: <strong>{e.ambulance}</strong></span>
                    <span>Fire: <strong>{e.fire}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'budget' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                {[
                  { key: 'days', label: isHi ? 'दिन (Days)' : 'Days' },
                  { key: 'hotel', label: isHi ? 'होटल / दिन (₹)' : 'Hotel / day (₹)' },
                  { key: 'food', label: isHi ? 'खाना / दिन (₹)' : 'Food / day (₹)' },
                  { key: 'transport', label: isHi ? 'यात्रा / दिन (₹)' : 'Transport / day (₹)' },
                  { key: 'activities', label: isHi ? 'घूमना / दिन (₹)' : 'Activities / day (₹)' },
                ].map((f) => (
                  <label key={f.key} className="block">
                    <span className="text-stone-400 mb-1 block">{f.label}</span>
                    <input
                      type="number"
                      min="0"
                      value={budget[f.key]}
                      onChange={(e) =>
                        setBudget((prev) => ({ ...prev, [f.key]: Number(e.target.value) || 0 }))
                      }
                      className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
                    />
                  </label>
                ))}
              </div>
              <div className="rounded-2xl bg-gradient-to-br from-amber-500/15 to-orange-500/10 border border-amber-400/30 p-5 text-center">
                <p className="text-xs text-stone-300 mb-1">
                  {isHi
                    ? `${Math.max(1, budget.days)} दिनों का अनुमानित कुल खर्च`
                    : `Estimated total for ${Math.max(1, budget.days)} day(s)`}
                </p>
                <p className="text-3xl font-extrabold text-amber-300">
                  ₹{totalBudget.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          )}

          {tab === 'itinerary' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={itinPlace}
                  onChange={(e) => setItinPlace(e.target.value)}
                  placeholder={isHi ? 'देश या शहर का नाम...' : 'Country or city...'}
                  className="flex-1 bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
                />
                <select
                  value={itinDays}
                  onChange={(e) => setItinDays(Number(e.target.value))}
                  className="bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3 py-2 text-sm text-white"
                >
                  {[2, 3, 4, 5, 6, 7].map((d) => (
                    <option key={d} value={d}>{d} {isHi ? 'दिन' : 'Days'}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2.5">
                {Array.from({ length: itinDays }).map((_, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-2xl bg-stone-950/70 border border-white/10"
                  >
                    <div className="text-xs font-extrabold text-amber-300 mb-1">
                      {isHi ? `दिन ${i + 1}` : `Day ${i + 1}`} — {itinPlace || 'Destination'}
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed">
                      {generateDayPlan(i, itinPlace || 'your destination')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
