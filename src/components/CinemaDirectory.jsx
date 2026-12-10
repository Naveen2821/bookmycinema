import React from 'react';
import { Building2, ChevronRight } from 'lucide-react';

const CINEMAS_BY_CITY = {
  Bengaluru: [
    'PVR: Nexus Forum, Koramangala',
    'INOX: Garuda Mall, Magrath Road',
    'Cinepolis: Orion Mall, Rajajinagar',
    'PVR: Phoenix Marketcity, Whitefield',
  ],
  Mumbai: [
    'PVR ICON: Phoenix Palladium, Lower Parel',
    'INOX: R-City Mall, Ghatkopar',
    'Cinepolis: Viviana Mall, Thane',
    'PVR: Juhu Dynamics Mall, Mumbai',
  ],
  'Delhi-NCR': [
    'PVR Director’s Cut: Ambience Mall, Vasant Kunj',
    'Cinepolis: DLF Avenue, Saket',
    'INOX: Nehru Place, New Delhi',
    'PVR: Ambience Mall, Gurugram',
  ],
  Hyderabad: [
    'AMB Cinemas: Gachibowli',
    'Prasads Multiplex: Necklace Road',
    'PVR: Next Galleria Mall, Panjagutta',
    'INOX: GVK One, Banjara Hills',
  ],
  Chennai: [
    'Sathyam Cinemas: Royapettah',
    'PVR: Palazzo, Forum Vijaya Mall',
    'INOX: Phoenix Marketcity, Velachery',
    'AGS Cinemas: T. Nagar',
  ],
  'All Cities': [
    'PVR: Phoenix Marketcity, Bengaluru',
    'PVR ICON: Phoenix Palladium, Mumbai',
    'AMB Cinemas: Gachibowli, Hyderabad',
    'Sathyam Cinemas: Royapettah, Chennai',
  ],
};

export default function CinemaDirectory({ city, onSelectCinema }) {
  const cinemas = CINEMAS_BY_CITY[city] || CINEMAS_BY_CITY.Bengaluru;

  return (
    <section className="apple-glass rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#F84464]" />
          <h2 className="text-lg font-bold text-[#1A1A1A]">
            Browse by Cinemas in {city}
          </h2>
        </div>
        <button
          onClick={() => onSelectCinema('')}
          className="text-xs text-[#F84464] font-semibold hover:underline cursor-pointer"
        >
          Clear Filter ›
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {cinemas.map((cinema) => (
          <div
            key={cinema}
            onClick={() => onSelectCinema(cinema.split(':')[0])}
            className="group p-3.5 rounded-xl bg-white/75 border border-white/80 hover:border-[#F84464]/60 hover:bg-white hover:-translate-y-0.5 hover:shadow-md cursor-pointer flex items-center justify-between text-xs font-semibold text-[#1F2533] transition-all duration-200"
          >
            <span className="truncate">{cinema}</span>
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#F84464] group-hover:translate-x-0.5 transition-transform shrink-0" />
          </div>
        ))}
      </div>
    </section>
  );
}