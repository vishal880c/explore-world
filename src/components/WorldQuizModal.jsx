import { useState, useMemo } from 'react';
import { Trophy, X, RotateCcw, CheckCircle2, XCircle, Sparkles, ArrowRight } from 'lucide-react';

function pickQuestion(countries) {
  const valid = countries.filter((c) => c.flag && c.capital && c.capital !== '—');
  const pool = valid.length >= 4 ? valid : countries;
  const answer = pool[Math.floor(Math.random() * pool.length)];
  const options = [answer];
  while (options.length < 4) {
    const candidate = pool[Math.floor(Math.random() * pool.length)];
    if (!options.some((o) => o.code === candidate.code)) {
      options.push(candidate);
    }
  }
  options.sort(() => Math.random() - 0.5);
  const type = Math.random() > 0.45 ? 'flag' : 'capital';
  return { answer, options, type };
}

export default function WorldQuizModal({ countries, lang = 'en', onClose }) {
  const isHi = lang === 'hi';
  const [question, setQuestion] = useState(() => pickQuestion(countries));
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [round, setRound] = useState(1);

  const [bestScore, setBestScore] = useState(() => {
    try {
      return Number(localStorage.getItem('explore_world_quiz_best') || 0);
    } catch {
      return 0;
    }
  });

  const isCorrect = useMemo(
    () => selected && selected.code === question.answer.code,
    [selected, question]
  );

  const handleAnswer = (opt) => {
    if (selected) return;
    setSelected(opt);
    if (opt.code === question.answer.code) {
      const nextScore = score + 10;
      setScore(nextScore);
      setStreak((s) => s + 1);
      if (nextScore > bestScore) {
        setBestScore(nextScore);
        try {
          localStorage.setItem('explore_world_quiz_best', String(nextScore));
        } catch {
          // ignore
        }
      }
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    setSelected(null);
    setRound((r) => r + 1);
    setQuestion(pickQuestion(countries));
  };

  const handleRestart = () => {
    setSelected(null);
    setScore(0);
    setStreak(0);
    setRound(1);
    setQuestion(pickQuestion(countries));
  };

  return (
    <div
      className="animate-backdrop-fade fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-xl flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-pop max-w-lg w-full rounded-3xl bg-stone-900 border border-amber-400/35 p-5 sm:p-6 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-stone-950" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white">
                {isHi ? 'वर्ल्ड क्विज़ गेम' : 'World Quiz Game'}
              </h2>
              <p className="text-[11px] text-amber-300">
                {isHi ? `राउंड ${round} • बेस्ट: ${bestScore}` : `Round ${round} • Best: ${bestScore}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-stone-800 text-stone-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Score pills */}
        <div className="flex items-center gap-2 mb-5">
          <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs font-bold">
            {isHi ? 'स्कोर' : 'Score'}: {score}
          </span>
          <span className="px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs font-bold flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            {isHi ? 'स्ट्रीक' : 'Streak'}: {streak}
          </span>
          <button
            type="button"
            onClick={handleRestart}
            className="ml-auto inline-flex items-center gap-1 text-xs text-stone-400 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {isHi ? 'रीस्टार्ट' : 'Restart'}
          </button>
        </div>

        {/* Question */}
        <div className="rounded-2xl bg-stone-950/75 border border-white/10 p-5 text-center mb-5">
          {question.type === 'flag' ? (
            <>
              <img
                src={question.answer.flag}
                alt="Flag quiz"
                className="w-40 h-28 object-cover rounded-xl mx-auto border border-white/15 shadow-lg mb-3"
              />
              <p className="text-sm font-semibold text-stone-200">
                {isHi ? 'यह झंडा किस देश का है?' : 'Which country does this flag belong to?'}
              </p>
            </>
          ) : (
            <>
              <div className="text-3xl font-extrabold text-amber-300 mb-2">
                {question.answer.capital}
              </div>
              <p className="text-sm font-semibold text-stone-200">
                {isHi
                  ? 'यह किस देश की राजधानी है?'
                  : 'Which country has this capital city?'}
              </p>
            </>
          )}
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {question.options.map((opt) => {
            const isThisSelected = selected?.code === opt.code;
            const isThisAnswer = opt.code === question.answer.code;
            let style =
              'bg-stone-950/60 border-stone-700/80 text-stone-100 hover:border-amber-400/60 hover:bg-stone-800';
            if (selected) {
              if (isThisAnswer) {
                style = 'bg-emerald-500/20 border-emerald-400 text-emerald-100';
              } else if (isThisSelected) {
                style = 'bg-rose-500/20 border-rose-400 text-rose-100';
              } else {
                style = 'bg-stone-950/40 border-stone-800 text-stone-500';
              }
            }
            return (
              <button
                key={opt.code}
                type="button"
                disabled={Boolean(selected)}
                onClick={() => handleAnswer(opt)}
                className={`flex items-center justify-between gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition cursor-pointer ${style}`}
              >
                <span className="truncate">{opt.name}</span>
                {selected && isThisAnswer && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                )}
                {selected && isThisSelected && !isThisAnswer && (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback + Next */}
        {selected && (
          <div className="mt-5 flex items-center justify-between gap-3">
            <p className={`text-sm font-bold ${isCorrect ? 'text-emerald-300' : 'text-rose-300'}`}>
              {isCorrect
                ? isHi
                  ? 'शाबाश! बिल्कुल सही जवाब 🎉'
                  : 'Awesome! Correct answer 🎉'
                : isHi
                ? `सही जवाब: ${question.answer.name}`
                : `Correct answer: ${question.answer.name}`}
            </p>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 text-xs font-extrabold cursor-pointer hover:scale-105 transition"
            >
              {isHi ? 'अगला' : 'Next'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
