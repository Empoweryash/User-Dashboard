import pool from '../config/db.js';

// Get all countries
export const getAllCountries = async () => {
  const result = await pool.query('SELECT id as value, name as label FROM countries ORDER BY name');
  return result.rows;
};

// Get all states
export const getAllStates = async () => {
  const result = await pool.query('SELECT id as value, name as label, country_id FROM states ORDER BY name');
  return result.rows;
};

// Get states by country
export const getStatesByCountry = async (countryId) => {
  const result = await pool.query(
    'SELECT id as value, name as label, country_id FROM states WHERE country_id = $1 ORDER BY name',
    [countryId]
  );
  return result.rows;
};

// Get all cities
export const getAllCities = async () => {
  const result = await pool.query('SELECT id as value, name as label, state_id FROM cities ORDER BY name');
  return result.rows;
};

// Get cities by state
export const getCitiesByState = async (stateId) => {
  const result = await pool.query(
    'SELECT id as value, name as label, state_id FROM cities WHERE state_id = $1 ORDER BY name',
    [stateId]
  );
  return result.rows;
};

// Get genders (static - can be in database or hardcoded as utility)
export const getGenderOptions = () => {
  return [
    { value: 'Male', label: 'Male' },
    { value: 'Female', label: 'Female' }
  ];
};

// Get sort options (static - utility data)
export const getSortOptions = () => {
  return [
    { value: 'first_name', label: 'First Name' },
    { value: 'last_name', label: 'Last Name' },
    { value: 'email', label: 'Email' },
    { value: 'name', label: 'Full Name' }
  ];
};

// Create country
export const createCountry = async (name, code) => {
  const result = await pool.query(
    'INSERT INTO countries (name, code) VALUES ($1, $2) RETURNING id as value, name as label',
    [name, code]
  );
  return result.rows[0];
};

// Create state
export const createState = async (name, countryId, code) => {
  const result = await pool.query(
    'INSERT INTO states (name, country_id, code) VALUES ($1, $2, $3) RETURNING id as value, name as label, country_id',
    [name, countryId, code]
  );
  return result.rows[0];
};

// Create city
export const createCity = async (name, stateId, countryId) => {
  const result = await pool.query(
    'INSERT INTO cities (name, state_id, country_id) VALUES ($1, $2, $3) RETURNING id as value, name as label, state_id, country_id',
    [name, stateId, countryId]
  );
  return result.rows[0];
};
