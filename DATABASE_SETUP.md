# Database Setup Guide

## Overview
This application uses PostgreSQL for managing users, countries, states, and cities. All hardcoded location data has been migrated to the database.

## Database Schema Files

### 1. `database_schema.sql`
Contains the complete PostgreSQL schema for:
- **countries**: Stores country information (id, name, code)
- **states**: Stores states/provinces (id, name, country_id, code)
- **cities**: Stores cities (id, name, state_id, country_id)

Also includes seed data for:
- 4 countries: India, United States, Canada, United Kingdom
- 18 states total across all countries
- 40+ cities distributed across the states

### 2. `server/models/locationModel.js`
Contains database query functions:
- `getAllCountries()` - Returns all countries
- `getStatesByCountry(countryId)` - Returns states for a specific country
- `getAllStates()` - Returns all states
- `getCitiesByState(stateId)` - Returns cities for a specific state
- `getAllCities()` - Returns all cities
- `getGenderOptions()` - Static gender options
- `getSortOptions()` - Static sort options

## Setup Instructions

### Step 1: Create the Database Tables and Add Seed Data

Option A: Using psql command line
```bash
psql -U your_postgres_user -d your_database_name -f database_schema.sql
```

Option B: Using pgAdmin
1. Open pgAdmin in your browser
2. Connect to your PostgreSQL database
3. Open the "Query Tool"
4. Copy the contents of `database_schema.sql`
5. Run the entire script
6. Verify tables were created and data was inserted

Option C: Using DBeaver
1. Open DBeaver
2. Connect to your PostgreSQL database
3. Right-click on Queries and select "New SQL Script"
4. Copy the contents of `database_schema.sql`
5. Press Ctrl+Enter to execute the entire script

### Step 2: Verify Database Setup

Run these queries to verify the setup:

```sql
-- Check countries
SELECT COUNT(*) as total_countries FROM countries;
-- Expected: 4

-- Check states
SELECT COUNT(*) as total_states FROM states;
-- Expected: 18

-- Check cities
SELECT COUNT(*) as total_cities FROM cities;
-- Expected: 40+

-- Check India's states
SELECT id, name FROM states WHERE country_id = 1 ORDER BY name;
-- Expected: Delhi, Gujarat, Karnataka, Maharashtra, Tamil Nadu

-- Check states' cities
SELECT c.name, s.name as state_name FROM cities c 
JOIN states s ON c.state_id = s.id 
WHERE s.country_id = 1 
LIMIT 10;
```

### Step 3: Verify Backend Connection

1. Ensure your `.env` file contains correct database credentials:
```env
DB_USER=your_postgres_user
DB_PASSWORD=your_postgres_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=your_database_name
```

2. Check that `server/config/db.js` is properly configured to use these environment variables

3. Run the backend server:
```bash
cd server
npm start
```

### Step 4: Test API Endpoints

Use Postman or curl to test the location endpoints:

1. **Get Countries**
   ```
   GET http://localhost:5000/api/locations/countries
   ```
   Expected response:
   ```json
   [
     { "value": 1, "label": "India" },
     { "value": 2, "label": "United States" },
     ...
   ]
   ```

2. **Get States by Country**
   ```
   GET http://localhost:5000/api/locations/states/1
   ```
   Expected response: All states in India

3. **Get Cities by State**
   ```
   GET http://localhost:5000/api/locations/cities/1
   ```
   Expected response: All cities in the selected state

4. **Get All Cities**
   ```
   GET http://localhost:5000/api/locations/all-cities
   ```
   Expected response: All cities in the database

## Data Structure

### Countries Table
| id | name | code | created_at |
|----|------|------|-----------|
| 1  | India | IN | ... |
| 2  | United States | US | ... |
| 3  | Canada | CA | ... |
| 4  | United Kingdom | UK | ... |

### States Table (Sample)
| id | name | country_id | code | created_at |
|----|------|-----------|------|-----------|
| 1  | Maharashtra | 1 | MH | ... |
| 2  | Gujarat | 1 | GJ | ... |
| 3  | California | 2 | CA | ... |

### Cities Table (Sample)
| id | name | state_id | country_id | created_at |
|----|------|----------|-----------|-----------|
| 1  | Mumbai | 1 | 1 | ... |
| 2  | Pune | 1 | 1 | ... |
| 3  | Los Angeles | 3 | 2 | ... |

## Adding New Locations

### Add a New Country
```sql
INSERT INTO countries (name, code) VALUES ('Australia', 'AU');
```

### Add a New State
```sql
INSERT INTO states (name, country_id, code) VALUES ('New South Wales', 5, 'NSW');
```

### Add a New City
```sql
INSERT INTO cities (name, state_id, country_id) VALUES ('Sydney', 1, 5);
```

Or use the API (if you add POST endpoints):
```javascript
// POST /api/locations/countries
// POST /api/locations/states
// POST /api/locations/cities
```

## Removed Hardcoded Data

The following files have been updated to use database queries instead of hardcoded arrays:
- ✅ `server/controllers/locationController.js` - Now uses locationModel.js for all location queries
- ✅ `server/routes/locationRoutes.js` - Updated route handlers
- ✅ All frontend components continue to work as-is (API response format remains the same)

## Troubleshooting

### Issue: "relation 'countries' does not exist"
**Solution**: Run the database_schema.sql file to create the tables

### Issue: Foreign key constraint violation
**Solution**: Ensure you insert countries before states, and states before cities

### Issue: API returns empty arrays
**Solution**: Verify that data was inserted by running verification queries above

### Issue: Connection timeout
**Solution**: Check database credentials in `.env` file and ensure PostgreSQL is running

## Next Steps

1. ✅ Run database_schema.sql
2. ✅ Verify database setup with test queries
3. ✅ Start the backend server
4. ✅ Test API endpoints
5. ✅ Run the frontend application
6. ✅ Verify location dropdowns populate from database

All hardcoded location data has been successfully migrated to PostgreSQL!
