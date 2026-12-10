# 🎬 BookMyCinema

**BookMyCinema** is a full-stack movie, concert, and live event ticket booking web application built with **React (Vite)**, **Tailwind CSS**, **Supabase**, and **Razorpay**. It features Google OAuth & Email/Password authentication, an interactive symmetrical stadium auditorium seat map with tiered pricing, real-time cross-device seat locking, Split-Pay group lobbies, Razorpay & UPI QR payments, and rotating anti-scalper M-Ticket QR passes.

---

## ✨ Key Features

- **Real User Authentication (Supabase Auth):**
  - Sign in with **Google OAuth** or **Email & Password**.
  - Per-user M-Ticket isolation (`My Tickets` displays only the signed-in user's passes).
- **Interactive Stadium Auditorium Seat Map:**
  - Symmetrical stadium seating with center aisle and tiered pricing:
    - **₹440 RECLINER** (Rows `A`–`B`)
    - **₹320 PRIME** (Rows `C`–`E`)
    - **₹200 CLASSIC** (Rows `F`–`H`, tapered toward the screen)
  - Real-time status indicators: **Available**, **Selected**, **Your Seat**, **Held**, and **Sold**.
- **Real-Time Multi-Device Seat Locking (Supabase Realtime):**
  - Instant seat synchronization across browsers and devices using PostgreSQL logical replication (`supabase_realtime`) backed by a `UNIQUE (movie_id, seat_number)` database constraint to prevent double-booking.
- **Split-Pay Group Lobbies:**
  - Temporarily hold multiple seats under a shareable lobby code (`BMC-XXXX`) so friends can sign in and pay for their individual seats.
- **Integrated Payments (Razorpay & UPI QR):**
  - **Razorpay Checkout** (`INR`) with prefilled user details and `payment_id` transaction tracking.
  - **Dynamic Scan & Pay UPI QR Code** that auto-calculates the exact selected seat total for GPay, PhonePe, and Paytm.
- **Anti-Scalper M-Tickets:**
  - Digital passes featuring dynamic QR codes that rotate every 15 seconds.
- **Multi-City & Category Filtering:**
  - Browse across cities, filter by **Movies**, **Concerts**, and **Live Shows**, search by title/venue/genre, and explore the **Cinema Directory**.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide Icons |
| **Authentication** | Supabase Auth (Google OAuth + Email/Password) |
| **Database & Realtime** | Supabase PostgreSQL, Row Level Security (RLS), Realtime Subscriptions |
| **Payments** | Razorpay Checkout SDK (Test Mode), `qrcode.react` (UPI QR & M-Ticket QR) |
| **Deployment** | Vercel & GitHub |

## 👥 Project Team

| Role | Name | Contributions |
| :--- | :--- | :--- |
| **Team Lead** | [**Naveen**](https://github.com/Naveen2821) (K Naveen Nayak) | Full-Stack Architecture, Supabase Auth & Realtime Seat Sync, Razorpay & UPI Payment Integration, Vercel Deployment |
| **Co-Lead** | [**Manoj**](https://github.com/Manoj-LE) | Interactive Stadium Auditorium Seat Matrix, Tiered Pricing Logic & Split-Pay Group Lobbies |
| **Team Member** | [**Sanketh**](https://github.com/sanketh-46) | Authentication UI (`LoginModal`), Navigation Bar & City Picker |
| **Team Member** | [**Rohini**](https://github.com/rohinigogula149-byte) | Event Catalog, Cinema Directory, Anti-Scalper Rotating QR M-Ticket Wallet & Testing |
---

## 📁 Project Structure

```text
bookmycinema/
├── index.html
├── package.json
├── .env                          # Environment variables (excluded from Git)
└── src/
    ├── main.jsx
    ├── App.jsx                   # Root layout, auth state, filtering & modals
    ├── lib/
    │   └── supabase.js           # Supabase client initialization
    ├── data/
    │   └── fallbackEvents.js     # Curated catalog of 24 movies & live events
    └── components/
        ├── Navbar.jsx            # Search bar, city picker, My Tickets & user profile
        ├── CategoryStrip.jsx     # Category filter pills
        ├── EventCard.jsx         # Movie & concert poster cards
        ├── CinemaDirectory.jsx   # Theatre & venue directory
        ├── SeatBookingModal.jsx  # Auditorium seat matrix, UPI QR, Razorpay & Split-Pay
        ├── LoginModal.jsx        # Google OAuth & Email Sign In / Sign Up modal
        ├── MyTicketsModal.jsx    # Private M-Ticket wallet with rotating QR codes
        ├── CityPickerModal.jsx   # City selection modal
        └── Footer.jsx            # App footer & quick links
