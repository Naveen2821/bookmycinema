import React from 'react';
import { Film, Music, Sparkles } from 'lucide-react';

const CATEGORIES = [
  { label: 'All Movies & Concerts', value: 'ALL', icon: Sparkles },
  { label: 'Movies', value: 'Movies', icon: Film },
  { label: 'Music Concerts', value: 'Music Concerts', icon: Music },
];

export default function CategoryStrip({ selectedCategory, setSelectedCategory }) {
  return (
    <section>
      <div className="grid grid-cols-3 gap-4 max-w-2xl">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.value;
          return (
            <button
              key={cat.label}
              onClick={() => setSelectedCategory(cat.value)}
              className={`group flex items-center justify-center gap-3 p-3.5 rounded-2xl transition-all duration-300 cursor-pointer ${
                isSelected
                  ? 'bg-gradient-to-br from-[#F84464] to-[#D92B4B] text-white shadow-lg shadow-[#F84464]/25 -translate-y-1'
                  : 'apple-glass text-[#1A1A1A] hover:-translate-y-1 hover:border-[#F84464]/50'
              }`}
            >
              <div
                className={`p-2 rounded-xl transition-transform duration-300 group-hover:scale-110 ${
                  isSelected ? 'bg-white/20' : 'bg-[#F84464]/10'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${
                    isSelected ? 'text-white' : 'text-[#F84464]'
                  }`}
                />
              </div>
              <span className="text-xs sm:text-sm font-bold tracking-tight">
                {cat.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}