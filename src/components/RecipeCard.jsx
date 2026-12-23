import { useEffect, useState } from 'react';
import { UtensilsCrossed, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';

const MEAL_API = 'https://www.themealdb.com/api/json/v1/1/search.php?s=';

export default function RecipeCard({ query, lang = 'en' }) {
  const isHi = lang === 'hi';
  const [meal, setMeal] = useState(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const cleaned = query.replace(/food|cuisine|dish|recipe|traditional|indian|italian|japanese|mexican/gi, '').trim();
    const searchTerm = cleaned.split(' ').slice(0, 2).join(' ').trim();
    if (!searchTerm || searchTerm.length < 3) {
      setMeal(null);
      return;
    }

    let cancelled = false;
    fetch(`${MEAL_API}${encodeURIComponent(searchTerm)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) {
          setMeal(data?.meals?.[0] || null);
          setExpanded(false);
        }
      })
      .catch(() => {
        if (!cancelled) setMeal(null);
      });

    return () => {
      cancelled = true;
    };
  }, [query]);

  if (!meal) return null;

  const ingredients = [];
  for (let i = 1; i <= 12; i++) {
    const ing = meal[`strIngredient${i}`]?.trim();
    const measure = meal[`strMeasure${i}`]?.trim();
    if (ing) ingredients.push(measure ? `${measure} ${ing}` : ing);
  }

  return (
    <section className="animate-modal-pop mb-8 rounded-3xl bg-gradient-to-br from-stone-900/95 via-stone-900/90 to-rose-950/35 backdrop-blur-xl border border-rose-400/30 p-5 sm:p-6 shadow-2xl">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300 mb-3">
        <UtensilsCrossed className="w-4 h-4" />
        <span>{isHi ? 'रेसिपी और सामग्री (Recipe & Ingredients)' : 'Recipe & Ingredients'}</span>
        <span className="ml-auto px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-400/30 text-[10px] text-rose-200">
          {meal.strArea} • {meal.strCategory}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start">
        <img
          src={meal.strMealThumb}
          alt={meal.strMeal}
          className="w-full sm:w-36 h-32 object-cover rounded-2xl border border-white/15 shrink-0"
        />
        <div className="flex-1 min-w-0">
          <h3 className="text-lg sm:text-xl font-extrabold text-white mb-2">
            {meal.strMeal}
          </h3>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {ingredients.map((item) => (
              <span
                key={item}
                className="px-2.5 py-1 rounded-full bg-stone-950/70 border border-white/10 text-[11px] text-stone-200"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setExpanded((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-semibold cursor-pointer"
            >
              {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              {expanded
                ? isHi ? 'रेसिपी छुपाएँ' : 'Hide Steps'
                : isHi ? 'बनाने की विधि देखें' : 'Show Cooking Steps'}
            </button>
            {meal.strYoutube && (
              <a
                href={meal.strYoutube}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-xs font-semibold"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {isHi ? 'वीडियो देखें' : 'Watch Video'}
              </a>
            )}
          </div>

          {expanded && (
            <p className="mt-3 text-xs sm:text-sm text-stone-300 leading-relaxed whitespace-pre-line bg-stone-950/60 border border-white/10 rounded-2xl p-4">
              {meal.strInstructions}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
