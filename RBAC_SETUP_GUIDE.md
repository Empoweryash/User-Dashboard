# RBAC Setup Guide

## Overview
This guide will help you set up Role-Based Access Control (RBAC) in your User Management System.

## Prerequisites
- PostgreSQL database running
- Database connection configured in `.env` file
- Node.js and npm installed

---

## Step 1: Run Database Migration

You need to add the `role` column to the `users` table and update the stored procedures.

### Option A: Using psql (Command Line)

```bash
# Navigate to your project directory
cd C:\Users\Empower\Desktop\Demo

# Run the migration
psql -U postgres -d user_management_db -f server/db/add_role_column.sql
```

### Option B: Using pgAdmin

1. Open pgAdmin
2. Connect to your database (`user_management_db`)
3. Open Query Tool (Tools → Query Tool)
4. Open the file: `server/db/add_role_column.sql`
5. Execute the script (F5 or click Execute button)
6. Check the output messages

### Option C: Using DBeaver

1. Open DBeaver
2. Connect to your PostgreSQL database
3. Right-click on your database → SQL Editor → New SQL Script
4. Copy and paste the contents of `server/db/add_role_column.sql`
5. Execute (Ctrl+Enter or click Execute button)

---

## Step 2: Verify Database Changes

Run these queries in your database to verify everything is set up correctly:

```sql
-- Check if role column exists
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'users' AND column_name = 'role';

-- Expected result: role | character varying | 'User'::character varying

-- Check current users and their roles
SELECT id, first_name, last_name, email, role 
FROM users 
ORDER BY id;

-- Expected: First user should have role = 'Admin', others should have role = 'User'

-- Count users by role
SELECT role, COUNT(*) as count 
FROM users 
GROUP BY role;

-- Expected: Shows count of Admin vs User roles
```

---

## Step 3: Test the RBAC System

### Test 1: Register a New User

1. Start your servers (if not already running):
```bash
# Terminal 1: Server
cd server
npm start

# Terminal 2: Client
cd client
npm start
```

2. Go to http://localhost:3000/register
3. Register a new user
4. Check the database to verify the user has role = 'User'

```sql
SELECT email, role FROM users WHERE email = 'your-test-email@example.com';
```

### Test 2: First User is Admin

If you have no users yet:
1. Register the first user
2. Check the database:
```sql
SELECT email, role FROM users ORDER BY id LIMIT 1;
```
3. The first user should have role = 'Admin'

### Test 3: Admin Can Access Admin Features

1. Login as the Admin user
2. You should see:
   - ✅ "Admin Dashboard" button
   - ✅ "Audit Log" button
   - ✅ "User List" page with all users
   - ✅ Delete buttons on user cards
   - ✅ Role dropdown to change user roles
   - ✅ Reset password buttons

### Test 4: Regular User Dashboard

1. Login as a regular user (non-Admin)
2. You should see:
   - ✅ Welcome message with your name
   - ✅ Your profile picture/avatar
   - ✅ Your complete profile information
   - ✅ Personal details (name, email, gender)
   - ✅ Location details (country, state, city, zip)
   - ✅ Your interests
   - ✅ "Edit Profile" button
   - ✅ NO "Admin Dashboard" or "Manage Users" buttons

### Test 5: Regular User Restrictions

1. Login as a regular user (non-Admin)
2. Verify restrictions:
   - ✅ Be redirected to `/dashboard` if you try to access `/users`
   - ✅ Be redirected to `/dashboard` if you try to access `/admin/dashboard`
   - ✅ Be redirected to `/dashboard` if you try to access `/admin/audit`
   - ✅ Be able to edit your own profile at `/edit-user/:your-id`
   - ✅ NOT see Admin Dashboard button
   - ✅ NOT see Audit Log button
   - ✅ NOT see Delete buttons
   - ✅ NOT see Role dropdowns

### Test 6: Backend API Protection

Use Postman or curl to test API protection:

#### Test as Regular User:

```bash
# Login as regular user
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Copy the token from response
# Try to access admin-only endpoint

curl http://localhost:5000/api/users \
  -H "Authorization: Bearer YOUR_USER_TOKEN"

# Expected: 403 Forbidden - insufficient privileges
```

#### Test as Admin:

```bash
# Login as admin
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'

# Copy the token from response
# Try to access admin-only endpoint

curl http://localhost:5000/api/users \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Expected: 200 OK - returns list of all users
```

---

## Step 4: Check Audit Logging

### Create Some Admin Actions

As an admin:
1. Delete a user
2. Change a user's role
3. Reset a user's password

### View Audit Log

1. As admin, navigate to http://localhost:3000/admin/audit
2. You should see audit entries like:

```
2026-01-29T10:30:15.123Z - User admin@example.com (id=1) deleted user id=5
2026-01-29T10:31:20.456Z - User admin@example.com (id=1) changed role for user id=3 to Admin
2026-01-29T10:32:45.789Z - User admin@example.com (id=1) reset password for user id=4
```

### View Audit Log File Directly

```bash
# On Windows
type server\logs\audit.log

# On Mac/Linux
cat server/logs/audit.log
```

---

## Step 5: Promote/Demote Users

### To make a regular user an Admin:

**Option 1: Using the UI (as Admin)**
1. Login as Admin
2. Go to User List
3. Find the user you want to promote
4. Change the dropdown from "User" to "Admin"
5. Confirm the change

**Option 2: Using SQL**
```sql
UPDATE users SET role = 'Admin' WHERE email = 'user@example.com';
```

### To demote an Admin to User:

**Option 1: Using the UI (as Admin)**
1. Login as Admin
2. Go to User List
3. Find the admin you want to demote
4. Change the dropdown from "Admin" to "User"
5. Confirm the change

**Option 2: Using SQL**
```sql
UPDATE users SET role = 'User' WHERE email = 'admin@example.com';
```

---

## Complete Testing Checklist

### ✅ Database Tests
- [ ] Role column exists in users table
- [ ] Default value for role is 'User'
- [ ] First user has role = 'Admin'
- [ ] New users get role = 'User'

### ✅ Admin Functionality
- [ ] Admin can view UserList page
- [ ] Admin can see all users
- [ ] Admin can edit any user
- [ ] Admin can delete any user
- [ ] Admin can change user roles
- [ ] Admin can view Admin Dashboard
- [ ] Admin can view Audit Log
- [ ] Admin actions are logged to audit.log

### ✅ Regular User Restrictions
- [ ] Regular user cannot access /users (redirects to /dashboard)
- [ ] Regular user cannot access /admin/dashboard (redirects)
- [ ] Regular user cannot access /admin/audit (redirects)
- [ ] Regular user can edit only their own profile
- [ ] Regular user cannot delete any user
- [ ] Regular user cannot change roles

### ✅ API Protection
- [ ] GET /api/users requires Admin role (403 for users)
- [ ] DELETE /api/users/:id requires Admin role
- [ ] PATCH /api/users/:id/role requires Admin role
- [ ] GET /api/admin/dashboard requires Admin role
- [ ] GET /api/admin/audit requires Admin role
- [ ] PUT /api/users/:id allows owner or admin
- [ ] GET /api/users/:id allows owner or admin

### ✅ Frontend UI
- [ ] Admin Dashboard button shows only for admins
- [ ] Audit Log button shows only for admins
- [ ] Delete buttons show only for admins
- [ ] Role dropdown shows only for admins
- [ ] Edit button shows for admin OR owner
- [ ] Regular users see limited navigation

---

## Troubleshooting

### Issue: "column users.role does not exist"
**Solution:** Run the migration script `add_role_column.sql`

### Issue: All users have NULL role
**Solution:** Run this SQL:
```sql
UPDATE users SET role = 'User' WHERE role IS NULL;
UPDATE users SET role = 'Admin' WHERE id = (SELECT MIN(id) FROM users);
```

### Issue: Regular user can still access admin pages
**Solution:** 
1. Check the user's role in database:
```sql
SELECT email, role FROM users WHERE email = 'user@example.com';
```
2. Ensure localStorage has the correct user data (check browser dev tools → Application → Local Storage)
3. Try logging out and logging back in

### Issue: 403 Forbidden even for admin
**Possible Causes:**
1. JWT token doesn't include role
2. Token expired
3. Admin user's role is not properly set in database

**Solution:**
1. Check if role is in JWT token (decode at jwt.io)
2. Login again to get a fresh token
3. Verify admin role in database:
```sql
SELECT id, email, role FROM users WHERE role = 'Admin';
```

### Issue: Audit log not showing entries
**Solution:**
1. Check if `server/logs/` directory exists
2. Check if `server/logs/audit.log` file exists
3. Perform an admin action (delete user, change role, reset password)
4. Check file again:
```bash
type server\logs\audit.log
```

---

## Summary

After completing this setup:
- ✅ Your database has a `role` column
- ✅ First user is automatically Admin
- ✅ New users default to "User" role
- ✅ Admins can manage all users
- ✅ Regular users can only manage themselves
- ✅ All routes are protected (frontend and backend)
- ✅ Admin actions are logged

Your RBAC system is now fully functional! 🎉
