import React, { useEffect, useState, useCallback } from 'react';
import {
  Users, Clock, CheckCircle2, Share2, X, RotateCcw, ShieldCheck, Lock, LogIn, CreditCard, QrCode
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { supabase } from '../lib/supabase';

const MERCHANT_UPI_ID = '8073134667-ba75@ybl';
const MERCHANT_NAME = 'BookMyCinema';

// Compact symmetrical stadium layout (96 seats total) matching your reference screenshot:
// - Top Block: 2 Recliner rows (6 left + 6 right)
// - Middle Block: 3 wider Prime rows (8 left + 8 right)
// - Bottom Block: 3 Classic rows tapering inward toward the screen (7+7, 6+6, 5+5)
const AUDITORIUM_SECTIONS = [
  {
    id: 'recliner',
    header: '₹440 RECLINER',
    tier: 'RECLINER',
    price: 440,
    rows: [
      { rowLabel: 'A', leftCount: 6, rightCount: 6 },
      { rowLabel: 'B', leftCount: 6, rightCount: 6 },
    ],
  },
  {
    id: 'prime',
    header: '₹320 PRIME',
    tier: 'PRIME',
    price: 320,
    rows: [
      { rowLabel: 'C', leftCount: 8, rightCount: 8 },
      { rowLabel: 'D', leftCount: 8, rightCount: 8 },
      { rowLabel: 'E', leftCount: 8, rightCount: 8 },
    ],
  },
  {
    id: 'classic',
    header: '₹200 CLASSIC',
    tier: 'CLASSIC',
    price: 200,
    rows: [
      { rowLabel: 'F', leftCount: 7, rightCount: 7 },
      { rowLabel: 'G', leftCount: 6, rightCount: 6 },
      { rowLabel: 'H', leftCount: 5, rightCount: 5 },
    ],
  },
];

function buildAllSeats(showKey) {
  const list = [];
  AUDITORIUM_SECTIONS.forEach((sec) => {
    sec.rows.forEach((r) => {
      const totalInRow = r.leftCount + r.rightCount;
      for (let num = 1; num <= totalInRow; num++) {
        const paddedNum = String(num).padStart(2, '0');
        const seatLabel = `${r.rowLabel}${paddedNum}`;
        list.push({
          id: `${showKey}-${seatLabel}`,
          seat_number: seatLabel,
          rowLabel: r.rowLabel,
          num,
          displayNum: paddedNum,
          tier: sec.tier,
          price: sec.price,
          status: 'AVAILABLE',
          user_id: null,
          booked_by: null,
          lobby_code: null,
          payment_id: null,
        });
      }
    });
  });
  return list;
}

function loadRazorpaySdk() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function SeatBookingModal({
  event,
  currentUser,
  userName: propUserName,
  onRequireLogin,
  onClose,
  onTicketBooked,
}) {
  if (!event) return null;

  const userId = currentUser?.id || null;
  const userName =
    propUserName ||
    currentUser?.user_metadata?.full_name ||
    currentUser?.user_metadata?.name ||
    currentUser?.email?.split('@')[0] ||
    'Guest User';

  const showKey = `${event.city}::${event.title}::${event.showtime}`;

  const [bookedRows, setBookedRows] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [activeLobby, setActiveLobby] = useState(null);
  const [qrTick, setQrTick] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null);

  const fetchShowBookings = useCallback(async () => {
    const { data, error } = await supabase
      .from('movie_bookings')
      .select('*')
      .eq('movie_id', showKey);

    if (!error && Array.isArray(data)) {
      setBookedRows(data);
    }
  }, [showKey]);

  useEffect(() => {
    const timer = setInterval(() => setQrTick(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchShowBookings();

    const channel = supabase
      .channel(`movie-bookings-${showKey}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'movie_bookings',
          filter: `movie_id=eq.${showKey}`,
        },
        () => {
          fetchShowBookings();
        }
      )
      .subscribe();

    const poll = setInterval(fetchShowBookings, 2000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(poll);
    };
  }, [fetchShowBookings, showKey]);

  const seats = buildAllSeats(showKey).map((base) => {
    const match = bookedRows.find((r) => r.seat_number === base.seat_number);
    if (!match) return base;
    return {
      ...base,
      dbId: match.id,
      status: match.status,
      user_id: match.user_id,
      booked_by: match.booked_by || 'Booked User',
      lobby_code: match.lobby_code,
      payment_id: match.payment_id,
    };
  });

  const seatMap = new Map(seats.map((s) => [s.seat_number, s]));

  function toggleSeat(seat) {
    if (seat.status === 'BOOKED') {
      const isMine = userId && seat.user_id === userId;
      setStatusBanner({
        type: isMine ? 'success' : 'error',
        text: isMine
          ? `You (${userName}) already booked Seat ${seat.seat_number}!`
          : `Seat ${seat.seat_number} is SOLD (booked by ${seat.booked_by}). You cannot book this seat.`,
      });
      return;
    }
    if (seat.status === 'HELD') {
      setStatusBanner({
        type: 'error',
        text: `Seat ${seat.seat_number} is HELD by ${seat.booked_by} in a Split-Pay lobby.`,
      });
      return;
    }

    setStatusBanner(null);
    setSelectedSeats((prev) =>
      prev.includes(seat.seat_number)
        ? prev.filter((s) => s !== seat.seat_number)
        : [...prev, seat.seat_number]
    );
  }

  async function saveConfirmedSeatsToSupabase(targets, totalAmount, paymentId) {
    const rowsToInsert = targets.map((s) => ({
      user_id: currentUser.id,
      movie_id: showKey,
      movie_title: event.title,
      city: event.city,
      theatre: event.venue,
      showtime: event.showtime,
      seat_number: s.seat_number,
      tier: s.tier,
      price: s.price,
      booked_by: String(userName || 'Guest User'),
      user_email: currentUser.email || '',
      status: 'BOOKED',
      lobby_code: 'DIRECT',
      payment_id: paymentId,
    }));

    const { data, error } = await supabase
      .from('movie_bookings')
      .insert(rowsToInsert)
      .select();

    if (error) {
      setStatusBanner({
        type: 'error',
        text:
          error.code === '23505'
            ? 'One of those seats was just booked by another user!'
            : `Booking save failed: ${error.message}`,
      });
      await fetchShowBookings();
      setSelectedSeats([]);
      return;
    }

    if (data && data.length > 0) {
      setBookedRows((prev) => [...prev, ...data]);
      data.forEach((row) => {
        onTicketBooked({
          id: row.id,
          userId: row.user_id,
          eventTitle: row.movie_title,
          city: row.city,
          venue: row.theatre,
          showtime: row.showtime,
          seatLabel: row.seat_number,
          tier: row.tier,
          price: row.price,
          holder: row.booked_by,
          paymentId: row.payment_id,
        });
      });

      setStatusBanner({
        type: 'success',
        text: `Paid ₹${totalAmount} (${paymentId})! Seats ${data.map((r) => r.seat_number).join(', ')} confirmed.`,
      });
    }

    setSelectedSeats([]);
  }

  async function launchRazorpayCheckout({ amountInRupees, description, onPaymentSuccess }) {
    const razorpayKey = (import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_UAGQxCGRA4IuGT');
    if (!razorpayKey) {
      setStatusBanner({
        type: 'error',
        text: 'Missing VITE_RAZORPAY_KEY_ID in .env file. Add your rzp_test_... key and restart Vite.',
      });
      return;
    }

    setBusy(true);
    setStatusBanner(null);

    const sdkReady = await loadRazorpaySdk();
    if (!sdkReady) {
      setBusy(false);
      setStatusBanner({
        type: 'error',
        text: 'Unable to load Razorpay Checkout SDK. Check your internet connection.',
      });
      return;
    }

    const options = {
      key: razorpayKey,
      amount: amountInRupees * 100,
      currency: 'INR',
      name: 'BookMyCinema',
      description,
      config: {
        display: {
          blocks: {
            upi_qr: {
              name: 'Scan & Pay via UPI QR',
              instruments: [
                {
                  method: 'upi',
                  flows: ['qr', 'collect', 'intent'],
                },
              ],
            },
          },
          sequence: ['block.upi_qr'],
          preferences: {
            show_default_blocks: true,
          },
        },
      },
      prefill: {
        name: userName,
        email: currentUser?.email || '',
        contact: '9876543210',
      },
      notes: {
        movie: event.title,
        venue: event.venue,
        showtime: event.showtime,
      },
      theme: {
        color: '#F84464',
      },
      handler: async function (response) {
        const paymentId = response.razorpay_payment_id || `pay_rzp_${Date.now()}`;
        await onPaymentSuccess(paymentId);
        setBusy(false);
      },
      modal: {
        ondismiss: function () {
          setBusy(false);
          setStatusBanner({
            type: 'error',
            text: 'Payment cancelled. No seats were charged or booked.',
          });
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', function (resp) {
      setBusy(false);
      setStatusBanner({
        type: 'error',
        text: `Razorpay payment failed: ${resp.error?.description || 'Transaction declined'}`,
      });
    });
    rzp.open();
  }

  async function handleBookNowWithRazorpay() {
    if (!currentUser) {
      onRequireLogin();
      return;
    }
    if (selectedSeats.length === 0) return;

    const targets = seats.filter((s) => selectedSeats.includes(s.seat_number));
    const totalAmount = targets.reduce((sum, s) => sum + s.price, 0);

    await launchRazorpayCheckout({
      amountInRupees: totalAmount,
      description: `${event.title} • Seats: ${selectedSeats.join(', ')}`,
      onPaymentSuccess: async (paymentId) => {
        await saveConfirmedSeatsToSupabase(targets, totalAmount, paymentId);
      },
    });
  }

  async function handleConfirmDirectUpiQrPayment() {
    if (!currentUser) {
      onRequireLogin();
      return;
    }
    if (selectedSeats.length === 0) return;

    setBusy(true);
    setStatusBanner(null);

    const targets = seats.filter((s) => selectedSeats.includes(s.seat_number));
    const totalAmount = targets.reduce((sum, s) => sum + s.price, 0);
    const upiRefId = `upi_qr_${Date.now()}`;

    await saveConfirmedSeatsToSupabase(targets, totalAmount, upiRefId);
    setBusy(false);
  }

  async function handleHoldAndCreateLobby() {
    if (!currentUser) {
      onRequireLogin();
      return;
    }
    if (selectedSeats.length === 0) return;

    setBusy(true);
    setStatusBanner(null);

    const lobbyCode = `BMC-${Math.floor(1000 + Math.random() * 9000)}`;
    const targets = seats.filter((s) => selectedSeats.includes(s.seat_number));

    const holdRows = targets.map((s) => ({
      user_id: currentUser.id,
      movie_id: showKey,
      movie_title: event.title,
      city: event.city,
      theatre: event.venue,
      showtime: event.showtime,
      seat_number: s.seat_number,
      tier: s.tier,
      price: s.price,
      booked_by: String(userName || 'Guest User'),
      user_email: currentUser.email || '',
      status: 'HELD',
      lobby_code: lobbyCode,
    }));

    const { data, error } = await supabase
      .from('movie_bookings')
      .insert(holdRows)
      .select();

    setBusy(false);

    if (error) {
      setStatusBanner({
        type: 'error',
        text:
          error.code === '23505'
            ? 'One or more seats were already taken by another user!'
            : `Could not hold seats: ${error.message}`,
      });
      await fetchShowBookings();
      return;
    }

    if (data) {
      setBookedRows((prev) => [...prev, ...data]);
    }
    setActiveLobby(lobbyCode);
    setSelectedSeats([]);
  }

  async function handlePayLobbySeat(seat) {
    if (!currentUser) {
      onRequireLogin();
      return;
    }
    if (seat.status === 'BOOKED') {
      setStatusBanner({
        type: 'error',
        text: `Seat ${seat.seat_number} is already SOLD to ${seat.booked_by}!`,
      });
      return;
    }

    await launchRazorpayCheckout({
      amountInRupees: seat.price,
      description: `${event.title} • Split-Pay Seat ${seat.seat_number}`,
      onPaymentSuccess: async (paymentId) => {
        const { data, error } = await supabase
          .from('movie_bookings')
          .update({
            status: 'BOOKED',
            user_id: currentUser.id,
            booked_by: String(userName || 'Guest User'),
            user_email: currentUser.email || '',
            payment_id: paymentId,
          })
          .eq('movie_id', showKey)
          .eq('seat_number', seat.seat_number)
          .eq('status', 'HELD')
          .select()
          .maybeSingle();

        if (error || !data) {
          setStatusBanner({
            type: 'error',
            text: error ? error.message : `Seat ${seat.seat_number} is no longer available.`,
          });
          await fetchShowBookings();
          return;
        }

        setBookedRows((prev) =>
          prev.map((r) => (r.seat_number === seat.seat_number ? data : r))
        );

        onTicketBooked({
          id: data.id,
          userId: data.user_id,
          eventTitle: data.movie_title,
          city: data.city,
          venue: data.theatre,
          showtime: data.showtime,
          seatLabel: data.seat_number,
          tier: data.tier,
          price: data.price,
          holder: userName,
          paymentId: data.payment_id,
        });

        setStatusBanner({
          type: 'success',
          text: `Paid ₹${seat.price} via Razorpay (${paymentId})! Seat ${seat.seat_number} confirmed.`,
        });
      },
    });
  }

  async function handleResetMySeats() {
    if (!currentUser) return;
    await supabase
      .from('movie_bookings')
      .delete()
      .eq('movie_id', showKey)
      .eq('user_id', currentUser.id);
    await fetchShowBookings();
    setSelectedSeats([]);
    setActiveLobby(null);
    setStatusBanner(null);
  }

  function renderSeatTile(seat) {
    if (!seat) return null;
    const isSelected = selectedSeats.includes(seat.seat_number);
    const isBooked = seat.status === 'BOOKED';
    const isHeld = seat.status === 'HELD';
    const isMine = isBooked && userId && seat.user_id === userId;

    let tileStyle =
      'bg-white border-emerald-500 text-emerald-700 hover:bg-emerald-50 cursor-pointer';

    if (isMine) {
      tileStyle = 'bg-emerald-700 border-emerald-800 text-white cursor-not-allowed';
    } else if (isBooked) {
      tileStyle = 'bg-gray-200 border-gray-300 text-gray-400 cursor-not-allowed';
    } else if (isHeld) {
      tileStyle = 'bg-amber-200 border-amber-400 text-amber-900 cursor-not-allowed';
    } else if (isSelected) {
      tileStyle =
        'bg-[#1EA83C] border-[#1EA83C] text-white font-bold shadow-sm cursor-pointer';
    }

    return (
      <button
        type="button"
        key={seat.id}
        aria-disabled={isBooked || isHeld}
        onClick={() => toggleSeat(seat)}
        title={
          isMine
            ? `YOUR SEAT (${seat.seat_number}) • ₹${seat.price}`
            : isBooked
            ? `SOLD to ${seat.booked_by}`
            : isHeld
            ? `HELD by ${seat.booked_by}`
            : `${seat.seat_number} • ${seat.tier} • ₹${seat.price}`
        }
        className={`w-8 h-9 sm:w-9 sm:h-10 rounded-[4px] border transition flex flex-col items-center justify-center leading-none shrink-0 ${tileStyle}`}
      >
        <span className="font-semibold text-[10px]">{seat.displayNum}</span>
        {!isBooked && !isHeld && (
          <span
            className={`text-[7px] mt-0.5 ${
              isSelected ? 'text-white/95' : 'text-gray-400'
            }`}
          >
            ₹{seat.price}
          </span>
        )}
        {isBooked && (
          <span
            className={`text-[7px] font-bold mt-0.5 ${
              isMine ? 'text-emerald-200' : 'text-gray-400'
            }`}
          >
            {isMine ? 'YOU' : 'SOLD'}
          </span>
        )}
        {isHeld && (
          <span className="text-[7px] font-bold mt-0.5 text-amber-900">
            HELD
          </span>
        )}
      </button>
    );
  }

  const totalSelectedAmount = seats
    .filter((s) => selectedSeats.includes(s.seat_number))
    .reduce((sum, s) => sum + s.price, 0);

  const upiQrUri = `upi://pay?pa=${encodeURIComponent(MERCHANT_UPI_ID)}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${totalSelectedAmount}&cu=INR&tn=${encodeURIComponent(`${event.title} (${selectedSeats.join(',')})`)}`;

  const lobbySeats = seats.filter(
    (s) => s.lobby_code === activeLobby && s.status !== 'AVAILABLE'
  );

  const myBookedSeats = seats.filter(
    (s) => s.status === 'BOOKED' && userId && s.user_id === userId
  );

  const availableCount = seats.filter((s) => s.status === 'AVAILABLE').length;

  return (
    <div className="fixed inset-0 bg-[#141824]/75 backdrop-blur-md z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[94vh] overflow-y-auto shadow-2xl border border-gray-200">
        {/* Top Bar */}
        <div className="bg-[#1F2533] text-white px-5 py-3.5 flex items-center justify-between sticky top-0 z-20">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-base sm:text-lg">{event.title}</h3>
              <span className="text-[11px] bg-[#F84464] px-2.5 py-0.5 rounded-full font-semibold">
                {availableCount}/{seats.length} Available
              </span>
            </div>
            <p className="text-xs text-gray-300 mt-0.5">
              {event.venue} • {event.showtime} • Account:{' '}
              <strong className="text-amber-300">
                {currentUser ? userName : 'Guest (Sign in required)'}
              </strong>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {myBookedSeats.length > 0 && (
              <button
                type="button"
                onClick={handleResetMySeats}
                className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full flex items-center gap-1 text-amber-300 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Cancel My Seats
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 hover:bg-white/15 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {statusBanner && (
            <div
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                statusBanner.type === 'error'
                  ? 'bg-red-50 border border-red-300 text-red-700'
                  : 'bg-emerald-50 border border-emerald-300 text-emerald-800'
              }`}
            >
              {statusBanner.type === 'error' ? (
                <Lock className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{statusBanner.text}</span>
            </div>
          )}

          {/* Symmetrical Stadium Auditorium Layout */}
          <div className="overflow-x-auto pb-1">
            <div className="min-w-[650px] space-y-5">
              {AUDITORIUM_SECTIONS.map((section) => (
                <div key={section.id} className="space-y-2">
                  {/* Centered Tier Header with Subtle Divider Line */}
                  <div className="relative flex items-center justify-center">
                    <div className="border-t border-gray-200 w-full" />
                    <span className="bg-white px-3 text-[11px] font-semibold text-gray-500 tracking-wide shrink-0">
                      {section.header}
                    </span>
                    <div className="border-t border-gray-200 w-full" />
                  </div>

                  {/* Left + Center Aisle + Right Seat Wings */}
                  <div className="space-y-1.5">
                    {section.rows.map((row) => {
                      const leftNums = Array.from(
                        { length: row.leftCount },
                        (_, i) => i + 1
                      );
                      const rightNums = Array.from(
                        { length: row.rightCount },
                        (_, i) => row.leftCount + i + 1
                      );

                      return (
                        <div
                          key={row.rowLabel}
                          className="flex items-center justify-center gap-6"
                        >
                          {/* Left Wing (Right-aligned toward center aisle so bottom rows taper naturally) */}
                          <div className="flex-1 flex items-center justify-end gap-1">
                            <span className="text-[10px] font-bold text-gray-400 mr-1.5">
                              {row.rowLabel}
                            </span>
                            {leftNums.map((num) =>
                              renderSeatTile(
                                seatMap.get(
                                  `${row.rowLabel}${String(num).padStart(2, '0')}`
                                )
                              )
                            )}
                          </div>

                          {/* Right Wing (Left-aligned away from center aisle) */}
                          <div className="flex-1 flex items-center justify-start gap-1">
                            {rightNums.map((num) =>
                              renderSeatTile(
                                seatMap.get(
                                  `${row.rowLabel}${String(num).padStart(2, '0')}`
                                )
                              )
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* 3D Perspective Bottom Screen Indicator */}
              <div className="pt-4 text-center">
                <div
                  className="w-72 h-4 mx-auto bg-gradient-to-b from-sky-200/75 to-sky-50 border-t-2 border-sky-400 shadow-[0_-6px_16px_rgba(56,189,248,0.28)]"
                  style={{
                    clipPath: 'polygon(8% 0%, 92% 0%, 100% 100%, 0% 100%)',
                  }}
                />
                <p className="text-[11px] text-gray-500 mt-1.5 font-medium">
                  All eyes this way please
                </p>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-gray-600 border-t border-b border-gray-100 py-2.5">
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-[4px] border border-emerald-500 bg-white inline-block" />
              Available
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-[4px] bg-[#1EA83C] inline-block" />
              Selected
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-[4px] bg-emerald-700 inline-block" />
              Your Seat
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-[4px] bg-gray-200 border border-gray-300 inline-block" />
              Sold
            </span>
          </div>

          {/* Live Scan & Pay UPI QR Code Panel */}
          {currentUser && selectedSeats.length > 0 && (
            <div className="bg-white border-2 border-dashed border-[#F84464]/50 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1.5 text-center sm:text-left">
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-[#F84464]/10 text-[#F84464] px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                  <QrCode className="w-3 h-3" /> Scan & Pay UPI QR
                </span>
                <h4 className="font-bold text-sm text-[#1F2533]">
                  Scan with GPay, PhonePe, or Paytm to pay ₹{totalSelectedAmount}
                </h4>
                <p className="text-xs text-[#666666]">
                  UPI ID: <span className="font-mono font-semibold text-[#1F2533]">{MERCHANT_UPI_ID}</span>
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleConfirmDirectUpiQrPayment}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-60"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    I&apos;ve Paid via UPI QR — Confirm Ticket
                  </button>
                </div>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-gray-200 shadow-sm shrink-0 text-center">
                <QRCodeSVG value={upiQrUri} size={96} />
                <span className="block text-[9px] font-bold text-gray-500 mt-1">
                  ₹{totalSelectedAmount} • INR
                </span>
              </div>
            </div>
          )}

          {/* Persistent Booking Bar with Razorpay Checkout */}
          <div className="bg-[#F5F5F5] p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-gray-200">
            <div>
              {selectedSeats.length > 0 ? (
                <>
                  <p className="text-sm font-bold text-[#1F2533]">
                    {selectedSeats.length} Ticket(s): {selectedSeats.join(', ')} • Total ₹{totalSelectedAmount}
                  </p>
                  <p className="text-xs text-[#666666]">
                    {currentUser ? (
                      <>Secured by <strong>Razorpay</strong> • Booking as <strong>{userName}</strong></>
                    ) : (
                      <span className="text-[#F84464] font-semibold">Sign in to pay via Razorpay</span>
                    )}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-bold text-[#1F2533]">
                    Tap any available seat above to select
                  </p>
                  <p className="text-xs text-[#666666]">
                    Account: <strong>{currentUser ? userName : 'Not signed in'}</strong>
                  </p>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!currentUser ? (
                <button
                  type="button"
                  onClick={onRequireLogin}
                  className="bg-[#1F2533] hover:bg-[#2B3147] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-full flex items-center gap-1.5 shadow-md transition cursor-pointer"
                >
                  <LogIn className="w-4 h-4 text-[#F84464]" />
                  Sign In to Book
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={busy || selectedSeats.length === 0}
                    onClick={handleBookNowWithRazorpay}
                    className={`text-xs sm:text-sm font-bold px-4 py-2.5 rounded-full flex items-center gap-1.5 transition ${
                      selectedSeats.length === 0
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-[#F84464] hover:bg-[#E53955] text-white shadow-md cursor-pointer'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    {busy
                      ? 'Opening Razorpay...'
                      : selectedSeats.length > 0
                      ? `Pay ₹${totalSelectedAmount} with Razorpay`
                      : 'Select Seats to Pay'}
                  </button>

                  {selectedSeats.length > 0 && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleHoldAndCreateLobby}
                      className="bg-[#1F2533] hover:bg-[#2B3147] text-white text-xs font-semibold px-3.5 py-2.5 rounded-full flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Users className="w-3.5 h-3.5 text-[#F84464]" />
                      Split-Pay Lobby
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Active Split-Pay Group Lobby */}
          {activeLobby && (
            <div className="border border-amber-400 bg-amber-50 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span className="font-bold text-sm text-[#1F2533]">
                    Live Split-Pay Lobby: {activeLobby}
                  </span>
                </div>
                <span className="text-xs bg-amber-200 text-amber-900 px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <Share2 className="w-3 h-3" /> Friends can sign in and pay their seat via Razorpay
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {lobbySeats.map((seat) => (
                  <div
                    key={seat.id}
                    className="bg-white p-3 rounded-xl border border-amber-200 flex items-center justify-between shadow-sm"
                  >
                    <div>
                      <span className="font-bold text-sm">Seat {seat.seat_number}</span>
                      <span className="text-xs text-[#666666] ml-2">
                        ₹{seat.price} ({seat.tier})
                      </span>
                    </div>
                    {seat.status === 'BOOKED' ? (
                      <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> SOLD ({seat.booked_by})
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePayLobbySeat(seat)}
                        className="bg-[#F84464] text-white text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-[#E53955] cursor-pointer"
                      >
                        Pay ₹{seat.price} (Razorpay)
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active User's Own Booked M-Tickets */}
          {myBookedSeats.length > 0 && (
            <div className="space-y-2.5">
              {myBookedSeats.map((seat) => (
                <div
                  key={seat.id}
                  className="bg-[#1F2533] text-white rounded-2xl p-4 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-widest bg-emerald-500 text-white px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Verified Payment Pass
                    </span>
                    <h4 className="font-bold text-base">{event.title}</h4>
                    <p className="text-xs text-gray-300">
                      Seat <strong className="text-white">{seat.seat_number}</strong> ({seat.tier}) • Booked by{' '}
                      <strong className="text-white">{userName}</strong>
                    </p>
                    {seat.payment_id && (
                      <p className="text-[10px] text-emerald-300 font-mono">
                        Txn ID: {seat.payment_id}
                      </p>
                    )}
                    <p className="text-[11px] text-amber-300">
                      Anti-Scalper QR rotates every 15s
                    </p>
                  </div>
                  <div className="bg-white p-2 rounded-xl shrink-0">
                    <QRCodeSVG
                      value={`BMC-${seat.seat_number}-${userId}-${Math.floor(qrTick / 15000)}`}
                      size={74}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}