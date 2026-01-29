# Server-Side Pagination - Database Setup Guide

## Step 1: Verify Prerequisites

Before running the new function, let's check if the `role` column exists in the users table.

### Run this query in pgAdmin Query Tool:

```sql
SELECT column_name, data_type, column_default
FROM information_schema.columns 
WHERE table_name = 'users' 
ORDER BY ordinal_position;
```

**Expected columns:**
- id
- first_name
- last_name
- gender
- email
- password
- city_id
- state_id
- country_id
- zip
- interests
- profile_picture
- created_at
- **role** ← MUST EXIST (if not, run the RBAC migration first!)

---

## Step 2: Run the Database Function

**File to run:** `server/db/create_paginated_users_function.sql`

### How to run in pgAdmin:

1. Open pgAdmin
2. Connect to your database (`user_management_db`)
3. Click on **Tools → Query Tool**
4. Open the file: `server/db/create_paginated_users_function.sql`
5. Click **Execute** (F5 or play button)
6. Check the output messages

**Expected output:**
```
✅ Function get_users_paginated created successfully!
✅ The function supports:
   - Pagination (page, page_size)
   - Search (by name or email)
   - Sorting (by any column, ASC/DESC)
   - Filtering (by state, gender, role)

⚠️  IMPORTANT: Test the function before using it!
```

---

## Step 3: Test the Function

**IMPORTANT:** Test these queries one by one to make sure everything works!

### Test 1: Basic Pagination
```sql
-- Get first page with 10 results
SELECT * FROM get_users_paginated(1, 10);
```

**What to check:**
- Returns up to 10 rows
- `total_count` column shows total number of users
- All user fields are returned

### Test 2: Page Navigation
```sql
-- Get page 1 with 5 results
SELECT * FROM get_users_paginated(1, 5);

-- Get page 2 with 5 results
SELECT * FROM get_users_paginated(2, 5);
```

**What to check:**
- Page 1 shows first 5 users
- Page 2 shows next 5 users
- `total_count` is the same in both queries
- No duplicate users between pages

### Test 3: Search by Name
```sql
-- Search for users with "user" in their name or email
SELECT * FROM get_users_paginated(1, 10, 'user');
```

**What to check:**
- Only returns users matching the search term
- `total_count` shows filtered count (not total users)
- Case-insensitive search works

### Test 4: Sort by Different Columns
```sql
-- Sort by first_name ascending (default)
SELECT * FROM get_users_paginated(1, 10, NULL, 'first_name', 'ASC');

-- Sort by email descending
SELECT * FROM get_users_paginated(1, 10, NULL, 'email', 'DESC');

-- Sort by role ascending
SELECT * FROM get_users_paginated(1, 10, NULL, 'role', 'ASC');
```

**What to check:**
- Results are ordered correctly
- ASC = alphabetical order (A to Z)
- DESC = reverse alphabetical order (Z to A)

### Test 5: Filter by Gender
```sql
-- Get only Male users
SELECT * FROM get_users_paginated(1, 10, NULL, 'first_name', 'ASC', NULL, 'Male');

-- Get only Female users
SELECT * FROM get_users_paginated(1, 10, NULL, 'first_name', 'ASC', NULL, 'Female');
```

**What to check:**
- Only returns users with matching gender
- `total_count` reflects filtered count

### Test 6: Filter by State
```sql
-- Get users from state_id = 1
SELECT * FROM get_users_paginated(1, 10, NULL, 'first_name', 'ASC', 1);
```

**What to check:**
- Only returns users from specified state
- `total_count` reflects filtered count

### Test 7: Filter by Role
```sql
-- Get only Admin users
SELECT * FROM get_users_paginated(1, 10, NULL, 'first_name', 'ASC', NULL, NULL, 'Admin');

-- Get only regular User users
SELECT * FROM get_users_paginated(1, 10, NULL, 'first_name', 'ASC', NULL, NULL, 'User');
```

**What to check:**
- Only returns users with matching role
- `total_count` reflects filtered count

### Test 8: Combined Filters (The BIG Test!)
```sql
-- Search for "user", filter by Male gender, from state 1, sort by email DESC
SELECT * FROM get_users_paginated(
    1,                -- page
    10,               -- page_size
    'user',           -- search term
    'email',          -- sort by
    'DESC',           -- sort order
    1,                -- filter by state_id
    'Male',           -- filter by gender
    NULL              -- filter by role (NULL = all roles)
);
```

**What to check:**
- All filters are applied together
- Results match all criteria
- Sorting is correct
- Pagination works with filters
- `total_count` shows correct filtered count

---

## Step 4: Verify Function Creation

Run this to confirm the function exists:

```sql
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_name = 'get_users_paginated' 
AND routine_schema = 'public';
```

**Expected result:**
- 1 row returned
- `routine_name`: get_users_paginated
- `routine_type`: FUNCTION

---

## Step 5: Check Function Parameters

```sql
SELECT 
    p.parameter_name,
    p.data_type,
    p.parameter_default
FROM information_schema.parameters p
WHERE p.specific_name IN (
    SELECT specific_name 
    FROM information_schema.routines 
    WHERE routine_name = 'get_users_paginated'
)
ORDER BY p.ordinal_position;
```

**Expected parameters:**
1. p_page (integer, default 1)
2. p_page_size (integer, default 10)
3. p_search (text, default NULL)
4. p_sort_by (text, default 'id')
5. p_sort_order (text, default 'ASC')
6. p_filter_state (integer, default NULL)
7. p_filter_gender (text, default NULL)
8. p_filter_role (text, default NULL)

---

## Troubleshooting

### Issue: "role column does not exist"
**Solution:** Run the RBAC migration first:
```sql
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'User';
```

### Issue: "function already exists"
**Solution:** Drop the old function first:
```sql
DROP FUNCTION IF EXISTS get_users_paginated;
```
Then run the create script again.

### Issue: No results returned
**Solution:** Check if you have users in the database:
```sql
SELECT COUNT(*) FROM users;
```

### Issue: total_count is always 0
**Solution:** There might be an issue with the WHERE clause. Check the function definition.

---

## Success Checklist

Before proceeding to backend integration, verify:

- [ ] Function created successfully
- [ ] Test 1 (basic pagination) works
- [ ] Test 2 (page navigation) works
- [ ] Test 3 (search) works
- [ ] Test 4 (sorting) works
- [ ] Test 5 (gender filter) works
- [ ] Test 6 (state filter) works
- [ ] Test 7 (role filter) works
- [ ] Test 8 (combined filters) works
- [ ] total_count is correct in all tests

---

## Next Steps

Once all tests pass, reply with "Database function tested successfully" and I'll proceed with:
1. Update backend model
2. Update backend controller
3. Update frontend to use server-side operations

**DO NOT PROCEED** until you confirm all tests pass! 🚨
