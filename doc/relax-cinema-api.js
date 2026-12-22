/**
 * Relax Cinema Frontend API Client (Drop-in helper for Web_frontEnd)
 *
 * Usage in any HTML page:
 *   <script src="relax-cinema-api.js"></script>
 *   <script>
 *     const { data: movies } = await RelaxAPI.getMovies({ genre: 'Action', format: 'IMAX' });
 *   </script>
 *
 * Change API_BASE_URL below once you deploy your backend.
 */
(function (global) {
  const API_BASE_URL = global.RELAX_API_URL || 'http://localhost:5000/api';
  const TOKEN_KEY = 'relax_cinema_token';
  const CLIENT_ID_KEY = 'relax_cinema_client_id';

  function getClientId() {
    let id = localStorage.getItem(CLIENT_ID_KEY);
    if (!id) {
      id = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(CLIENT_ID_KEY, id);
    }
    return id;
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function setToken(token) {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  function toQuery(params = {}) {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        search.set(key, String(value));
      }
    });
    const str = search.toString();
    return str ? `?${str}` : '';
  }

  async function request(path, { method = 'GET', body, auth = false } = {}) {
    const headers = {
      'x-client-id': getClientId(),
    };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    const token = getToken();
    if (token && (auth || true)) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const json = await res.json();
    if (!res.ok) {
      const error = new Error(json.message || `Request failed (${res.status})`);
      error.status = res.status;
      error.errors = json.errors;
      throw error;
    }
    return json;
  }

  const RelaxAPI = {
    getClientId,
    getToken,
    setToken,

    // --- Auth ---
    async register({ fullName, email, phone, password }) {
      const res = await request('/auth/register', {
        method: 'POST',
        body: { fullName, email, phone, password },
      });
      setToken(res.data.token);
      return res;
    },
    async login({ email, password }) {
      const res = await request('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      setToken(res.data.token);
      return res;
    },
    logout() {
      setToken(null);
    },
    getMe: () => request('/auth/me', { auth: true }),
    updateMe: (payload) => request('/auth/me', { method: 'PUT', body: payload, auth: true }),

    // --- Movies (index, list_moives, moive_coming, moive_detail_trailer) ---
    getMovies: (params = {}) => request(`/movies${toQuery({ ...params, clientId: getClientId() })}`),
    getTrendingMovies: () => request('/movies/trending'),
    getUpcomingMovies: (params = {}) => request(`/movies/upcoming${toQuery(params)}`),
    getGenres: () => request('/movies/genres'),
    getMovieDetail: (id) => request(`/movies/${id}${toQuery({ clientId: getClientId() })}`),
    getRelatedMovies: (id, limit = 4) => request(`/movies/${id}/related${toQuery({ limit })}`),

    // --- Cinemas (location.html) ---
    getCinemas: (search) => request(`/cinemas${toQuery({ search })}`),

    // --- Showtimes & 6x8 Seat Map (moive_detail_trailer.html) ---
    getShowtimes: (params) => request(`/showtimes${toQuery(params)}`),
    getSeats: ({ movieId, cinemaId, date, time, format = '2D' }) =>
      request(`/showtimes/seats${toQuery({ movieId, cinemaId, date, time, format })}`),

    // --- Tickets & Price Calculator (ticket.html) ---
    getTicketTypes: () => request('/tickets/types'),
    calculateTicketPrice: (payload) =>
      request('/tickets/calculate', { method: 'POST', body: payload }),

    // --- Food & Drinks (F&B.html) ---
    getFnbMenu: (params = {}) => request(`/fnb${toQuery(params)}`),

    // --- Bookings (moive_detail_trailer.html) ---
    createBooking: (payload) => request('/bookings', { method: 'POST', body: payload }),
    getMyBookings: () => request('/bookings/my-bookings', { auth: true }),
    getBookingByCode: (code) => request(`/bookings/${encodeURIComponent(code)}`),
    cancelBooking: (code, phone) =>
      request(`/bookings/${encodeURIComponent(code)}/cancel${toQuery({ phone })}`, {
        method: 'PATCH',
      }),

    // --- Favorites & Recently Viewed (fav_movie.html & index.html) ---
    getFavorites: (genre) =>
      request(`/favorites${toQuery({ clientId: getClientId(), genre })}`),
    toggleFavorite: (movieId) =>
      request('/favorites/toggle', {
        method: 'POST',
        body: { clientId: getClientId(), movieId },
      }),
    getRecentlyViewed: (limit = 8) =>
      request(`/favorites/recently-viewed${toQuery({ clientId: getClientId(), limit })}`),
    recordView: (movieId) =>
      request('/favorites/recently-viewed', {
        method: 'POST',
        body: { clientId: getClientId(), movieId },
      }),

    // --- Promos & Contact (index.html & contact.html) ---
    getPromos: (type) => request(`/promos${toQuery({ type })}`),
    sendContact: (payload) => request('/contact', { method: 'POST', body: payload }),

    // --- Admin Dashboard (requires admin JWT) ---
    admin: {
      getStats: () => request('/admin/stats', { auth: true }),
      getUsers: () => request('/admin/users', { auth: true }),
      getBookings: (params = {}) => request(`/admin/bookings${toQuery(params)}`, { auth: true }),
      getContacts: () => request('/admin/contacts', { auth: true }),
      updateContactStatus: (id, status) =>
        request(`/admin/contacts/${id}`, { method: 'PATCH', body: { status }, auth: true }),
      createMovie: (payload) => request('/movies', { method: 'POST', body: payload, auth: true }),
      updateMovie: (id, payload) =>
        request(`/movies/${id}`, { method: 'PUT', body: payload, auth: true }),
      deleteMovie: (id) => request(`/movies/${id}`, { method: 'DELETE', auth: true }),
    },
  };

  global.RelaxAPI = RelaxAPI;
})(window);