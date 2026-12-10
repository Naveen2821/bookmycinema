import React, { useEffect, useState, useCallback } from 'react';
import { ChevronRight } from 'lucide-react';
import { supabase } from './lib/supabase';
import { FALLBACK_EVENTS } from './data/fallbackEvents';
import Navbar from './components/Navbar';
import CategoryStrip from './components/CategoryStrip';
import EventCard from './components/EventCard';
import CinemaDirectory from './components/CinemaDirectory';
import Footer from './components/Footer';
import SeatBookingModal from './components/SeatBookingModal';
import MyTicketsModal from './components/MyTicketsModal';
import CityPickerModal from './components/CityPickerModal';
import LoginModal from './components/LoginModal';

export default function App() {
  const [events, setEvents] = useState(FALLBACK_EVENTS);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [city, setCity] = useState('All Cities');
  const [showCityModal, setShowCityModal] = useState(false);

  const [currentUser, setCurrentUser] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const [activeEvent, setActiveEvent] = useState(null);
  const [bookedTickets, setBookedTickets] = useState([]);
  const [showTicketsModal, setShowTicketsModal] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setCurrentUser(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user ?? null);
      if (session?.user) {
        setShowLoginModal(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchMovieBookings = useCallback(async () => {
    const { data, error } = await supabase
      .from('movie_bookings')
      .select('*')
      .eq('status', 'BOOKED')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      const mapped = data.map((row) => ({
        id: row.id,
        userId: row.user_id,
        eventTitle: row.movie_title,
        city: row.city,
        venue: row.theatre,
        showtime: row.showtime,
        seatLabel: row.seat_number,
        tier: row.tier,
        price: row.price,
        holder: row.booked_by || 'Booked User',
      }));
      setBookedTickets(mapped);
    }
  }, []);

  useEffect(() => {
    async function fetchEvents() {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('rating', { ascending: false });

      if (!error && Array.isArray(data) && data.length > 0) {
        setEvents(data);
      }
    }

    fetchEvents();
    fetchMovieBookings();

    const channel = supabase
      .channel('movie-bookings-global')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'movie_bookings' },
        () => {
          fetchMovieBookings();
        }
      )
      .subscribe();

    const poll = setInterval(fetchMovieBookings, 3000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(poll);
    };
  }, [fetchMovieBookings]);

  async function handleSignOut() {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setShowTicketsModal(false);
  }

  function handleOpenMyTickets() {
    if (!currentUser) {
      setShowLoginModal(true);
      return;
    }
    setShowTicketsModal(true);
  }

  function handleTicketBooked(newTicket) {
    setBookedTickets((prev) => [newTicket, ...prev]);
    fetchMovieBookings();
  }

  const userTickets = currentUser
    ? bookedTickets.filter((t) => t.userId === currentUser.id)
    : [];

  const displayName =
    currentUser?.user_metadata?.full_name ||
    currentUser?.user_metadata?.name ||
    currentUser?.email?.split('@')[0] ||
    'User';

  const filteredEvents = events.filter((ev) => {
    const matchesCity = city === 'All Cities' || ev.city === city;
    const matchesCategory =
      selectedCategory === 'ALL' || ev.category === selectedCategory;
    const matchesSearch =
      ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.genre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.city.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCity && matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen flex flex-col text-[#1A1A1A]">
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        city={city}
        onOpenCityPicker={() => setShowCityModal(true)}
        currentUser={currentUser}
        onOpenLogin={() => setShowLoginModal(true)}
        onSignOut={handleSignOut}
        setSelectedCategory={setSelectedCategory}
        onOpenMyTickets={handleOpenMyTickets}
        ticketCount={userTickets.length}
      />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 py-6 space-y-8">
        <CategoryStrip
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl md:text-2xl font-bold text-[#1A1A1A]">
              {selectedCategory === 'ALL'
                ? `Movies & Concerts (${filteredEvents.length})`
                : `${selectedCategory} (${filteredEvents.length})`}
            </h2>
            <button
              onClick={() => {
                setCity('All Cities');
                setSelectedCategory('ALL');
                setSearchQuery('');
              }}
              className="text-sm font-semibold text-[#F84464] flex items-center hover:underline cursor-pointer"
            >
              Show All 24 Shows <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="apple-glass rounded-2xl p-10 text-center">
              <p className="text-sm text-[#666666]">
                No shows matched your filter in {city}.
              </p>
              <button
                onClick={() => {
                  setCity('All Cities');
                  setSelectedCategory('ALL');
                  setSearchQuery('');
                }}
                className="mt-3 text-xs font-semibold text-[#F84464] hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
              {filteredEvents.map((ev) => (
                <EventCard
                  key={ev.id}
                  event={ev}
                  showCityBadge={city === 'All Cities'}
                  onSelect={(selected) => setActiveEvent(selected)}
                />
              ))}
            </div>
          )}
        </section>

        <CinemaDirectory
          city={city}
          onSelectCinema={(cinemaPrefix) => setSearchQuery(cinemaPrefix)}
        />
      </main>

      <Footer onOpenMyTickets={handleOpenMyTickets} />

      {showCityModal && (
        <CityPickerModal
          selectedCity={city}
          onSelectCity={(newCity) => {
            setCity(newCity);
            setSearchQuery('');
          }}
          onClose={() => setShowCityModal(false)}
        />
      )}

      {showLoginModal && (
        <LoginModal
          onClose={() => setShowLoginModal(false)}
          onAuthSuccess={(user) => {
            setCurrentUser(user);
            setShowLoginModal(false);
          }}
        />
      )}

      {activeEvent && (
        <SeatBookingModal
          event={activeEvent}
          currentUser={currentUser}
          userName={displayName}
          onRequireLogin={() => setShowLoginModal(true)}
          onClose={() => setActiveEvent(null)}
          onTicketBooked={handleTicketBooked}
        />
      )}

      {showTicketsModal && (
        <MyTicketsModal
          tickets={userTickets}
          userName={displayName}
          onClose={() => setShowTicketsModal(false)}
        />
      )}
    </div>
  );
}