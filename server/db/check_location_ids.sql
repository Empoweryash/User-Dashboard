-- Check valid location IDs in your database
-- Run these queries in pgAdmin to see what IDs are available

-- Check Countries
SELECT id, name FROM countries ORDER BY id;

-- Check States  
SELECT id, name, country_id FROM states ORDER BY id;

-- Check Cities
SELECT id, name, state_id, country_id FROM cities ORDER BY id;
