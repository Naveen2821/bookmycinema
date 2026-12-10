import React from 'react';
import { Search, MapPin, Ticket, LogIn, LogOut } from 'lucide-react';

export default function Navbar({
  searchQuery,
  setSearchQuery,
  city,
  onOpenCityPicker,
  currentUser,
  onOpenLogin,
  onSignOut,
  setSelectedCategory,
  onOpenMyTickets,
  ticketCount,
}) {
  const displayName =
    currentUser?.user_metadata?.full_name ||
    currentUser?.user_metadata?.name ||
    currentUser?.email?.split('@')[0] ||
    'Guest';

  const avatarUrl = currentUser?.user_metadata?.avatar_url;

  return (
    <header className="sticky top-0 z-40">
      <div className="apple-glass border-b border-gray-200/80">
        <div className="max-w-[1280px] mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <div
            onClick={() => {
              setSelectedCategory('ALL');
              setSearchQuery('');
            }}
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-[#F84464] flex items-center justify-center text-white font-black text-lg shadow-sm">
              B
            </div>
            <span className="font-extrabold text-xl tracking-tight text-[#1F2533]">
              BookMy<span className="text-[#F84464]">Cinema</span>
            </span>
          </div>

          {/* Search Input */}
          <div className="flex-1 max-w-xl relative hidden sm:block">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for Movies, Events, Concerts, Cinemas..."
              className="w-full bg-[#F5F5F5] hover:bg-gray-100 focus:bg-white text-sm text-[#1A1A1A] pl-10 pr-4 py-2 rounded-full border border-gray-200 focus:border-[#F84464] focus:outline-none transition"
            />
          </div>

          {/* Right Controls: City + My Tickets + User Auth */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenCityPicker}
              className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1F2533] hover:text-[#F84464] px-3 py-1.5 rounded-full hover:bg-gray-100 transition cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-[#F84464]" />
              <span>{city}</span>
            </button>

            <button
              type="button"
              onClick={onOpenMyTickets}
              className="relative flex items-center gap-1.5 bg-[#F84464] hover:bg-[#E53955] text-white text-xs sm:text-sm font-bold px-3.5 py-2 rounded-full shadow-sm transition cursor-pointer"
            >
              <Ticket className="w-4 h-4" />
              <span className="hidden md:inline">My Tickets</span>
              {ticketCount > 0 && (
                <span className="bg-white text-[#F84464] text-[11px] font-extrabold px-1.5 py-0.2 rounded-full">
                  {ticketCount}
                </span>
              )}
            </button>

            {currentUser ? (
              <div className="flex items-center gap-2 bg-[#1F2533] text-white pl-2 pr-2.5 py-1 rounded-full">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-[#F84464] flex items-center justify-center text-[11px] font-bold">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="text-xs font-semibold max-w-[100px] truncate hidden sm:inline">
                  {displayName}
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  title="Sign Out"
                  className="text-gray-300 hover:text-amber-300 p-1 rounded-full cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="flex items-center gap-1.5 bg-[#1F2533] hover:bg-[#2B3147] text-white text-xs sm:text-sm font-bold px-4 py-2 rounded-full shadow-sm transition cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-[#F84464]" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}