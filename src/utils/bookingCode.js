const crypto = require('node:crypto');

/**
 * Generates a human-friendly booking reference code, e.g. RC-20261221-A4F9.
 */
function generateBookingCode(showDate) {
  const datePart = String(showDate || new Date().toISOString().slice(0, 10))
    .replaceAll('-', '')
    .slice(0, 8);
  const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `RC-${datePart}-${randPart}`;
}

module.exports = {
  generateBookingCode,
};