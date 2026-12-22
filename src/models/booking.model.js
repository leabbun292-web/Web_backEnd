const { db } = require('../config/database');

function formatBooking(row) {
  if (!row) return null;
  let seats = [];
  try {
    seats = JSON.parse(row.seats || '[]');
  } catch {
    seats = [];
  }

  return {
    id: row.id,
    bookingCode: row.booking_code,
    userId: row.user_id || null,
    movieId: row.movie_id,
    movieTitle: row.movie_title || undefined,
    cinemaId: row.cinema_id,
    cinemaName: row.cinema_name || undefined,
    showtimeId: row.showtime_id,
    showDate: row.show_date,
    showTime: row.show_time,
    screenFormat: row.screen_format,
    ticketTypeCode: row.ticket_type_code,
    dayType: row.day_type,
    seats,
    fnbItemId: row.fnb_item_id,
    fnbItemName: row.fnb_item_name || undefined,
    fnbQuantity: row.fnb_quantity,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    ticketsSubtotal: row.tickets_subtotal,
    comboPrice: row.combo_price,
    discountAmount: row.discount_amount,
    totalAmount: row.total_amount,
    status: row.status,
    createdAt: row.created_at,
  };
}

const BASE_SELECT = `
  SELECT
    b.*,
    m.title AS movie_title,
    c.name AS cinema_name,
    f.name AS fnb_item_name
  FROM bookings b
  JOIN movies m ON m.id = b.movie_id
  JOIN cinemas c ON c.id = b.cinema_id
  LEFT JOIN fnb_items f ON f.id = b.fnb_item_id
`;

function findAll({ userId, phone, movieId, cinemaId, status } = {}) {
  const conditions = [];
  const params = [];

  if (userId) {
    conditions.push('b.user_id = ?');
    params.push(Number(userId));
  }
  if (phone) {
    conditions.push('b.customer_phone = ?');
    params.push(String(phone).trim());
  }
  if (movieId) {
    conditions.push('b.movie_id = ?');
    params.push(Number(movieId));
  }
  if (cinemaId) {
    conditions.push('b.cinema_id = ?');
    params.push(Number(cinemaId));
  }
  if (status) {
    conditions.push('b.status = ?');
    params.push(status);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(`${BASE_SELECT} ${whereClause} ORDER BY b.created_at DESC, b.id DESC`)
    .all(...params);
  return rows.map(formatBooking);
}

function findByCodeOrId(identifier) {
  const isNumeric = /^\d+$/.test(String(identifier));
  const row = isNumeric
    ? db.prepare(`${BASE_SELECT} WHERE b.id = ?`).get(Number(identifier))
    : db.prepare(`${BASE_SELECT} WHERE UPPER(b.booking_code) = UPPER(?)`).get(String(identifier));
  return formatBooking(row);
}

function create(data) {
  const result = db
    .prepare(
      `INSERT INTO bookings (
        booking_code, user_id, movie_id, cinema_id, showtime_id, show_date, show_time,
        screen_format, ticket_type_code, day_type, seats, fnb_item_id, fnb_quantity,
        customer_name, customer_phone, tickets_subtotal, combo_price, discount_amount,
        total_amount, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')`
    )
    .run(
      data.bookingCode,
      data.userId || null,
      data.movieId,
      data.cinemaId,
      data.showtimeId || null,
      data.showDate,
      data.showTime,
      data.screenFormat,
      data.ticketTypeCode,
      data.dayType,
      JSON.stringify(data.seats),
      data.fnbItemId || null,
      data.fnbQuantity || 0,
      data.customerName,
      data.customerPhone,
      data.ticketsSubtotal,
      data.comboPrice,
      data.discountAmount,
      data.totalAmount
    );

  const insertSeat = db.prepare(
    `INSERT INTO booked_seats (
      booking_id, movie_id, cinema_id, show_date, show_time, screen_format, seat_code
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  for (const seatCode of data.seats) {
    insertSeat.run(
      result.lastInsertRowid,
      data.movieId,
      data.cinemaId,
      data.showDate,
      data.showTime,
      data.screenFormat,
      seatCode
    );
  }

  return findByCodeOrId(result.lastInsertRowid);
}

function cancel(bookingId) {
  db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
  db.prepare('DELETE FROM booked_seats WHERE booking_id = ?').run(bookingId);
  return findByCodeOrId(bookingId);
}

module.exports = {
  findAll,
  findByCodeOrId,
  create,
  cancel,
};