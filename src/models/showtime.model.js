const { db } = require('../config/database');

const SEAT_ROWS = ['A', 'B', 'C', 'D', 'E', 'F'];
const SEAT_COLS = 8;
const VIP_ROWS = new Set(['E', 'F']);

function findShowtimes({ movieId, cinemaId, date, format } = {}) {
  const conditions = [];
  const params = [];

  if (movieId) {
    conditions.push('s.movie_id = ?');
    params.push(Number(movieId));
  }
  if (cinemaId) {
    conditions.push('s.cinema_id = ?');
    params.push(Number(cinemaId));
  }
  if (date) {
    conditions.push('s.show_date = ?');
    params.push(date);
  }
  if (format) {
    conditions.push('UPPER(s.format) = UPPER(?)');
    params.push(format);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT s.*, c.name AS cinema_name, m.title AS movie_title
       FROM showtimes s
       JOIN cinemas c ON c.id = s.cinema_id
       JOIN movies m ON m.id = s.movie_id
       ${whereClause}
       ORDER BY s.show_date ASC, s.id ASC`
    )
    .all(...params);

  return rows.map((row) => ({
    id: row.id,
    movieId: row.movie_id,
    movieTitle: row.movie_title,
    cinemaId: row.cinema_id,
    cinemaName: row.cinema_name,
    showDate: row.show_date,
    showTime: row.show_time,
    format: row.format,
  }));
}

function findShowtimeByDetails({ movieId, cinemaId, showDate, showTime, format }) {
  return db
    .prepare(
      `SELECT * FROM showtimes
       WHERE movie_id = ? AND cinema_id = ? AND show_date = ? AND show_time = ? AND UPPER(format) = UPPER(?)`
    )
    .get(Number(movieId), Number(cinemaId), showDate, showTime, format);
}

function getOccupiedSeatCodes({ movieId, cinemaId, showDate, showTime, format }) {
  const rows = db
    .prepare(
      `SELECT seat_code FROM booked_seats
       WHERE movie_id = ? AND cinema_id = ? AND show_date = ? AND show_time = ? AND UPPER(screen_format) = UPPER(?)`
    )
    .all(Number(movieId), Number(cinemaId), showDate, showTime, format);
  return rows.map((r) => r.seat_code);
}

function getSeatMap({ movieId, cinemaId, showDate, showTime, format }) {
  const occupied = new Set(
    getOccupiedSeatCodes({ movieId, cinemaId, showDate, showTime, format })
  );

  const seats = [];
  for (const row of SEAT_ROWS) {
    for (let col = 1; col <= SEAT_COLS; col += 1) {
      const code = `${row}${col}`;
      seats.push({
        code,
        row,
        col,
        isVip: VIP_ROWS.has(row),
        isOccupied: occupied.has(code),
      });
    }
  }

  return {
    rows: SEAT_ROWS,
    cols: SEAT_COLS,
    vipRows: Array.from(VIP_ROWS),
    totalSeats: seats.length,
    occupiedCount: occupied.size,
    availableCount: seats.length - occupied.size,
    occupiedSeats: Array.from(occupied),
    seats,
  };
}

function isValidSeatCode(code) {
  if (typeof code !== 'string') return false;
  const match = /^([A-F])([1-8])$/i.exec(code.trim());
  return Boolean(match);
}

module.exports = {
  SEAT_ROWS,
  SEAT_COLS,
  VIP_ROWS,
  findShowtimes,
  findShowtimeByDetails,
  getOccupiedSeatCodes,
  getSeatMap,
  isValidSeatCode,
};