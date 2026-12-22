-- Relax Cinema Database Schema (SQLite)

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT DEFAULT '',
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user', 'admin')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS movies (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  year INTEGER NOT NULL,
  release_date TEXT NOT NULL,
  duration TEXT NOT NULL,
  duration_minutes INTEGER DEFAULT 0,
  age_rating TEXT DEFAULT 'PG-13',
  genres TEXT NOT NULL,                -- JSON array e.g. ["Action","Sci-Fi"]
  formats TEXT NOT NULL,               -- JSON array e.g. ["2D","3D","IMAX","4DX"]
  overview TEXT NOT NULL,
  director TEXT DEFAULT '',
  cast_list TEXT DEFAULT '[]',         -- JSON array of cast names
  language TEXT DEFAULT 'English',
  rating REAL DEFAULT 0,
  rating_count_label TEXT DEFAULT '',
  poster TEXT DEFAULT '',
  trailer_url TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'now_showing' CHECK(status IN ('now_showing', 'upcoming')),
  is_trending INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS cinemas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  address TEXT NOT NULL,
  opening_hours TEXT NOT NULL DEFAULT 'Daily : 9am - 10pm',
  phone TEXT DEFAULT '',
  image TEXT DEFAULT '',
  map_url TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS showtimes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  movie_id INTEGER NOT NULL,
  cinema_id INTEGER NOT NULL,
  show_date TEXT NOT NULL,             -- YYYY-MM-DD
  show_time TEXT NOT NULL,             -- e.g. "10:30 AM"
  format TEXT NOT NULL CHECK(format IN ('2D', '3D', 'IMAX', '4DX')),
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
  FOREIGN KEY (cinema_id) REFERENCES cinemas(id) ON DELETE CASCADE,
  UNIQUE(movie_id, cinema_id, show_date, show_time, format)
);

CREATE TABLE IF NOT EXISTS ticket_types (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,           -- child, adult, couple, family
  name TEXT NOT NULL,
  age_range TEXT DEFAULT '',
  person_count INTEGER NOT NULL,
  base_price REAL NOT NULL,
  weekend_surcharge REAL NOT NULL DEFAULT 1.0
);

CREATE TABLE IF NOT EXISTS format_surcharges (
  format TEXT PRIMARY KEY CHECK(format IN ('2D', '3D', 'IMAX', '4DX')),
  label TEXT NOT NULL,
  surcharge_per_person REAL NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS fnb_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'combo' CHECK(category IN ('combo', 'popcorn', 'drink')),
  description TEXT DEFAULT '',
  items_included TEXT DEFAULT '[]',    -- JSON array
  price REAL NOT NULL,
  original_price REAL,
  image TEXT DEFAULT '',
  is_best_seller INTEGER NOT NULL DEFAULT 0,
  is_available INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_code TEXT NOT NULL UNIQUE,
  user_id INTEGER,
  movie_id INTEGER NOT NULL,
  cinema_id INTEGER NOT NULL,
  showtime_id INTEGER,
  show_date TEXT NOT NULL,
  show_time TEXT NOT NULL,
  screen_format TEXT NOT NULL CHECK(screen_format IN ('2D', '3D', 'IMAX', '4DX')),
  ticket_type_code TEXT NOT NULL,
  day_type TEXT NOT NULL CHECK(day_type IN ('weekday', 'weekend')),
  seats TEXT NOT NULL,                 -- JSON array e.g. ["C3","C4"]
  fnb_item_id INTEGER,
  fnb_quantity INTEGER NOT NULL DEFAULT 0,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  tickets_subtotal REAL NOT NULL,
  combo_price REAL NOT NULL DEFAULT 0,
  discount_amount REAL NOT NULL DEFAULT 0,
  total_amount REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK(status IN ('confirmed', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (movie_id) REFERENCES movies(id),
  FOREIGN KEY (cinema_id) REFERENCES cinemas(id),
  FOREIGN KEY (showtime_id) REFERENCES showtimes(id),
  FOREIGN KEY (ticket_type_code) REFERENCES ticket_types(code),
  FOREIGN KEY (fnb_item_id) REFERENCES fnb_items(id)
);

CREATE TABLE IF NOT EXISTS booked_seats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id INTEGER NOT NULL,
  movie_id INTEGER NOT NULL,
  cinema_id INTEGER NOT NULL,
  show_date TEXT NOT NULL,
  show_time TEXT NOT NULL,
  screen_format TEXT NOT NULL,
  seat_code TEXT NOT NULL,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  UNIQUE(movie_id, cinema_id, show_date, show_time, screen_format, seat_code)
);

CREATE TABLE IF NOT EXISTS favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id TEXT NOT NULL,
  movie_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
  UNIQUE(client_id, movie_id)
);

CREATE TABLE IF NOT EXISTS recently_viewed (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id TEXT NOT NULL,
  movie_id INTEGER NOT NULL,
  viewed_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
  UNIQUE(client_id, movie_id)
);

CREATE TABLE IF NOT EXISTS promos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL CHECK(type IN ('hero_slide', 'promotion')),
  title TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  badge TEXT DEFAULT '',
  image TEXT DEFAULT '',
  cta_label TEXT DEFAULT '',
  cta_link TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  UNIQUE(type, title)
);

CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'read', 'replied')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_movies_status ON movies(status);
CREATE INDEX IF NOT EXISTS idx_showtimes_lookup ON showtimes(movie_id, cinema_id, show_date);
CREATE INDEX IF NOT EXISTS idx_bookings_phone ON bookings(customer_phone);
CREATE INDEX IF NOT EXISTS idx_booked_seats_lookup ON booked_seats(movie_id, cinema_id, show_date, show_time, screen_format);
CREATE INDEX IF NOT EXISTS idx_favorites_client ON favorites(client_id);
CREATE INDEX IF NOT EXISTS idx_recently_viewed_client ON recently_viewed(client_id, viewed_at DESC);