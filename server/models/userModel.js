import pool from '../config/db.js';
import bcrypt from 'bcrypt';

export const createUser = async (user) => {
  const { first_name, last_name, gender, email, password, city_id, state_id, country_id, zip } = user;
  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    'SELECT * FROM create_user($1,$2,$3,$4,$5,$6,$7,$8,$9)',
    [first_name, last_name, gender, email, hashedPassword, city_id, state_id, country_id, zip]
  );
  return result.rows[0];
};

export const getUserByEmail = async (email) => {
  const result = await pool.query('SELECT * FROM get_user_by_email($1)', [email]);
  return result.rows[0];
};

export const getAllUsers = async () => {
  const result = await pool.query('SELECT * FROM get_all_users()');
  return result.rows;
};

export const getUserById = async (id) => {
  const result = await pool.query('SELECT * FROM get_user_by_id($1)', [id]);
  return result.rows[0];
};

export const updateUser = async (id, user) => {
  const { first_name, last_name, gender, city_id, state_id, country_id, zip, interests } = user;
  const result = await pool.query(
    'SELECT * FROM update_user($1,$2,$3,$4,$5,$6,$7,$8,$9)',
    [id, first_name, last_name, gender, city_id, state_id, country_id, zip, interests]
  );
  return result.rows[0];
};

export const deleteUser = async (id) => {
  await pool.query('SELECT delete_user($1)', [id]);
  return;
};

export const resetUserPassword = async (id, newPassword) => {
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  const result = await pool.query('SELECT * FROM reset_user_password($1,$2)', [id, hashedPassword]);
  return result.rows[0];
};

// Stored-procedure-based implementations complete

export const bulkCreateUsers = async (users) => {
  // `users` is an array of user objects. Passwords are hashed here per-record and
  // then the function `create_users_bulk` is invoked with a JSONB array payload.
  if (!Array.isArray(users) || users.length === 0) return [];

  const prepared = await Promise.all(users.map(async (u) => {
    const hashed = u.password ? await bcrypt.hash(u.password, 10) : null;
    return {
      first_name: u.first_name || null,
      last_name: u.last_name || null,
      gender: u.gender || null,
      email: u.email || null,
      password: hashed,
      city_id: u.city_id ?? null,
      state_id: u.state_id ?? null,
      country_id: u.country_id ?? null,
      zip: u.zip || null,
      interests: u.interests || null
    };
  }));

  const result = await pool.query('SELECT * FROM create_users_bulk($1::jsonb)', [JSON.stringify(prepared)]);
  return result.rows;
};

export const getUserCount = async () => {
  const result = await pool.query('SELECT COUNT(*)::int as count FROM users');
  return result.rows[0].count;
};

export const getUsersPaginated = async (filters) => {
  const { 
    page = 1, 
    pageSize = 10, 
    search = null, 
    sortBy = 'id', 
    sortOrder = 'ASC', 
    filterState = null, 
    filterGender = null, 
    filterRole = null 
  } = filters;
  
  const result = await pool.query(
    'SELECT * FROM get_users_paginated($1, $2, $3, $4, $5, $6, $7, $8)',
    [page, pageSize, search, sortBy, sortOrder, filterState, filterGender, filterRole]
  );
  return result.rows;
};

export const setUserRole = async (id, role) => {
  // Attempt to set role on users table. If the column doesn't exist this will throw.
  const result = await pool.query('UPDATE users SET role = $1 WHERE id = $2 RETURNING *', [role, id]);
  return result.rows[0];
};
