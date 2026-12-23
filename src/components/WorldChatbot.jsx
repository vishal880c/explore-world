import { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Bot,
  User,
} from 'lucide-react';
import { fetchTopicDetails } from '../services/infoApi';

function detectHindi(text) {
  return /[\u0900-\u097F]/.test(text);
}

function cleanQuestionToTopic(text) {
  return text
    .replace(
      /\b(tell me about|what is|where is|origin of|history of|explain|describe|who|about|details of|please|in detail|food of|culture of|tradition of|festival of)\b/gi,
      ''
    )
    .replace(
      /(के बारे में बताओ|के बारे में|क्या है|कहाँ से आया|कहा से आया|इतिहास|जानकारी दो|बताइए|बताओ|समझाओ|विस्तार से)/g,
      ''
    )
    .replace(/[?!.,।]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function WorldChatbot({ lang = 'en', onExplorePhotos }) {
  const isHi = lang === 'hi';
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState(() => [
    {
      id: 'welcome',
      role: 'bot',
      text: isHi
        ? 'नमस्ते! 🌍 मैं आपका **Explore World गाइड** हूँ। किसी भी देश, शहर, खाना (food), परंपरा (tradition), संस्कृति (culture) या त्योहार के बारे में पूछें — मैं आपको पूरी जानकारी और इतिहास बताऊँगा!'
        : "Hello! 🌍 I'm your **Explore World Guide**. Ask me anything about any country, city, district, food, tradition, culture, or festival — and I'll explain it in detail!",
    },
  ]);

  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const quickQuestions = isHi
    ? [
        'ताज महल क्या है?',
        'जापान की संस्कृति',
        'इटालियन पिज़्ज़ा का इतिहास',
        'दीपावली त्योहार',
      ]
    : [
        'Tell me about Taj Mahal',
        'Japan culture & traditions',
        'Origin of Italian Pizza',
        'Diwali Festival',
      ];

  const handleSend = async (rawText) => {
    const userText = (rawText ?? input).trim();
    if (!userText || loading) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: userText,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const lower = userText.toLowerCase();
    const useHi = detectHindi(userText) || isHi;

    // Simple greeting handling
    if (/^(hi|hello|hey|namaste|नमस्ते|हेलो|हाय)\b/i.test(lower)) {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            role: 'bot',
            text: useHi
              ? 'नमस्ते! आप किसी भी देश, खाने, त्योहार या संस्कृति का नाम लिखें (जैसे: "Japan", "Biryani", "Holi", "France culture")।'
              : 'Hi there! Type any country, food, festival, or tradition (e.g., "Japan", "Biryani", "Holi", "France culture") and I will share full details.',
          },
        ]);
        setLoading(false);
      }, 300);
      return;
    }

    const topic = cleanQuestionToTopic(userText) || userText;

    try {
      // Try preferred language first, fallback to English if Hindi returns nothing
      let details = await fetchTopicDetails(topic, useHi ? 'hi' : 'en');
      if (!details && useHi) {
        details = await fetchTopicDetails(topic, 'en');
      }

      if (details) {
        setMessages((prev) => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            role: 'bot',
            title: details.title,
            description: details.description,
            text: details.extract,
            thumbnail: details.thumbnail,
            articleUrl: details.articleUrl,
            exploreQuery: topic,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            role: 'bot',
            text: useHi
              ? `मुझे "${topic}" की सटीक जानकारी नहीं मिली। कृपया कोई छोटा या साफ़ नाम लिखें, जैसे "Taj Mahal", "Japan", "Pizza", या "Rajasthani culture"।`
              : `I couldn't find exact details for "${topic}". Try a clearer keyword like "Taj Mahal", "Japan", "Pizza", or "Rajasthani culture".`,
            exploreQuery: topic,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          text: useHi
            ? 'नेटवर्क की समस्या हुई। कृपया थोड़ी देर बाद फिर कोशिश करें।'
            : 'Network error while fetching details. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Chat Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={isHi ? 'वर्ल्ड गाइड चैटबॉट खोलें' : 'Open World Guide Chatbot'}
        className="fixed bottom-6 left-6 z-40 group flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-stone-950 font-extrabold text-sm shadow-2xl shadow-amber-500/35 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
      >
        {open ? (
          <X className="w-5 h-5" />
        ) : (
          <MessageCircle className="w-5 h-5 group-hover:rotate-12 transition-transform" />
        )}
        <span className="hidden sm:inline">
          {open ? (isHi ? 'बंद करें' : 'Close') : isHi ? 'गाइड से पूछें' : 'Ask Guide'}
        </span>
      </button>

      {/* Chat Window */}
      {open && (
        <div className="animate-modal-pop fixed bottom-20 left-4 right-4 sm:right-auto sm:left-6 sm:w-96 h-[70vh] max-h-[560px] z-40 rounded-3xl bg-stone-950/95 backdrop-blur-2xl border border-amber-400/35 shadow-2xl shadow-black/80 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-rose-500/15 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow">
                <Bot className="w-5 h-5 text-stone-950" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                  Explore World AI
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                </h3>
                <p className="text-[11px] text-amber-200/80">
                  {isHi ? 'हिंदी व इंग्लिश में पूरी जानकारी' : 'Detailed answers in EN & हिंदी'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full text-stone-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-7 h-7 rounded-full bg-amber-500/20 border border-amber-400/30 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4 text-amber-300" />
                    </div>
                  )}

                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                      isUser
                        ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 font-semibold'
                        : 'bg-stone-900/90 border border-white/10 text-stone-200'
                    }`}
                  >
                    {msg.thumbnail && (
                      <img
                        src={msg.thumbnail}
                        alt={msg.title || 'topic'}
                        className="w-full h-28 object-cover rounded-xl mb-2 border border-white/10"
                      />
                    )}
                    {msg.title && (
                      <div className="font-extrabold text-amber-300 text-sm mb-0.5">
                        {msg.title}
                      </div>
                    )}
                    {msg.description && (
                      <div className="text-[11px] text-amber-200/75 mb-1.5 capitalize">
                        {msg.description}
                      </div>
                    )}
                    <p className="whitespace-pre-line">{msg.text.replace(/\*\*/g, '')}</p>

                    {(msg.exploreQuery || msg.articleUrl) && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {msg.exploreQuery && (
                          <button
                            type="button"
                            onClick={() => {
                              onExplorePhotos(msg.exploreQuery);
                              setOpen(false);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-[11px] font-semibold cursor-pointer"
                          >
                            <ImageIcon className="w-3 h-3" />
                            {isHi ? 'फोटो देखें' : 'View Photos'}
                          </button>
                        )}
                        {msg.articleUrl && (
                          <a
                            href={msg.articleUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-stone-200 text-[11px] font-medium"
                          >
                            <ExternalLink className="w-3 h-3" />
                            {isHi ? 'और पढ़ें' : 'Read More'}
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {isUser && (
                    <div className="w-7 h-7 rounded-full bg-orange-500/20 border border-orange-400/30 flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-4 h-4 text-orange-300" />
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-stone-400 pl-9">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                <span>{isHi ? 'जानकारी खोज रहा हूँ...' : 'Searching details...'}</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Starter Chips */}
          {messages.length <= 2 && (
            <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto no-scrollbar">
              {quickQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-stone-900 hover:bg-amber-500/20 border border-stone-700 hover:border-amber-400/40 text-[11px] text-stone-300 hover:text-amber-200 transition cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t border-white/10 bg-stone-900/70 flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isHi
                  ? 'देश, खाना, त्योहार के बारे में पूछें...'
                  : 'Ask about any country, food, culture...'
              }
              className="flex-1 bg-stone-950 border border-stone-700 focus:border-amber-400/70 rounded-xl px-3 py-2 text-xs sm:text-sm text-white placeholder-stone-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="p-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 disabled:opacity-40 cursor-pointer transition hover:scale-105"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
