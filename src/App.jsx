import { useEffect, useState, useCallback, useRef } from 'react';
import {
  Search,
  Globe,
  Heart,
  X,
  ExternalLink,
  Download,
  ChevronLeft,
  ChevronRight,
  Compass,
  Loader2,
  ImageOff,
  Sparkles,
  Camera,
  MapPin,
  Users,
  Languages,
  UtensilsCrossed,
  Landmark,
  PartyPopper,
  Mountain,
  Palmtree,
  Building2,
  Trees,
  Palette,
  ArrowUp,
  Flag,
  BookOpen,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Share2,
  Trophy,
  Briefcase,
  Map as MapIcon,
  Wrench,
} from 'lucide-react';
import { CATEGORIES, COUNTRY_TOPICS, QUICK_SEARCHES } from './data/destinations';
import { UI_TEXT } from './data/translations';
import { searchWorldPhotos } from './services/imageApi';
import { fetchAllCountries, FALLBACK_COUNTRIES, formatPopulation } from './services/countryApi';
import { fetchTopicDetails } from './services/infoApi';
import CountrySelector from './components/CountrySelector';
import IndiaExplorer from './components/IndiaExplorer';
import CountryRegionsExplorer from './components/CountryRegionsExplorer';
import WorldChatbot from './components/WorldChatbot';
import WorldQuizModal from './components/WorldQuizModal';
import RecipeCard from './components/RecipeCard';
import BucketListModal from './components/BucketListModal';
import WorldMapModal from './components/WorldMapModal';
import TravelToolsModal from './components/TravelToolsModal';

const FAVORITES_KEY = 'explore_world_favorites_v1';
const LANG_KEY = 'explore_world_lang_v1';
const BUCKET_KEY = 'explore_world_bucket_v1';
const RECENT_KEY = 'explore_world_recent_v1';

const WORLD_FACTS = [
  {
    en: 'India has the world’s largest postal network, including a floating post office on Dal Lake in Srinagar.',
    hi: 'भारत में दुनिया का सबसे बड़ा डाक नेटवर्क है, जिसमें श्रीनगर की डल झील पर तैरता हुआ पोस्ट ऑफिस भी शामिल है।',
  },
  {
    en: 'Japan has more than 6,800 islands, and its bullet trains are among the most punctual in the world.',
    hi: 'जापान में 6,800 से ज़्यादा द्वीप हैं और इसकी बुलेट ट्रेनें दुनिया में सबसे ज़्यादा समय की पाबंद मानी जाती हैं।',
  },
  {
    en: 'France is the most visited country in the world, welcoming over 89 million tourists each year.',
    hi: 'फ्रांस दुनिया का सबसे ज़्यादा घूमा जाने वाला देश है, जहाँ हर साल 8.9 करोड़ से अधिक पर्यटक आते हैं।',
  },
  {
    en: 'Pizza originated in Naples, Italy, and traditional Neapolitan pizza is recognized by UNESCO.',
    hi: 'पिज़्ज़ा की शुरुआत इटली के नेपल्स शहर से हुई थी और पारंपरिक नेपोलिटन पिज़्ज़ा UNESCO द्वारा मान्यता प्राप्त है।',
  },
  {
    en: 'Iceland has no mosquitoes and runs almost entirely on renewable geothermal and hydro energy.',
    hi: 'आइसलैंड में एक भी मच्छर नहीं है और यह देश लगभग पूरी तरह रिन्यूएबल ऊर्जा से चलता है।',
  },
  {
    en: 'The Sahara Desert can experience snowfall, and parts of it were lush green thousands of years ago.',
    hi: 'सहारा रेगिस्तान में भी बर्फ़बारी हो चुकी है और हज़ारों साल पहले यह इलाका हरा-भरा हुआ करता था।',
  },
];

const CATEGORY_ICONS = {
  all: Globe,
  food: UtensilsCrossed,
  traditions: Landmark,
  culture: Palette,
  festivals: PartyPopper,
  wonders: Sparkles,
  mountains: Mountain,
  beaches: Palmtree,
  cities: Building2,
  nature: Trees,
  india: Flag,
};

const TOPIC_ICONS = {
  overview: Compass,
  food: UtensilsCrossed,
  traditions: Landmark,
  culture: Palette,
  festivals: PartyPopper,
};

export default function App() {
  const [query, setQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState(CATEGORIES[0].query);
  const [activeCategory, setActiveCategory] = useState('all');
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [hasMore, setHasMore] = useState(false);
  const [nextOffset, setNextOffset] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [lastPoppedId, setLastPoppedId] = useState(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showBucket, setShowBucket] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [factIndex, setFactIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [bucketList, setBucketList] = useState(() => {
    try {
      const saved = localStorage.getItem(BUCKET_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Language state ('en' | 'hi')
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem(LANG_KEY) === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });
  const t = UI_TEXT[lang];

  // Wikipedia detailed info state
  const [topicInfo, setTopicInfo] = useState(null);
  const [infoLoading, setInfoLoading] = useState(false);

  // Countries state (initialized instantly with built-in 195+ countries list)
  const [countries, setCountries] = useState(FALLBACK_COUNTRIES);
  const [countriesLoading, setCountriesLoading] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [countryTopic, setCountryTopic] = useState('overview');
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const searchInputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore storage quota errors
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(BUCKET_KEY, JSON.stringify(bucketList));
    } catch {
      // ignore
    }
  }, [bucketList]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentSearches));
    } catch {
      // ignore
    }
  }, [recentSearches]);

  const addRecentSearch = (term) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 8)
    );
  };

  const handleDownloadPostcard = (photo) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const w = 1200;
      const h = 820;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');

      // Warm Obsidian + Sunset Gold outer frame
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#f59e0b');
      grad.addColorStop(0.5, '#ea580c');
      grad.addColorStop(1, '#e11d48');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#0c0a09';
      ctx.fillRect(18, 18, w - 36, h - 36);

      // Draw photo centered
      const pad = 42;
      const photoW = w - pad * 2;
      const photoH = h - 180;
      ctx.drawImage(img, pad, pad, photoW, photoH);

      // Title footer
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(photo.title.slice(0, 48), pad, h - 82);

      ctx.fillStyle = '#a8a29e';
      ctx.font = '20px sans-serif';
      ctx.fillText(`Explore World Postcard • ${photo.author}`, pad, h - 46);

      const link = document.createElement('a');
      link.download = `${photo.title.replace(/[^a-z0-9]+/gi, '_').toLowerCase()}_postcard.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.onerror = () => {
      window.open(photo.imageUrl, '_blank', 'noreferrer');
    };
    img.src = photo.thumbUrl || photo.imageUrl;
  };

  const handleVoiceSearch = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert(lang === 'hi' ? 'आपका ब्राउज़र वॉइस सर्च सपोर्ट नहीं करता।' : 'Voice search is not supported in this browser.');
      return;
    }
    if (isListening) return;
    const rec = new SpeechRec();
    rec.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
    rec.onstart = () => setIsListening(true);
    rec.onend = () => setIsListening(false);
    rec.onerror = () => setIsListening(false);
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setQuery(transcript);
        setShowSavedOnly(false);
        setActiveCategory('custom');
        setActiveSearch(transcript);
      }
    };
    rec.start();
  };

  const handleSpeak = (text) => {
    if (!('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleShare = async (title, text, url) => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // user cancelled or fallback
      }
    }
    const shareText = encodeURIComponent(`${title}\n${text.slice(0, 180)}...\n${url}`);
    window.open(`https://wa.me/?text=${shareText}`, '_blank', 'noreferrer');
  };

  // Fetch Wikipedia details (what it is & origin) when searching or picking a country
  useEffect(() => {
    if (showSavedOnly) return;
    const isDefaultCategory =
      activeCategory !== 'custom' && activeCategory !== 'country';
    if (isDefaultCategory) {
      setTopicInfo(null);
      setInfoLoading(false);
      return;
    }

    const infoQuery = selectedCountry
      ? activeCategory === 'country' && countryTopic === 'overview'
        ? selectedCountry.name
        : activeSearch
      : activeSearch;

    let cancelled = false;
    setInfoLoading(true);
    fetchTopicDetails(infoQuery, lang)
      .then((info) => {
        if (!cancelled) setTopicInfo(info);
      })
      .finally(() => {
        if (!cancelled) setInfoLoading(false);
      });


  return () => {
      cancelled = true;
    };
  }, [activeSearch, activeCategory, selectedCountry, countryTopic, lang, showSavedOnly]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });

  return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Load all world countries once
  useEffect(() => {
    let mounted = true;
    fetchAllCountries()
      .then((list) => {
        if (mounted) setCountries(list);
      })
      .catch(() => {
        // Silently ignore; search still works without country list
      })
      .finally(() => {
        if (mounted) setCountriesLoading(false);
      });

  return () => {
      mounted = false;
    };
  }, []);

  const fetchPhotos = useCallback(async (searchTerm, append = false, offset = 0) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
      setError('');
    }

    try {
      const result = await searchWorldPhotos(searchTerm, 24, offset);
      setPhotos((prev) => {
        if (!append) return result.photos;
        const existingIds = new Set(prev.map((p) => p.id));
        const uniqueNew = result.photos.filter((p) => !existingIds.has(p.id));
        return [...prev, ...uniqueNew];
      });
      setHasMore(result.hasMore);
      setNextOffset(result.nextOffset || offset + 24);
    } catch (err) {
      setError(err.message || 'Something went wrong while loading photos.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    if (!showSavedOnly) {
      fetchPhotos(activeSearch, false, 0);
    }
  }, [activeSearch, showSavedOnly, fetchPhotos]);

  const handleSelectCountry = (country) => {
    setShowSavedOnly(false);
    setSelectedIndex(null);
    setSelectedCountry(country);

    if (!country) {
      setActiveCategory('all');
      setQuery('');
      setActiveSearch(CATEGORIES[0].query);
      return;
    }

    setCountryTopic('overview');
    setActiveCategory('country');
    const topicObj = COUNTRY_TOPICS[0];
    setQuery('');
    setActiveSearch(`${country.name} ${topicObj.suffix}`);
  };

  const handleCountryTopicClick = (topic) => {
    if (!selectedCountry) return;
    setShowSavedOnly(false);
    setCountryTopic(topic.id);
    setActiveSearch(`${selectedCountry.name} ${topic.suffix}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setShowSavedOnly(false);
    setActiveCategory('custom');
    const scopedQuery = selectedCountry
      ? `${selectedCountry.name} ${trimmed}`
      : trimmed;
    addRecentSearch(trimmed);
    setActiveSearch(scopedQuery);
  };

  const handleQuickSearch = (term) => {
    setQuery(term);
    setShowSavedOnly(false);
    setSelectedCountry(null);
    setActiveCategory('custom');
    setActiveSearch(term);
  };

  const handleCategoryClick = (category) => {
    setShowSavedOnly(false);
    setSelectedCountry(null);
    setActiveCategory(category.id);
    setQuery('');
    setActiveSearch(category.query);
  };

  const toggleFavorite = (photo, e) => {
    if (e) e.stopPropagation();
    setLastPoppedId(photo.id);
    setTimeout(() => setLastPoppedId(null), 420);
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === photo.id);
      if (exists) return prev.filter((item) => item.id !== photo.id);
      return [photo, ...prev];
    });
  };

  const isFavorite = (id) => favorites.some((item) => item.id === id);

  const displayedPhotos = showSavedOnly ? favorites : photos;
  const selectedPhoto =
    selectedIndex !== null && displayedPhotos[selectedIndex]
      ? displayedPhotos[selectedIndex]
      : null;

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev < displayedPhotos.length - 1 ? prev + 1 : 0
        );
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 1 : displayedPhotos.length - 1
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const isIndiaSelected =
    selectedCountry?.name?.toLowerCase() === 'india' ||
    activeCategory === 'india' ||
    activeSearch.toLowerCase().includes('india');

  return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, displayedPhotos.length]);

  const marqueeItems = [...QUICK_SEARCHES, ...QUICK_SEARCHES];
  const matchingCountries = query.trim()
    ? countries
        .filter(
          (c) =>
            c.name.toLowerCase().includes(query.trim().toLowerCase()) ||
            (c.capital || '').toLowerCase().includes(query.trim().toLowerCase())
        )
        .slice(0, 8)
    : [];

  const isIndiaSelected =
    selectedCountry?.name?.toLowerCase() === 'india' ||
    activeCategory === 'india' ||
    activeSearch.toLowerCase().includes('india');

  return (
    <div className="min-h-screen bg-[#0c0a09] text-stone-100 flex flex-col relative overflow-x-hidden">
      {/* Live Animated Aurora Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="bg-grid-pattern absolute inset-0 opacity-60" />
        <div className="animate-blob absolute -top-32 -left-24 w-[28rem] h-[28rem] rounded-full bg-amber-500/18 blur-[110px]" />
        <div className="animate-blob-delay-1 absolute top-1/4 -right-28 w-[30rem] h-[30rem] rounded-full bg-rose-600/18 blur-[120px]" />
        <div className="animate-blob-delay-2 absolute bottom-0 left-1/3 w-[26rem] h-[26rem] rounded-full bg-yellow-500/10 blur-[110px]" />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-40 backdrop-blur-2xl bg-stone-950/70 border-b border-white/10 shadow-lg shadow-black/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <button
            onClick={() => handleCategoryClick(CATEGORIES[0])}
            className="flex items-center gap-2.5 group cursor-pointer shrink-0"
          >
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-600 flex items-center justify-center shadow-lg shadow-amber-500/30 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
              <Globe className="w-5 h-5 text-white animate-spin-slow" />
              <span className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-amber-400 to-rose-500 opacity-30 blur group-hover:opacity-70 transition" />
            </div>
            <div className="text-left leading-tight">
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-amber-200 to-rose-200 bg-clip-text text-transparent animate-gradient-text">
                Explore World
              </span>
              <span className="hidden sm:block text-[10px] font-semibold text-amber-300/75 tracking-widest uppercase">
                Culture • Food • Festivals
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Language Switcher (EN / हिंदी) */}
            <div className="flex items-center rounded-full bg-stone-900/90 border border-stone-700/80 p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1.5 rounded-full transition cursor-pointer ${
                  lang === 'en'
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 shadow'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-2.5 py-1.5 rounded-full transition cursor-pointer ${
                  lang === 'hi'
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 shadow'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                हिंदी
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowTools(true)}
              title={lang === 'hi' ? 'मौसम, करेंसी, टाइम, भाषा व वीडियो' : 'Weather, Currency, Clock, Phrases & Videos'}
              className="p-2 rounded-full bg-stone-900/80 border border-stone-700/80 text-amber-300 hover:border-amber-400/60 hover:text-amber-200 transition cursor-pointer"
            >
              <Wrench className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowMap(true)}
              title={lang === 'hi' ? 'वर्ल्ड गूगल मैप' : 'World Google Map'}
              className="p-2 rounded-full bg-stone-900/80 border border-stone-700/80 text-amber-300 hover:border-amber-400/60 hover:text-amber-200 transition cursor-pointer"
            >
              <MapIcon className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowQuiz(true)}
              title={lang === 'hi' ? 'वर्ल्ड क्विज़ खेलें' : 'Play World Quiz'}
              className="p-2 rounded-full bg-stone-900/80 border border-stone-700/80 text-amber-300 hover:border-amber-400/60 hover:text-amber-200 transition cursor-pointer"
            >
              <Trophy className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowBucket(true)}
              title={lang === 'hi' ? 'ट्रैवल बकेट लिस्ट' : 'Trip Bucket List'}
              className="relative p-2 rounded-full bg-stone-900/80 border border-stone-700/80 text-stone-200 hover:border-amber-400/60 hover:text-white transition cursor-pointer"
            >
              <Briefcase className="w-4 h-4" />
              {bucketList.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-stone-950 text-[10px] font-extrabold flex items-center justify-center">
                  {bucketList.length}
                </span>
              )}
            </button>

            <CountrySelector
              countries={countries}
              loading={countriesLoading}
              selectedCountry={selectedCountry}
              onSelectCountry={handleSelectCountry}
            />

            <button
              onClick={() => {
                setShowSavedOnly((prev) => !prev);
                setSelectedIndex(null);
              }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium border transition-all duration-300 cursor-pointer hover:scale-105 active:scale-95 ${
                showSavedOnly
                  ? 'bg-gradient-to-r from-rose-500/25 to-pink-500/25 border-rose-400/60 text-rose-100 shadow-lg shadow-rose-500/20'
                  : 'bg-stone-900/80 border-stone-700/80 text-stone-200 hover:text-white hover:border-rose-400/50'
              }`}
            >
              <Heart
                className={`w-4 h-4 transition-transform ${
                  showSavedOnly || favorites.length > 0
                    ? 'fill-rose-500 text-rose-500'
                    : ''
                }`}
              />
              <span className="hidden sm:inline">Saved</span>
              {favorites.length > 0 && (
                <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white font-bold shadow">
                  {favorites.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Showstopper Hero Section */}
      <section className="relative z-10 overflow-hidden border-b border-white/10">
        {/* Orbiting decorative rings */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 -transtone-x-1/2 -transtone-y-1/2 w-[560px] h-[560px] rounded-full border border-amber-500/10 animate-spin-slow" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 -transtone-x-1/2 -transtone-y-1/2 w-[780px] h-[780px] rounded-full border border-dashed border-rose-400/10 animate-spin-slow-reverse" />

        {/* Floating ambient pills on desktop */}
        <div className="hidden xl:flex animate-float-slow pointer-events-none absolute left-14 top-16 items-center gap-2 px-3.5 py-2 rounded-2xl bg-stone-900/70 backdrop-blur-xl border border-amber-400/20 text-xs font-medium text-amber-200 shadow-xl">
          <UtensilsCrossed className="w-3.5 h-3.5 text-amber-400" />
          World Cuisine
        </div>
        <div className="hidden xl:flex animate-float-slow-delay pointer-events-none absolute right-14 top-20 items-center gap-2 px-3.5 py-2 rounded-2xl bg-stone-900/70 backdrop-blur-xl border border-rose-400/20 text-xs font-medium text-rose-200 shadow-xl">
          <PartyPopper className="w-3.5 h-3.5 text-pink-400" />
          Global Festivals
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 pt-12 pb-10 sm:pt-16 sm:pb-12 text-center">
          <div
            className="animate-fade-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-rose-500/15 border border-amber-400/30 text-amber-200 text-xs font-semibold mb-5 shadow-lg shadow-amber-500/10"
            style={{ animationDelay: '0.05s' }}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span>{t.heroBadge}</span>
          </div>

          <h1
            className="animate-fade-up text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-4 leading-[1.1]"
            style={{ animationDelay: '0.14s' }}
          >
            {t.heroTitleStart}{' '}
            <span className="animate-gradient-text bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 bg-clip-text text-transparent">
              {t.heroTitleHighlight}
            </span>{' '}
            <br className="hidden sm:block" />
            {t.heroTitleEnd}
          </h1>

          <p
            className="animate-fade-up text-stone-300/85 text-sm sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed"
            style={{ animationDelay: '0.22s' }}
          >
            {t.heroDesc}
          </p>

          {/* Animated Glowing Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="animate-fade-up max-w-2xl mx-auto relative group"
            style={{ animationDelay: '0.3s' }}
          >
            <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-2xl blur-md opacity-30 group-hover:opacity-60 group-focus-within:opacity-85 transition-all duration-500" />
            <div className="relative flex items-center bg-stone-950/90 backdrop-blur-xl border border-white/15 focus-within:border-amber-400/70 rounded-2xl p-1.5 shadow-2xl">
              <Search className="w-5 h-5 text-amber-400 ml-3.5 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onFocus={() => setShowSearchSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSearchSuggestions(false), 180)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSearchSuggestions(true);
                }}
                placeholder={
                  selectedCountry
                    ? t.searchPlaceholderCountry(selectedCountry.name)
                    : t.searchPlaceholder
                }
                className="w-full bg-transparent text-white placeholder-stone-400 px-3 py-3 text-sm sm:text-base focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="p-2 text-stone-400 hover:text-white transition cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleVoiceSearch}
                title={lang === 'hi' ? 'बोलकर सर्च करें' : 'Voice Search'}
                className={`p-2 rounded-xl transition cursor-pointer mr-1 ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'text-amber-300 hover:bg-amber-500/15'
                }`}
                aria-label="Voice search"
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:from-amber-300 hover:to-rose-400 text-stone-950 font-extrabold text-sm shadow-lg shadow-amber-500/30 transition-all duration-300 hover:scale-[1.03] active:scale-95 shrink-0 cursor-pointer"
              >
                {t.exploreBtn}
              </button>
            </div>

            {/* Live Country Suggestions Dropdown in Main Search Bar */}
            {showSearchSuggestions && matchingCountries.length > 0 && (
              <div className="animate-modal-pop absolute left-0 right-0 mt-2 rounded-2xl bg-stone-900/98 backdrop-blur-2xl border border-amber-400/30 shadow-2xl shadow-black/70 z-50 overflow-hidden text-left">
                <div className="px-3.5 py-2 border-b border-stone-800 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                  {lang === 'hi' ? 'देश चुनें (Countries)' : 'Matching Countries'}
                </div>
                <div className="max-h-64 overflow-y-auto p-1.5">
                  {matchingCountries.map((country) => (
                    <button
                      key={country.code}
                      type="button"
                      onMouseDown={() => {
                        handleSelectCountry(country);
                        setShowSearchSuggestions(false);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-amber-500/15 text-stone-100 transition cursor-pointer"
                    >
                      <img
                        src={country.flag}
                        alt={country.name}
                        className="w-6 h-4 object-cover rounded-sm shrink-0 bg-stone-800"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold truncate">
                          {country.name}
                        </div>
                        <div className="text-[11px] text-stone-400 truncate">
                          {country.region}
                          {country.capital && country.capital !== '—'
                            ? ` • ${country.capital}`
                            : ''}
                        </div>
                      </div>
                      <Compass className="w-4 h-4 text-amber-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>

          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="text-[11px] font-semibold text-amber-300/80 uppercase tracking-wider">
                {lang === 'hi' ? 'हाल ही में खोजे गए:' : 'Recent:'}
              </span>
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => handleQuickSearch(term)}
                  className="px-3 py-1 rounded-full bg-stone-900/90 hover:bg-amber-500/20 border border-stone-700 hover:border-amber-400/50 text-[11px] text-stone-200 transition cursor-pointer"
                >
                  {term}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setRecentSearches([])}
                className="text-[11px] text-stone-500 hover:text-rose-400 cursor-pointer ml-1"
              >
                {lang === 'hi' ? 'साफ़ करें' : 'Clear'}
              </button>
            </div>
          )}

          {/* World Fact of the Day */}
          <div className="mt-5 max-w-2xl mx-auto rounded-2xl bg-stone-900/75 border border-amber-400/25 px-4 py-3 flex items-center justify-between gap-3 text-left">
            <div className="text-xs sm:text-[13px] text-stone-200 leading-relaxed">
              <span className="font-extrabold text-amber-300 mr-2">
                {lang === 'hi' ? 'रोचक तथ्य:' : 'World Fact:'}
              </span>
              {WORLD_FACTS[factIndex][lang]}
            </div>
            <button
              type="button"
              onClick={() => setFactIndex((i) => (i + 1) % WORLD_FACTS.length)}
              className="shrink-0 px-3 py-1 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-[11px] font-bold cursor-pointer"
            >
              {lang === 'hi' ? 'अगला' : 'Next'}
            </button>
          </div>

          {/* Animated Mini Stats Row */}
          <div
            className="animate-fade-up mt-7 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs text-stone-300"
            style={{ animationDelay: '0.38s' }}
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              <strong className="text-white">{countries.length || '250+'}</strong> Countries
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
              <UtensilsCrossed className="w-3.5 h-3.5 text-amber-400" />
              <strong className="text-white">World</strong> Food
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
              <Landmark className="w-3.5 h-3.5 text-yellow-400" />
              <strong className="text-white">Culture &amp;</strong> Traditions
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
              <PartyPopper className="w-3.5 h-3.5 text-pink-400" />
              <strong className="text-white">Global</strong> Festivals
            </span>
            <button
              type="button"
              onClick={() => {
                if (!countries.length) return;
                const random = countries[Math.floor(Math.random() * countries.length)];
                handleSelectCountry(random);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-400/20 to-rose-500/20 hover:from-amber-400 hover:to-orange-500 border border-amber-400/40 text-amber-200 hover:text-stone-950 font-bold transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {lang === 'hi' ? 'सरप्राइज़ मी!' : 'Surprise Me!'}
            </button>
          </div>
        </div>

        {/* Smooth Auto-Scrolling Marquee of Trending Topics */}
        <div className="relative border-t border-white/5 bg-stone-950/50 py-3 overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#0c0a09] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#0c0a09] to-transparent z-10" />
          <div className="animate-marquee gap-2.5 px-4">
            {marqueeItems.map((term, idx) => (
              <button
                key={`${term}-${idx}`}
                onClick={() => handleQuickSearch(term)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-stone-900/90 hover:bg-amber-500/20 border border-stone-700/70 hover:border-amber-400/60 text-xs font-medium text-stone-300 hover:text-amber-200 transition-all duration-200 cursor-pointer whitespace-nowrap hover:-transtone-y-0.5"
              >
                <Sparkles className="w-3 h-3 text-amber-400/80" />
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Selected Country Explorer Banner */}
        {selectedCountry && !showSavedOnly && (
          <div className="animate-modal-pop mb-7 rounded-3xl bg-gradient-to-br from-stone-900/95 via-stone-900/90 to-amber-950/50 backdrop-blur-xl border border-amber-400/35 p-5 sm:p-6 shadow-2xl shadow-amber-950/40">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <img
                    src={selectedCountry.flag}
                    alt={selectedCountry.name}
                    className="w-16 h-11 sm:w-20 sm:h-14 object-cover rounded-xl border border-white/20 shadow-lg"
                  />
                  <span className="absolute -inset-1 rounded-xl bg-amber-400/20 blur-md -z-10" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                      {selectedCountry.name}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/35 text-amber-200 text-xs font-semibold">
                      {selectedCountry.region}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-stone-300">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      Capital: <strong className="text-white">{selectedCountry.capital}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-amber-400" />
                      Pop: <strong className="text-white">{formatPopulation(selectedCountry.population)}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Languages className="w-3.5 h-3.5 text-amber-400" />
                      <strong className="text-white">{selectedCountry.languages}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleSelectCountry(null)}
                className="self-start md:self-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-800/90 hover:bg-rose-500/20 border border-stone-700 hover:border-rose-400/50 text-xs font-medium text-stone-200 hover:text-rose-200 transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Exit Country
              </button>
            </div>

            {/* Country Sub-Topic Tabs */}
            <div className="mt-5 pt-4 border-t border-white/10 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {COUNTRY_TOPICS.map((topic) => {
                const active = countryTopic === topic.id;
                const Icon = TOPIC_ICONS[topic.id] || Compass;

  return (
                  <button
                    key={topic.id}
                    onClick={() => handleCountryTopicClick(topic)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-300 cursor-pointer border hover:-transtone-y-0.5 ${
                      active
                        ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 border-amber-300 shadow-lg shadow-amber-500/25'
                        : 'bg-stone-950/60 text-stone-300 border-stone-800 hover:bg-stone-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {topic.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Global Category Pills & Results Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          {!selectedCountry && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1.5 no-scrollbar">
              {CATEGORIES.map((cat) => {
                const active = !showSavedOnly && activeCategory === cat.id;
                const Icon = CATEGORY_ICONS[cat.id] || Globe;

  return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryClick(cat)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-300 cursor-pointer border hover:-transtone-y-0.5 active:scale-95 ${
                      active
                        ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 text-stone-950 border-amber-200 shadow-lg shadow-amber-500/25'
                        : 'bg-stone-900/80 backdrop-blur-md text-stone-300 border-stone-700/70 hover:bg-stone-800 hover:text-white hover:border-amber-400/40'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {cat.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-2 text-sm text-stone-400 shrink-0 ml-auto px-3.5 py-1.5 rounded-full bg-stone-900/60 border border-white/10">
            <Compass className="w-4 h-4 text-amber-400" />
            {showSavedOnly ? (
              <span>
                <strong className="text-white">{favorites.length}</strong> saved
              </span>
            ) : selectedCountry ? (
              <span>
                <strong className="text-white">{selectedCountry.name}</strong> •{' '}
                {COUNTRY_TOPICS.find((t) => t.id === countryTopic)?.label}
              </span>
            ) : activeCategory === 'custom' ? (
              <span>
                <strong className="text-white">&ldquo;{activeSearch}&rdquo;</strong>
              </span>
            ) : (
              <span>
                <strong className="text-white">
                  {CATEGORIES.find((c) => c.id === activeCategory)?.label}
                </strong>
              </span>
            )}
          </div>
        </div>

        {/* Interactive India States, Districts, Festivals & Culture Explorer */}
        {!showSavedOnly && isIndiaSelected && (
          <IndiaExplorer
            lang={lang}
            onExploreTerm={(term) => {
              setQuery(term);
              setActiveCategory('custom');
              setActiveSearch(term);
            }}
          />
        )}

        {/* Universal Regions, Districts, Festivals & Culture Explorer for ALL other countries */}
        {!showSavedOnly && selectedCountry && !isIndiaSelected && (
          <CountryRegionsExplorer
            country={selectedCountry}
            lang={lang}
            onExploreTerm={(term) => {
              setQuery(term);
              setActiveCategory('custom');
              setActiveSearch(term);
            }}
          />
        )}

        {/* Detailed About & Origin Card (Wikipedia in EN / HI) */}
        {!showSavedOnly && (infoLoading || topicInfo) && (
          <section className="animate-modal-pop mb-8 rounded-3xl bg-gradient-to-br from-stone-900/95 via-stone-900/90 to-amber-950/35 backdrop-blur-xl border border-amber-400/30 p-5 sm:p-6 shadow-2xl shadow-amber-950/30">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300 mb-3">
              <BookOpen className="w-4 h-4" />
              <span>{t.aboutTitle}</span>
              <span className="ml-auto px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-[10px] text-amber-200">
                {t.sourceLabel} • {lang === 'hi' ? 'हिंदी' : 'EN'}
              </span>
            </div>

            {infoLoading ? (
              <div className="flex items-center gap-3 py-4 text-sm text-stone-300">
                <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                <span>{t.aboutLoading}</span>
              </div>
            ) : topicInfo ? (
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                {topicInfo.thumbnail && (
                  <img
                    src={topicInfo.thumbnail}
                    alt={topicInfo.title}
                    className="w-full sm:w-44 h-40 sm:h-32 object-cover rounded-2xl border border-white/15 shrink-0 shadow-lg"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white mb-1">
                    {topicInfo.title}
                  </h3>
                  {topicInfo.description && (
                    <p className="text-xs font-semibold text-amber-300/90 mb-2.5 capitalize">
                      {topicInfo.description}
                    </p>
                  )}
                  <p className="text-sm sm:text-[15px] text-stone-200/95 leading-relaxed">
                    {topicInfo.extract}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <a
                      href={topicInfo.articleUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-stone-950 text-xs font-bold shadow-lg shadow-amber-500/20 transition hover:scale-105"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {t.readMoreWiki}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleSpeak(`${topicInfo.title}. ${topicInfo.extract}`)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
                        isSpeaking
                          ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                          : 'bg-stone-800 border-stone-700 text-stone-200 hover:border-amber-400/50'
                      }`}
                    >
                      {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      {isSpeaking
                        ? lang === 'hi' ? 'रोकें' : 'Stop'
                        : lang === 'hi' ? 'सुनें' : 'Listen'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleShare(topicInfo.title, topicInfo.extract, topicInfo.articleUrl)
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 text-xs font-semibold transition cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      {lang === 'hi' ? 'शेयर करें' : 'Share'}
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </section>
        )}

        {/* Recipe & Ingredients Card (for food searches via TheMealDB) */}
        {!showSavedOnly && activeCategory === 'custom' && (
          <RecipeCard query={activeSearch} lang={lang} />
        )}

        {/* Error State */}
        {error && !showSavedOnly && (
          <div className="animate-modal-pop rounded-2xl bg-rose-500/10 border border-rose-500/30 p-6 text-center my-8 backdrop-blur-md">
            <p className="text-rose-200 font-medium mb-3">{error}</p>
            <button
              onClick={() => fetchPhotos(activeSearch, false, 0)}
              className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-sm font-semibold transition cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading && !showSavedOnly && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl overflow-hidden border border-white/10 bg-stone-900/80"
              >
                <div className="aspect-[4/3] skeleton" />
                <div className="p-3.5 space-y-2">
                  <div className="h-4 w-3/4 rounded skeleton" />
                  <div className="h-3 w-1/2 rounded skeleton" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && displayedPhotos.length === 0 && !error && (
          <div className="animate-modal-pop text-center py-20 px-4">
            <div className="w-20 h-20 rounded-3xl bg-stone-900/80 border border-white/10 flex items-center justify-center mx-auto mb-5 shadow-xl animate-float-slow">
              {showSavedOnly ? (
                <Heart className="w-9 h-9 text-rose-400" />
              ) : (
                <ImageOff className="w-9 h-9 text-stone-400" />
              )}
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {showSavedOnly ? 'No saved photos yet' : 'No photos found'}
            </h2>
            <p className="text-stone-400 max-w-md mx-auto mb-6">
              {showSavedOnly
                ? 'Tap the heart icon on any photo while exploring to build your personal world collection.'
                : `We couldn't find photos for "${activeSearch}". Try another keyword or country topic.`}
            </p>
            <button
              onClick={() => handleCategoryClick(CATEGORIES[0])}
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-rose-500 text-stone-950 font-bold text-sm shadow-lg shadow-amber-500/25 hover:scale-105 transition cursor-pointer"
            >
              Explore All
            </button>
          </div>
        )}

        {/* Staggered Animated Photo Grid */}
        {!loading && displayedPhotos.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {displayedPhotos.map((photo, index) => {
                const saved = isFavorite(photo.id);
                const delay = Math.min((index % 12) * 0.045, 0.55);

  return (
                  <article
                    key={photo.id}
                    onClick={() => setSelectedIndex(index)}
                    style={{ animationDelay: `${delay}s` }}
                    className="animate-card-reveal shine-card group relative rounded-2xl overflow-hidden bg-stone-900/80 backdrop-blur-md border border-white/10 hover:border-amber-400/60 transition-all duration-300 cursor-pointer flex flex-col hover:-transtone-y-1.5 hover:shadow-2xl hover:shadow-amber-500/15"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-stone-800">
                      <img
                        src={photo.thumbUrl}
                        alt={photo.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/20 to-transparent opacity-40 group-hover:opacity-90 transition-opacity duration-300" />

                      <button
                        onClick={(e) => toggleFavorite(photo, e)}
                        aria-label={saved ? 'Remove from saved' : 'Save photo'}
                        className={`absolute top-3 right-3 z-20 p-2 rounded-full backdrop-blur-md border transition-all duration-200 cursor-pointer hover:scale-110 active:scale-90 ${
                          saved
                            ? 'bg-gradient-to-r from-rose-500 to-pink-500 border-rose-300/60 text-white shadow-lg shadow-rose-500/40'
                            : 'bg-stone-950/60 border-white/20 text-white hover:bg-stone-950/90'
                        } ${lastPoppedId === photo.id ? 'animate-heart-pop' : ''}`}
                      >
                        <Heart className={`w-4 h-4 ${saved ? 'fill-white' : ''}`} />
                      </button>

                      <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-stone-100 transtone-y-2 opacity-0 group-hover:transtone-y-0 group-hover:opacity-100 transition-all duration-300">
                        <span className="truncate flex items-center gap-1.5 font-medium">
                          <Camera className="w-3 h-3 text-amber-300 shrink-0" />
                          {photo.author}
                        </span>
                        <span className="shrink-0 ml-2 px-2 py-0.5 rounded-full bg-stone-950/80 border border-white/10 font-medium">
                          {photo.width}×{photo.height}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <h3 className="font-bold text-sm text-stone-100 line-clamp-1 group-hover:text-amber-300 transition-colors">
                        {photo.title}
                      </h3>
                      {photo.description ? (
                        <p className="text-xs text-stone-400 line-clamp-2 mt-1.5 leading-relaxed">
                          {photo.description}
                        </p>
                      ) : (
                        <p className="text-xs text-stone-500 mt-1.5 truncate">
                          Photo by {photo.author}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Load More Button */}
            {!showSavedOnly && hasMore && (
              <div className="mt-12 text-center">
                <button
                  onClick={() => fetchPhotos(activeSearch, true, nextOffset)}
                  disabled={loadingMore}
                  className="group inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-rose-500/15 hover:from-amber-400 hover:to-rose-500 border border-amber-400/40 text-amber-100 hover:text-stone-950 font-bold text-sm shadow-xl shadow-amber-950/40 transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-60"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Loading more...
                    </>
                  ) : (
                    <>
                      <Globe className="w-4 h-4 group-hover:rotate-180 transition-transform duration-700" />
                      Load More Photos
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Animated Lightbox Modal */}
      {selectedPhoto && (
        <div
          className="animate-backdrop-fade fixed inset-0 z-50 bg-stone-950/92 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6"
          onClick={() => setSelectedIndex(null)}
        >
          {/* Counter badge */}
          <div className="absolute top-4 left-4 z-10 px-3.5 py-1.5 rounded-full bg-stone-900/90 border border-white/15 text-xs font-semibold text-stone-200 backdrop-blur-md">
            {selectedIndex + 1} / {displayedPhotos.length}
          </div>

          <button
            onClick={() => setSelectedIndex(null)}
            className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-stone-900/90 border border-white/15 text-stone-200 hover:text-white hover:bg-stone-800 hover:rotate-90 transition-all duration-300 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          {displayedPhotos.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex((prev) =>
                    prev > 0 ? prev - 1 : displayedPhotos.length - 1
                  );
                }}
                className="hidden sm:flex absolute left-4 z-10 p-3 rounded-full bg-stone-900/85 border border-white/15 text-white hover:bg-amber-500 hover:text-stone-950 hover:scale-110 transition-all duration-200 cursor-pointer"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex((prev) =>
                    prev < displayedPhotos.length - 1 ? prev + 1 : 0
                  );
                }}
                className="hidden sm:flex absolute right-4 z-10 p-3 rounded-full bg-stone-900/85 border border-white/15 text-white hover:bg-amber-500 hover:text-stone-950 hover:scale-110 transition-all duration-200 cursor-pointer"
                aria-label="Next photo"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-pop max-w-5xl w-full max-h-[90vh] bg-stone-900/95 border border-white/15 rounded-3xl overflow-hidden shadow-2xl shadow-black/80 flex flex-col lg:flex-row"
          >
            <div className="lg:flex-1 bg-black flex items-center justify-center max-h-[55vh] lg:max-h-[85vh] overflow-hidden">
              <img
                key={selectedPhoto.id}
                src={selectedPhoto.imageUrl}
                alt={selectedPhoto.title}
                className="animate-backdrop-fade max-w-full max-h-[55vh] lg:max-h-[85vh] object-contain"
              />
            </div>

            <div className="lg:w-80 xl:w-96 p-5 sm:p-6 flex flex-col justify-between gap-5 overflow-y-auto bg-gradient-to-b from-stone-900 to-stone-950">
              <div>
                <h2 className="text-lg font-extrabold text-white leading-snug mb-3">
                  {selectedPhoto.title}
                </h2>
                {selectedPhoto.description && (
                  <p className="text-sm text-stone-300 leading-relaxed mb-4">
                    {selectedPhoto.description}
                  </p>
                )}

                <div className="space-y-2.5 text-xs text-stone-400 border-t border-white/10 pt-4">
                  <div className="flex justify-between gap-2">
                    <span>Photographer</span>
                    <span className="text-stone-100 font-medium text-right">
                      {selectedPhoto.author}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>Resolution</span>
                    <span className="text-amber-300 font-semibold">
                      {selectedPhoto.width} × {selectedPhoto.height}
                    </span>
                  </div>
                  {selectedPhoto.date && (
                    <div className="flex justify-between gap-2">
                      <span>Date</span>
                      <span className="text-stone-100 font-medium">
                        {selectedPhoto.date}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  onClick={() => toggleFavorite(selectedPhoto)}
                  className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm border transition-all duration-200 cursor-pointer active:scale-95 ${
                    isFavorite(selectedPhoto.id)
                      ? 'bg-gradient-to-r from-rose-500/25 to-pink-500/25 border-rose-400/50 text-rose-100'
                      : 'bg-stone-800 border-white/10 text-white hover:bg-stone-700'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isFavorite(selectedPhoto.id) ? 'fill-rose-500 text-rose-500' : ''
                    } ${lastPoppedId === selectedPhoto.id ? 'animate-heart-pop' : ''}`}
                  />
                  {isFavorite(selectedPhoto.id) ? 'Saved to Favorites' : 'Save Photo'}
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleDownloadPostcard(selectedPhoto)}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-stone-950 font-bold text-xs transition hover:scale-[1.02] cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    {lang === 'hi' ? 'पोस्टकार्ड PNG' : 'Postcard PNG'}
                  </button>
                  <a
                    href={selectedPhoto.pageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 border border-white/10 text-slate-200 font-semibold text-xs transition"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Source
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating World Guide Chatbot */}
      <WorldChatbot
        lang={lang}
        onExplorePhotos={(term) => {
          setQuery(term);
          setShowSavedOnly(false);
          setActiveCategory('custom');
          setActiveSearch(term);
          window.scrollTo({ top: 380, behavior: 'smooth' });
        }}
      />

      {/* Travel Toolkit Modal (Weather, Currency, Clock, Phrases, Videos, Compare, Packing, Safety) */}
      {showTools && (
        <TravelToolsModal
          countries={countries}
          initialPlace={
            selectedCountry?.capital && selectedCountry.capital !== '—'
              ? selectedCountry.capital
              : selectedCountry?.name ||
                (activeCategory === 'custom' ? activeSearch : 'New Delhi')
          }
          lang={lang}
          onClose={() => setShowTools(false)}
        />
      )}

      {/* World Google Map Modal */}
      {showMap && (
        <WorldMapModal
          initialPlace={
            selectedCountry?.name ||
            (activeCategory === 'custom' ? activeSearch : 'World')
          }
          lang={lang}
          onClose={() => setShowMap(false)}
        />
      )}

      {/* World Quiz Game Modal */}
      {showQuiz && (
        <WorldQuizModal
          countries={countries}
          lang={lang}
          onClose={() => setShowQuiz(false)}
        />
      )}

      {/* Trip Bucket List Modal */}
      {showBucket && (
        <BucketListModal
          items={bucketList}
          lang={lang}
          onAdd={(item) => setBucketList((prev) => [item, ...prev])}
          onToggle={(id) =>
            setBucketList((prev) =>
              prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it))
            )
          }
          onRemove={(id) => setBucketList((prev) => prev.filter((it) => it.id !== id))}
          onClose={() => setShowBucket(false)}
        />
      )}

      {/* Floating Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="animate-modal-pop fixed bottom-6 right-6 z-30 p-3 rounded-full bg-gradient-to-r from-amber-400 to-rose-500 text-stone-950 shadow-xl shadow-amber-500/30 hover:scale-110 active:scale-95 transition-transform cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-stone-950/60 backdrop-blur-md py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-400">
          <p className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-amber-400 animate-spin-slow" />
            <span>
              Explore World — Discover food, culture, traditions &amp; festivals from every country.
            </span>
          </p>
          <p className="text-stone-500">Powered by REST Countries &amp; Wikimedia Commons APIs</p>
        </div>
      </footer>
    </div>
  );
}
