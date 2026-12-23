import { useState } from 'react';
import { Briefcase, Plus, Trash2, X, CheckCircle2, Circle } from 'lucide-react';

export default function BucketListModal({
  items,
  onAdd,
  onToggle,
  onRemove,
  lang = 'en',
  onClose,
}) {
  const isHi = lang === 'hi';
  const [place, setPlace] = useState('');
  const [note, setNote] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!place.trim()) return;
    onAdd({
      id: String(Date.now()),
      place: place.trim(),
      note: note.trim(),
      done: false,
    });
    setPlace('');
    setNote('');
  };

  return (
    <div
      className="animate-backdrop-fade fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-xl flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-pop max-w-lg w-full max-h-[85vh] rounded-3xl bg-stone-900 border border-amber-400/35 p-5 sm:p-6 shadow-2xl flex flex-col"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-stone-950" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white">
                {isHi ? 'ट्रैवल बकेट लिस्ट' : 'Trip Bucket List'}
              </h2>
              <p className="text-[11px] text-amber-300">
                {isHi ? 'अपनी ड्रीम ट्रिप प्लान करें' : 'Plan your dream destinations'}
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

        <form onSubmit={handleSubmit} className="space-y-2 mb-4">
          <input
            type="text"
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            placeholder={isHi ? 'जगह या देश का नाम (जैसे: Japan)' : 'Destination (e.g., Kyoto, Japan)'}
            className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3 py-2 text-sm text-white placeholder-stone-500 focus:outline-none"
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={isHi ? 'नोट (वैकल्पिक)' : 'Note (optional)'}
              className="flex-1 bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3 py-2 text-xs text-white placeholder-stone-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 font-bold text-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {isHi ? 'जोड़ें' : 'Add'}
            </button>
          </div>
        </form>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {items.length === 0 ? (
            <p className="text-center text-xs text-stone-400 py-8">
              {isHi
                ? 'अभी कोई जगह नहीं जोड़ी गई है। ऊपर से अपनी पहली ड्रीम ट्रिप जोड़ें!'
                : 'Your bucket list is empty. Add your first dream destination above!'}
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-2.5 p-3 rounded-2xl bg-stone-950/70 border border-white/10"
              >
                <button
                  type="button"
                  onClick={() => onToggle(item.id)}
                  className="mt-0.5 cursor-pointer text-amber-400"
                >
                  {item.done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Circle className="w-4 h-4" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div
                    className={`text-sm font-semibold ${
                      item.done ? 'line-through text-stone-500' : 'text-white'
                    }`}
                  >
                    {item.place}
                  </div>
                  {item.note && (
                    <div className="text-xs text-stone-400 mt-0.5">{item.note}</div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  className="text-stone-500 hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
