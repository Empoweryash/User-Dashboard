-- ========================================
-- ENHANCED USER LIST WITH SERVER-SIDE OPERATIONS
-- ========================================
-- This function handles:
-- - Pagination (OFFSET/LIMIT)
-- - Search (by name or email)
-- - Sorting (by any column)
-- - Filtering (by state, gender, role)
-- ========================================

-- First, let's check if we have the role column (from RBAC setup)
-- Run this to verify:
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'users' AND column_name = 'role';

-- If role column doesn't exist, run this first:
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'User';

-- ========================================
-- Create the enhanced get_users function
-- ========================================
CREATE OR REPLACE FUNCTION get_users_paginated(
    p_page INTEGER DEFAULT 1,
    p_page_size INTEGER DEFAULT 10,
    p_search TEXT DEFAULT NULL,
    p_sort_by TEXT DEFAULT 'id',
    p_sort_order TEXT DEFAULT 'ASC',
    p_filter_state INTEGER DEFAULT NULL,
    p_filter_gender TEXT DEFAULT NULL,
    p_filter_role TEXT DEFAULT NULL
) RETURNS TABLE (
    total_count BIGINT,
    id INTEGER,
    first_name VARCHAR,
    last_name VARCHAR,
    gender VARCHAR,
    email VARCHAR,
    city_id INTEGER,
    state_id INTEGER,
    country_id INTEGER,
    zip VARCHAR,
    interests TEXT,
    role VARCHAR,
    profile_picture TEXT,
    created_at TIMESTAMP
) AS $$
DECLARE
    v_offset INTEGER;
    v_sql TEXT;
    v_where_clauses TEXT := '';
    v_total_count BIGINT;
BEGIN
    -- Calculate offset
    v_offset := (p_page - 1) * p_page_size;
    
    -- Validate sort column to prevent SQL injection
    IF p_sort_by NOT IN ('id', 'first_name', 'last_name', 'email', 'gender', 'state_id', 'country_id', 'role', 'created_at') THEN
        p_sort_by := 'id';
    END IF;
    
    -- Validate sort order
    IF p_sort_order NOT IN ('ASC', 'DESC') THEN
        p_sort_order := 'ASC';
    END IF;
    
    -- Build WHERE clause
    v_where_clauses := 'WHERE 1=1';
    
    -- Search filter (search in first_name, last_name, or email)
    IF p_search IS NOT NULL AND p_search != '' THEN
        v_where_clauses := v_where_clauses || ' AND (LOWER(first_name) LIKE LOWER(''%' || p_search || '%'') 
                                                   OR LOWER(last_name) LIKE LOWER(''%' || p_search || '%'')
                                                   OR LOWER(email) LIKE LOWER(''%' || p_search || '%''))';
    END IF;
    
    -- State filter
    IF p_filter_state IS NOT NULL THEN
        v_where_clauses := v_where_clauses || ' AND state_id = ' || p_filter_state;
    END IF;
    
    -- Gender filter
    IF p_filter_gender IS NOT NULL AND p_filter_gender != '' THEN
        v_where_clauses := v_where_clauses || ' AND gender = ''' || p_filter_gender || '''';
    END IF;
    
    -- Role filter
    IF p_filter_role IS NOT NULL AND p_filter_role != '' THEN
        v_where_clauses := v_where_clauses || ' AND role = ''' || p_filter_role || '''';
    END IF;
    
    -- Get total count with filters applied
    EXECUTE 'SELECT COUNT(*) FROM users ' || v_where_clauses INTO v_total_count;
    
    -- Build and execute main query
    v_sql := 'SELECT ' || v_total_count || '::BIGINT as total_count,
                     u.id, u.first_name, u.last_name, u.gender, u.email, 
                     u.city_id, u.state_id, u.country_id, u.zip, u.interests, 
                     u.role, u.profile_picture, u.created_at
              FROM users u ' || v_where_clauses || 
              ' ORDER BY ' || p_sort_by || ' ' || p_sort_order || 
              ' LIMIT ' || p_page_size || ' OFFSET ' || v_offset;
    
    RETURN QUERY EXECUTE v_sql;
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- Test the function (IMPORTANT: Test before using in app)
-- ========================================

-- Test 1: Basic pagination (page 1, 10 results)
-- SELECT * FROM get_users_paginated(1, 10);

-- Test 2: Search for a user
-- SELECT * FROM get_users_paginated(1, 10, 'john');

-- Test 3: Filter by gender
-- SELECT * FROM get_users_paginated(1, 10, NULL, 'first_name', 'ASC', NULL, 'Male');

-- Test 4: Sort by email descending
-- SELECT * FROM get_users_paginated(1, 10, NULL, 'email', 'DESC');

-- Test 5: Multiple filters (search + gender + state)
-- SELECT * FROM get_users_paginated(1, 10, 'john', 'first_name', 'ASC', 1, 'Male');

-- Test 6: Filter by role
-- SELECT * FROM get_users_paginated(1, 10, NULL, 'first_name', 'ASC', NULL, NULL, 'Admin');

-- ========================================
-- Verify the function was created
-- ========================================
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_name = 'get_users_paginated' 
AND routine_schema = 'public';

-- ========================================
-- SUCCESS MESSAGE
-- ========================================
DO $$
BEGIN
    RAISE NOTICE '✅ Function get_users_paginated created successfully!';
    RAISE NOTICE '✅ The function supports:';
    RAISE NOTICE '   - Pagination (page, page_size)';
    RAISE NOTICE '   - Search (by name or email)';
    RAISE NOTICE '   - Sorting (by any column, ASC/DESC)';
    RAISE NOTICE '   - Filtering (by state, gender, role)';
    RAISE NOTICE '';
    RAISE NOTICE '⚠️  IMPORTANT: Test the function before using it!';
    RAISE NOTICE '   Run the test queries above to verify it works.';
END $$;
