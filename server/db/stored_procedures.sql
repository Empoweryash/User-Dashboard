-- Stored procedures/functions for users management
-- Run this file in your PostgreSQL database (psql, pgAdmin, DBeaver, etc.)

CREATE OR REPLACE FUNCTION create_user(
  p_first_name text,
  p_last_name text,
  p_gender text,
  p_email text,
  p_password text,
  p_city_id integer,
  p_state_id integer,
  p_country_id integer,
  p_zip text
) RETURNS SETOF users AS $$
  INSERT INTO users (first_name, last_name, gender, email, password, city_id, state_id, country_id, zip, role)
  VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, 'User')
  RETURNING *;
$$ LANGUAGE SQL;

CREATE OR REPLACE FUNCTION get_user_by_email(p_email text) RETURNS SETOF users AS $$
  SELECT * FROM users WHERE email = $1;
$$ LANGUAGE SQL;

CREATE OR REPLACE FUNCTION get_all_users() RETURNS SETOF users AS $$
  SELECT * FROM users;
$$ LANGUAGE SQL;

CREATE OR REPLACE FUNCTION get_user_by_id(p_id integer) RETURNS SETOF users AS $$
  SELECT * FROM users WHERE id = $1;
$$ LANGUAGE SQL;

CREATE OR REPLACE FUNCTION update_user(
  p_id integer,
  p_first_name text,
  p_last_name text,
  p_gender text,
  p_city_id integer,
  p_state_id integer,
  p_country_id integer,
  p_zip text,
  p_interests text
) RETURNS SETOF users AS $$
  UPDATE users
  SET first_name = $2,
      last_name = $3,
      gender = $4,
      city_id = $5,
      state_id = $6,
      country_id = $7,
      zip = $8,
      interests = $9
  WHERE id = $1
  RETURNING *;
$$ LANGUAGE SQL;

CREATE OR REPLACE FUNCTION delete_user(p_id integer) RETURNS void AS $$
  DELETE FROM users WHERE id = $1;
$$ LANGUAGE SQL;

CREATE OR REPLACE FUNCTION reset_user_password(p_id integer, p_password text) RETURNS SETOF users AS $$
  UPDATE users SET password = $2 WHERE id = $1 RETURNING *;
$$ LANGUAGE SQL;

-- End of stored procedures

-- Bulk insert users from a JSONB array. Expect each element to include at least:
-- { "first_name": "A", "last_name": "B", "gender": "M", "email": "a@b.com", "password": "<hashed-password>", "city_id": 1, "state_id": 1, "country_id": 1, "zip": "00000", "interests": "..." }
-- Note: Passwords should be hashed by the caller (bcrypt) before calling this function.
CREATE OR REPLACE FUNCTION create_users_bulk(p_users jsonb) RETURNS SETOF users AS $$
  INSERT INTO users (first_name, last_name, gender, email, password, city_id, state_id, country_id, zip, interests, role)
  SELECT
    (u->>'first_name')::text,
    (u->>'last_name')::text,
    (u->>'gender')::text,
    (u->>'email')::text,
    (u->>'password')::text,
    (NULLIF(u->>'city_id','')::integer),
    (NULLIF(u->>'state_id','')::integer),
    (NULLIF(u->>'country_id','')::integer),
    (u->>'zip')::text,
    (u->>'interests')::text,
    COALESCE((u->>'role')::text, 'User')
  FROM jsonb_array_elements(p_users) as u
  RETURNING *;
$$ LANGUAGE SQL;
