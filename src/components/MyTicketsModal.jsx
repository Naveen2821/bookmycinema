import React, { useEffect, useState } from 'react';
import { X, Ticket, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function MyTicketsModal({ tickets, userName, onClose }) {
  const [qrTick, setQrTick] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setQrTick(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 bg-[#141824]/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-white/95 backdrop-blur-2xl border border-white/80 rounded-3xl max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl animate-modal-pop">
        <div className="apple-glass-dark text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ticket className="w-5 h-5 text-[#F84464]" />
            <h3 className="font-bold text-base">
              {userName ? `${userName}'s M-Tickets` : 'My BookMyCinema M-Tickets'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/15 rounded-full transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {tickets.length === 0 ? (
            <p className="text-sm text-[#666666] text-center py-8">
              No tickets booked by <strong>{userName}</strong> yet. Select any movie or concert to book seats!
            </p>
          ) : (
            tickets.map((t) => (
              <div
                key={t.id}
                className="apple-glass-dark text-white rounded-2xl p-4 flex items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-wider bg-[#F84464] text-white px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Live Rotating Pass
                  </span>
                  <h4 className="font-bold text-sm text-white">{t.eventTitle}</h4>
                  <p className="text-xs text-gray-300">
                    {t.venue} ({t.city})
                  </p>
                  <p className="text-xs text-gray-200">
                    Seat <strong className="text-white">{t.seatLabel}</strong> ({t.tier}) • Paid ₹{t.price} by{' '}
                    <strong className="text-white">{t.holder}</strong>
                  </p>
                </div>
                <div className="bg-white p-2 rounded-xl shrink-0">
                  <QRCodeSVG
                    value={`BMC-${t.seatLabel}-${t.holder}-${Math.floor(qrTick / 15000)}`}
                    size={72}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}