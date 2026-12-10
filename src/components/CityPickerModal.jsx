import React from 'react';
import { X, MapPin, Globe } from 'lucide-react';

export const POPULAR_CITIES = [
  { name: 'Bengaluru', tag: 'Tech & Indie Hub' },
  { name: 'Mumbai', tag: 'IMAX & Bollywood' },
  { name: 'Delhi-NCR', tag: '4DX & Stadiums' },
  { name: 'Hyderabad', tag: 'Tollywood & AMB' },
  { name: 'Chennai', tag: 'Kollywood & Classics' },
];

export default function CityPickerModal({ selectedCity, onSelectCity, onClose }) {
  return (
    <div className="fixed inset-0 bg-[#141824]/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-white/90 backdrop-blur-2xl border border-white/80 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden animate-modal-pop">
        <div className="apple-glass-dark text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#F84464]" />
            <h3 className="font-bold text-base">Select Your City</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/15 rounded-full transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-[#666666] uppercase tracking-wider font-semibold text-center">
            Popular Cities
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {POPULAR_CITIES.map((c) => {
              const isSelected = selectedCity === c.name;
              return (
                <button
                  key={c.name}
                  onClick={() => {
                    onSelectCity(c.name);
                    onClose();
                  }}
                  className={`p-3.5 rounded-2xl border text-left transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                    isSelected
                      ? 'border-[#F84464] bg-[#F84464]/10 text-[#F84464] shadow-sm'
                      : 'bg-white/80 border-gray-200/80 hover:border-[#F84464] text-[#1A1A1A]'
                  }`}
                >
                  <div className="font-bold text-sm">{c.name}</div>
                  <div className="text-[11px] text-[#666666] mt-0.5">{c.tag}</div>
                </button>
              );
            })}

            <button
              onClick={() => {
                onSelectCity('All Cities');
                onClose();
              }}
              className={`p-3.5 rounded-2xl border text-left transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                selectedCity === 'All Cities'
                  ? 'border-[#F84464] bg-[#F84464]/10 text-[#F84464] shadow-sm'
                  : 'bg-white/80 border-gray-200/80 hover:border-[#F84464] text-[#1A1A1A]'
              }`}
            >
              <div className="font-bold text-sm flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-[#F84464]" /> All Cities
              </div>
              <div className="text-[11px] text-[#666666] mt-0.5">Browse Pan-India</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}