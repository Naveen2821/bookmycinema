import React, { useState } from 'react';
import { MapPin, Ticket, Film, Music } from 'lucide-react';

export default function EventCard({ event, showCityBadge, onSelect }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      onClick={() => onSelect(event)}
      className="group cursor-pointer flex flex-col rounded-2xl p-2.5 apple-glass spring-card"
    >
      {/* 2:3 Poster Container */}
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-gradient-to-br from-[#1F2533] via-[#2B3147] to-[#141824]">
        {!imgError && event.poster_url ? (
          <img
            src={event.poster_url}
            alt={event.title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-white">
            {event.category === 'Music Concerts' ? (
              <Music className="w-10 h-10 text-[#F84464] mb-2" />
            ) : (
              <Film className="w-10 h-10 text-[#F84464] mb-2" />
            )}
            <span className="font-black text-base leading-snug">{event.title}</span>
            <span className="text-[11px] text-gray-300 mt-1">{event.language}</span>
          </div>
        )}

        {/* Category Badge */}
        <div className="absolute top-2.5 right-2.5 bg-[#F84464]/95 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
          {event.category === 'Music Concerts' ? 'CONCERT' : 'MOVIE'}
        </div>

        {/* City Pill */}
        {showCityBadge && (
          <div className="absolute top-2.5 left-2.5 bg-black/70 backdrop-blur-md border border-white/20 text-white text-[10px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
            <MapPin className="w-2.5 h-2.5 text-[#F84464]" />
            {event.city}
          </div>
        )}

        {/* Bottom Rating Strip */}
        <div className="absolute bottom-2 inset-x-2 rounded-lg bg-black/75 backdrop-blur-md border border-white/15 text-white px-2.5 py-1.5 flex items-center justify-between text-xs">
          <span className="font-bold flex items-center gap-1">
            <span className="text-[#F84464]">★</span> {event.rating}/10
          </span>
          <span className="text-gray-200 text-[10px] font-medium">{event.votes}</span>
        </div>
      </div>

      {/* Title, Venue & Visible Book Tickets Button */}
      <div className="px-1 pt-2.5 pb-1 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-[15px] text-[#1A1A1A] truncate group-hover:text-[#F84464] transition-colors">
            {event.title}
          </h3>
          <p className="text-xs text-[#666666] truncate mt-0.5">{event.genre}</p>
          <p className="text-[11px] text-[#777777] truncate mt-0.5">{event.venue}</p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(event);
          }}
          className="mt-3 w-full bg-[#F84464] hover:bg-[#E53955] text-white text-xs font-bold py-2 rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer"
        >
          <Ticket className="w-3.5 h-3.5" /> Book Tickets
        </button>
      </div>
    </div>
  );
}