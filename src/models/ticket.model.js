const { db } = require('../config/database');

function findAllTypes() {
  const rows = db.prepare('SELECT * FROM ticket_types ORDER BY base_price ASC').all();
  return rows.map((row) => ({
    id: row.id,
    code: row.code,
    name: row.name,
    ageRange: row.age_range,
    personCount: row.person_count,
    basePrice: row.base_price,
    weekendSurcharge: row.weekend_surcharge,
  }));
}

function findTypeByCode(code) {
  const row = db
    .prepare('SELECT * FROM ticket_types WHERE LOWER(code) = LOWER(?)')
    .get(String(code || '').trim());
  if (!row) return null;
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    ageRange: row.age_range,
    personCount: row.person_count,
    basePrice: row.base_price,
    weekendSurcharge: row.weekend_surcharge,
  };
}

function findAllFormatSurcharges() {
  const rows = db
    .prepare('SELECT * FROM format_surcharges ORDER BY surcharge_per_person ASC')
    .all();
  return rows.map((row) => ({
    format: row.format,
    label: row.label,
    surchargePerPerson: row.surcharge_per_person,
  }));
}

function findFormatSurcharge(format) {
  const row = db
    .prepare('SELECT * FROM format_surcharges WHERE UPPER(format) = UPPER(?)')
    .get(String(format || '2D').trim());
  if (!row) return null;
  return {
    format: row.format,
    label: row.label,
    surchargePerPerson: row.surcharge_per_person,
  };
}

module.exports = {
  findAllTypes,
  findTypeByCode,
  findAllFormatSurcharges,
  findFormatSurcharge,
};