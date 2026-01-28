# Quick Database Setup Reference

## PostgreSQL CLI Commands

### 1. Connect to PostgreSQL
```bash
# Windows CMD/PowerShell
psql -U postgres

# Or with specific database
psql -U postgres -d your_database_name
```

### 2. Create Database (if not exists)
```sql
CREATE DATABASE demo_db;
```

### 3. Run the Migration Script
```bash
# From command line
psql -U postgres -d demo_db -f "C:\Users\Empower\Desktop\Demo\database_schema.sql"

# Or from within psql
\i 'C:\Users\Empower\Desktop\Demo\database_schema.sql'
```

### 4. Verify Installation
```sql
-- Connect to the database
\c demo_db

-- List tables
\dt

-- Check countries
SELECT * FROM countries;

-- Check states
SELECT * FROM states;

-- Check cities
SELECT * FROM cities;

-- Count records
SELECT 'countries' as table_name, COUNT(*) as count FROM countries
UNION ALL
SELECT 'states', COUNT(*) FROM states
UNION ALL
SELECT 'cities', COUNT(*) FROM cities;
```

## SQL Queries for Testing

### View All Countries
```sql
SELECT id, name, code FROM countries ORDER BY name;
```

### View States by Country
```sql
-- India's states
SELECT id, name, code FROM states WHERE country_id = 1 ORDER BY name;

-- USA's states
SELECT id, name, code FROM states WHERE country_id = 2 ORDER BY name;

-- Canada's provinces
SELECT id, name, code FROM states WHERE country_id = 3 ORDER BY name;

-- UK's regions
SELECT id, name, code FROM states WHERE country_id = 4 ORDER BY name;
```

### View Cities by State
```sql
-- Mumbai region cities
SELECT id, name FROM cities WHERE state_id = 1 ORDER BY name;

-- California cities
SELECT id, name FROM cities WHERE state_id = 3 ORDER BY name;
```

### View Full Hierarchy
```sql
SELECT 
    c.name as country,
    s.name as state,
    ci.name as city
FROM cities ci
JOIN states s ON ci.state_id = s.id
JOIN countries c ON s.country_id = c.id
ORDER BY c.name, s.name, ci.name;
```

### Add New Country
```sql
INSERT INTO countries (name, code) VALUES ('Australia', 'AU');

-- Get the ID of inserted country
SELECT id FROM countries WHERE name = 'Australia';
```

### Add States to a Country
```sql
-- First get the country ID
SELECT id FROM countries WHERE name = 'Australia';

-- Then insert states (replace {country_id} with actual ID)
INSERT INTO states (name, country_id, code) VALUES
('New South Wales', {country_id}, 'NSW'),
('Victoria', {country_id}, 'VIC'),
('Queensland', {country_id}, 'QLD'),
('Western Australia', {country_id}, 'WA'),
('South Australia', {country_id}, 'SA'),
('Tasmania', {country_id}, 'TAS'),
('Australian Capital Territory', {country_id}, 'ACT'),
('Northern Territory', {country_id}, 'NT');
```

### Add Cities to a State
```sql
-- Get state ID
SELECT id FROM states WHERE name = 'New South Wales';

-- Get country ID for Australia
SELECT id FROM countries WHERE name = 'Australia';

-- Insert cities (replace values as needed)
INSERT INTO cities (name, state_id, country_id) VALUES
('Sydney', {state_id}, {country_id}),
('Newcastle', {state_id}, {country_id}),
('Wollongong', {state_id}, {country_id});
```

### Delete a Country and Related Data
```sql
-- This will cascade delete all states and cities
DELETE FROM countries WHERE name = 'Australia';
```

## Database Schema Reference

### Countries Table
```sql
CREATE TABLE countries (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  code VARCHAR(2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### States Table
```sql
CREATE TABLE states (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  country_id INTEGER NOT NULL,
  code VARCHAR(3),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE CASCADE,
  UNIQUE(name, country_id)
);
```

### Cities Table
```sql
CREATE TABLE cities (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  state_id INTEGER NOT NULL,
  country_id INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE CASCADE,
  FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE CASCADE,
  UNIQUE(name, state_id)
);
```

## Current Seed Data Summary

### Countries (4 total)
- India (code: IN)
- United States (code: US)
- Canada (code: CA)
- United Kingdom (code: UK)

### States (18 total)
**India** (5 states)
- Maharashtra, Gujarat, Delhi, Karnataka, Tamil Nadu

**United States** (5 states)
- California, Texas, Florida, New York, Washington

**Canada** (4 provinces)
- Ontario, Quebec, British Columbia, Alberta

**United Kingdom** (4 regions)
- England, Scotland, Wales, Northern Ireland

### Cities (40+ total)
**Maharashtra**: Mumbai, Pune, Nagpur, Thane, Aurangabad
**Gujarat**: Ahmedabad, Surat, Vadodara, Rajkot
**Delhi**: New Delhi, South Delhi, East Delhi
**Karnataka**: Bangalore, Mysore, Mangalore
**Tamil Nadu**: Chennai, Coimbatore, Madurai

**California**: Los Angeles, San Francisco, San Diego, Sacramento, Fresno
**Texas**: Houston, Dallas, Austin, San Antonio
**Florida**: Miami, Tampa, Jacksonville, Orlando
**New York**: New York City, Buffalo, Rochester, Albany
**Washington**: Seattle, Spokane, Tacoma, Vancouver

**Ontario**: Toronto, Ottawa, Hamilton, London
**Quebec**: Montreal, Quebec City, Sherbrooke, Gatineau
**British Columbia**: Vancouver, Victoria, Surrey, Burnaby
**Alberta**: Calgary, Edmonton, Red Deer, Lethbridge

**England**: London, Manchester, Birmingham, Leeds, Liverpool
**Scotland**: Edinburgh, Glasgow, Aberdeen, Dundee
**Wales**: Cardiff, Swansea, Newport, Wrexham
**Northern Ireland**: Belfast, Derry, Lisburn, Armagh

## Environment Variables Needed

```env
# .env file in server/ directory
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=demo_db
```

## Troubleshooting

### psql command not found
**Solution**: Add PostgreSQL bin folder to PATH
```bash
# Windows example
setx PATH "%PATH%;C:\Program Files\PostgreSQL\15\bin"
```

### Permission denied
**Solution**: Ensure PostgreSQL user has access
```bash
psql -U postgres  # Use postgres user
```

### Cannot create database
**Solution**: Connect to default postgres database first
```bash
psql -U postgres -d postgres
CREATE DATABASE demo_db;
```

### Foreign key constraint violated
**Solution**: Insert countries first, then states, then cities
```sql
-- Correct order:
INSERT INTO countries ...
INSERT INTO states ...      -- Must reference existing country_id
INSERT INTO cities ...      -- Must reference existing state_id and country_id
```

### Data not showing up
**Solution**: Verify insertion worked
```sql
SELECT COUNT(*) FROM countries;        -- Should be 4
SELECT COUNT(*) FROM states;           -- Should be 18
SELECT COUNT(*) FROM cities;           -- Should be 40+
```

## Useful psql Commands

```sql
-- List all databases
\l

-- Connect to a database
\c database_name

-- List all tables
\dt

-- Describe a table
\d table_name

-- Run a SQL file
\i path/to/file.sql

-- Exit psql
\q

-- Show query execution time
\timing

-- Format output as CSV
\f ','
```

## Performance Tips

### Add Indexes
```sql
-- Already included in database_schema.sql
CREATE INDEX idx_states_country ON states(country_id);
CREATE INDEX idx_cities_state ON cities(state_id);
CREATE INDEX idx_cities_country ON cities(country_id);
```

### Query Performance Check
```sql
-- Explain plan for a query
EXPLAIN ANALYZE
SELECT c.name FROM cities c
JOIN states s ON c.state_id = s.id
WHERE s.country_id = 1;
```

## Backup and Restore

### Backup Database
```bash
pg_dump -U postgres demo_db > backup.sql
```

### Restore Database
```bash
psql -U postgres -d demo_db < backup.sql
```

### Export Data as CSV
```bash
psql -U postgres -d demo_db -c "COPY countries TO STDOUT CSV HEADER" > countries.csv
```

---

**Quick Setup (Copy & Paste)**:
```bash
psql -U postgres -d demo_db -f "C:\Users\Empower\Desktop\Demo\database_schema.sql"
```

That's it! Your database is ready to use.
