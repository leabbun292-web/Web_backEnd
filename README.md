# Relax Cinema Backend API

REST API backend for the **Relax Cinema** frontend ([Web_frontEnd](https://leabbun292-web.github.io/Web_frontEnd/index.html)), built with **Node.js (v22.5+ / v24)**, **Express 5**, built-in **SQLite (`node:sqlite`)**, and zero-dependency **JWT + scrypt Auth**.

## Quick Start

```powershell
cd backend
npm install
copy .env.example .env
npm run seed
npm run dev
```

- Server: `http://localhost:5000`
- Health check: `GET http://localhost:5000/api/health`
- Default Admin (from `.env`): `admin@relaxcinema.com` / `Admin@12345`

## Frontend Connection

Drop [docs/relax-cinema-api.js](docs/relax-cinema-api.js) into your **Relax Cinema** frontend folder and include it in your HTML pages:

```html
<script src="relax-cinema-api.js"></script>
<script>
  // Example: load movies on list_moives.html
  RelaxAPI.getMovies({ status: 'now_showing', genre: 'Action' })
    .then(res => console.log(res.data));

  // Example: toggle favorite heart icon
  RelaxAPI.toggleFavorite(1).then(res => console.log(res.data.isFavorite));

  // Example: book tickets on moive_detail_trailer.html
  RelaxAPI.createBooking({
    movieId: 1,
    cinemaId: 1,
    showDate: '2026-12-21',
    showTime: '10:30 AM',
    screenFormat: 'IMAX',
    ticketTypeCode: 'couple',
    seats: ['E4', 'E5'],
    fnbItemId: 1,
    fnbQuantity: 1,
    customerName: 'Sokha',
    customerPhone: '0961234567'
  });
</script>
```

## API Endpoints

### Auth & Profile
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register a new user account (`fullName`, `email`, `phone`, `password`) |
| POST | `/api/auth/login` | Public | Log in and receive `{ user, token }` |
| GET | `/api/auth/me` | User / Admin | Get current logged-in user profile |
| PUT | `/api/auth/me` | User / Admin | Update `fullName` / `phone` |

### Admin Dashboard (Requires `Authorization: Bearer <admin-token>`)
| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/admin/stats` | Dashboard totals (movies, users, bookings, revenue, unread messages) |
| GET | `/api/admin/users` | List all registered users |
| GET | `/api/admin/bookings` | List all bookings (`?phone=&movieId=&cinemaId=&status=`) |
| GET | `/api/admin/contacts` | List all contact form inquiries |
| PATCH | `/api/admin/contacts/:id` | Update message status (`new`, `read`, `replied`) |

### Movies, Cinemas, Showtimes, Tickets, F&B, Bookings, Favorites, Promos & Contact
| Group | Method | Endpoint | Access | Description |
| --- | --- | --- | --- | --- |
| Health | GET | `/api/health` | Public | Server status check |
| Movies | GET | `/api/movies` | Public | List movies (`?status=&genre=&format=&search=&date=&sort=&trending=true&limit=&page=`) |
| Movies | GET | `/api/movies/trending` | Public | Trending movies |
| Movies | GET | `/api/movies/upcoming` | Public | Upcoming movies |
| Movies | GET | `/api/movies/genres` | Public | Available genres |
| Movies | GET | `/api/movies/:id` | Public | Movie detail & trailer |
| Movies | GET | `/api/movies/:id/related` | Public | Related movies |
| Movies | POST | `/api/movies` | **Admin** | Create movie |
| Movies | PUT | `/api/movies/:id` | **Admin** | Update movie |
| Movies | DELETE | `/api/movies/:id` | **Admin** | Delete movie |
| Cinemas | GET | `/api/cinemas` | Public | List cinema branches (`?search=`) |
| Cinemas | GET | `/api/cinemas/:id` | Public | Cinema branch detail |
| Showtimes | GET | `/api/showtimes` | Public | List showtimes (`?movieId=&cinemaId=&date=&format=`) |
| Showtimes | GET | `/api/showtimes/seats` | Public | 6×8 seat map availability |
| Tickets | GET | `/api/tickets/types` | Public | Ticket types & format surcharges |
| Tickets | GET/POST | `/api/tickets/calculate` | Public | Price calculator (weekday/weekend, Wednesday B1G1, F&B) |
| F&B | GET | `/api/fnb` | Public | Food & Drinks menu (`?category=&bestSeller=true`) |
| F&B | GET | `/api/fnb/:id` | Public | Single F&B item |
| Bookings | POST | `/api/bookings` | Public / User | Create booking (guest or linked to logged-in user) |
| Bookings | GET | `/api/bookings/my-bookings` | User / Admin | Logged-in user's bookings |
| Bookings | GET | `/api/bookings` | **Admin** | All bookings |
| Bookings | GET | `/api/bookings/:code` | Public | Look up booking by code or ID |
| Bookings | PATCH | `/api/bookings/:code/cancel` | Owner / Admin / `?phone=` | Cancel booking & release seats |
| Favorites | GET | `/api/favorites` | Public | Favorite movies (`?clientId=&genre=`) |
| Favorites | POST | `/api/favorites` | Public | Add favorite |
| Favorites | POST | `/api/favorites/toggle` | Public | Toggle favorite |
| Favorites | DELETE | `/api/favorites/:movieId` | Public | Remove favorite (`?clientId=`) |
| Recently Viewed | GET/POST | `/api/favorites/recently-viewed` | Public | Get or record recently viewed movies |
| Promos | GET | `/api/promos` | Public | Hero carousel slides & promotions |
| Contact | POST | `/api/contact` | Public | Submit contact message |
| Contact | GET | `/api/contact` | **Admin** | List contact messages |