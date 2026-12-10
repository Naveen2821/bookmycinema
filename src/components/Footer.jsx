import React from 'react';
import { Ticket, Headphones, MailCheck, Newspaper } from 'lucide-react';

export default function Footer({ onOpenMyTickets }) {
  return (
    <>
      <section className="bg-[#1F2533] text-white py-5 mt-8">
        <div className="max-w-[1280px] mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Ticket className="w-9 h-9 text-[#F84464] shrink-0" />
            <div>
              <h3 className="font-bold text-base">List your Movie or Concert</h3>
              <p className="text-xs sm:text-sm text-gray-300">
                Got a film screening, live gig, or stadium concert? Partner with us &amp; get listed on BookMyCinema
              </p>
            </div>
          </div>
          <button className="bg-[#F84464] hover:bg-[#E53955] text-white text-sm font-semibold px-5 py-2.5 rounded-full shrink-0 transition cursor-pointer">
            Contact today!
          </button>
        </div>
      </section>

      <section className="bg-[#2B3147] text-gray-300 py-6 border-t border-gray-700">
        <div className="max-w-[1280px] mx-auto px-4 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="flex flex-col items-center gap-2">
            <Headphones className="w-7 h-7 text-gray-400" />
            <span className="text-xs tracking-wider font-medium">24/7 CUSTOMER CARE</span>
          </div>
          <button
            onClick={onOpenMyTickets}
            className="flex flex-col items-center gap-2 hover:text-white cursor-pointer transition"
          >
            <MailCheck className="w-7 h-7 text-gray-400" />
            <span className="text-xs tracking-wider font-medium">RESEND BOOKING CONFIRMATION</span>
          </button>
          <div className="flex flex-col items-center gap-2">
            <Newspaper className="w-7 h-7 text-gray-400" />
            <span className="text-xs tracking-wider font-medium">SUBSCRIBE TO THE NEWSLETTER</span>
          </div>
        </div>
      </section>

      <footer className="bg-[#333545] text-gray-400 text-xs py-8">
        <div className="max-w-[1280px] mx-auto px-4 space-y-5">
          <div>
            <p className="text-gray-300 font-semibold uppercase mb-1">Blockbuster Movies Now Showing</p>
            <p>Baahubali 2: The Conclusion | KGF: Chapter 2 | Pushpa 2: The Rule | Kalki 2898 AD | RRR | Jawan | Kantara: Chapter 1 | Ramayana | Coolie</p>
          </div>
          <div>
            <p className="text-gray-300 font-semibold uppercase mb-1">Live Music Concerts &amp; Tours</p>
            <p>Coldplay: Music of the Spheres | Arijit Singh Live | Diljit Dosanjh: Dil-Luminati | Anirudh Ravichander: Hukum</p>
          </div>
          <div>
            <p className="text-gray-300 font-semibold uppercase mb-1">Cinemas &amp; Venues in Top Cities</p>
            <p>Bengaluru | Hyderabad | Mumbai | Delhi-NCR | Chennai</p>
          </div>
          <div className="border-t border-gray-600 pt-6 text-center text-[11px] text-gray-400">
            Copyright 2026 © BookMyCinema Entertainment Pvt. Ltd. All Rights Reserved.
          </div>
        </div>
      </footer>
    </>
  );
}