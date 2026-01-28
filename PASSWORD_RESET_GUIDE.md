# Password Reset Flow - Complete Guide

## Overview
The application now has a complete password reset flow with multiple fallback options for users to reset their password.

---

## Flow Options

### Option 1: Standard Email Flow (Automatic)
1. User clicks "Forgot your password?" on login page
2. User enters their email address
3. Backend generates JWT reset token (valid for 1 hour)
4. Email is sent with reset link (in production)
5. User clicks link in email or navigates to reset page

### Option 2: Manual Link Display (UI Fallback)
1. User clicks "Forgot your password?" on login page
2. User enters their email address
3. **System displays the reset link on UI**
4. User can:
   - **Copy the link** using the "Copy Link" button
   - **Open in new tab** using the "Open Reset Page" button
   - **Paste in browser manually** if needed
5. User proceeds to reset their password

### Option 3: Manual Token Input (Recovery Fallback)
1. User receives reset link via email but loses it
2. User navigates to `/reset-password` without a token
3. User can **paste their reset token** manually
4. System verifies token and allows password reset

---

## Components & Features

### ForgotPassword Page (`ForgotPassword.jsx`)
**Before Reset:**
- Email input field
- Email validation
- "Send Reset Link" button

**After Reset (New UI):**
- ✅ Reset link displayed in read-only field
- ✅ **Copy Link button** - Copies to clipboard with confirmation
- ✅ **Open Reset Page button** - Opens reset page in new tab
- ✅ "Request Another Link" button - Resets form for new request
- Navigation links to Login and Register pages

### ResetPassword Page (`ResetPassword.jsx`)
**With Token in URL:**
- Password input field
- Confirm password field
- Password strength validation (min 6 characters)
- "Reset Password" button

**Without Token (Fallback):**
- ✅ **Token input field** - User can paste their token
- ✅ "Verify Token" button - Validates and uses token
- Links to:
  - "Request a password reset" (forgot-password page)
  - "Login here" (login page)

---

## Backend Endpoints

### POST `/api/users/forgot-password`
**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "message": "Password reset link sent to your email",
  "resetLink": "http://localhost:3000/reset-password?token=eyJhbGc...",
  "token": "eyJhbGc..." // Token for manual use
}
```

### POST `/api/users/reset-password-token`
**Request:**
```json
{
  "token": "eyJhbGc...",
  "password": "newPassword123"
}
```

**Response:**
```json
{
  "message": "Password reset successful",
  "user": { ... }
}
```

---

## Security Features

✅ **Token Expiration**: JWT tokens expire in 1 hour
✅ **Token Verification**: Backend verifies token signature before resetting
✅ **Error Handling**: Expired tokens trigger clear error messages
✅ **Password Validation**: Minimum 6 characters required
✅ **Confirmation**: Users must confirm new password
✅ **No Plain Text**: Tokens never stored in database
✅ **HTTPS Ready**: Designed for secure transmission (use HTTPS in production)

---

## User Experience Flow Diagram

```
User Forgets Password
        ↓
    [Login Page]
        ↓
    "Forgot password?" link
        ↓
    [Forgot Password Page]
        ├─→ Enter Email
        ├─→ System generates token
        └─→ [Shows Reset Link UI]
            ├─→ Copy to Clipboard ─→ Paste in Browser
            ├─→ Open in New Tab ──→ [Reset Password Page]
            └─→ Email (in production)
                ↓
            [Reset Password Page]
            ├─→ Enter New Password
            ├─→ Confirm Password
            └─→ Reset Password Button
                ↓
            [Success Message]
                ↓
            [Redirect to Login]
                ↓
            [User can login with new password]
```

---

## Fallback Scenarios

| Scenario | Solution |
|----------|----------|
| User doesn't receive email | Can copy link from UI immediately |
| User loses email later | Can use `/reset-password` and paste token manually |
| User clicks link from email | Opens reset page with token in URL |
| Token expires (1 hour) | Can request new link from forgot password page |
| User goes to reset-password without token | Manual token input field appears |

---

## Implementation Details

### Frontend Files Modified
- `client/src/pages/ForgotPassword.jsx` - Added UI link display and copy functionality
- `client/src/pages/ResetPassword.jsx` - Added manual token input fallback
- `client/src/App.jsx` - Routes for forgot-password and reset-password pages
- `client/src/services/api.js` - API calls for forgot and reset endpoints

### Backend Files Modified
- `server/controllers/userController.js` - forgotPassword and resetPasswordWithToken functions
- `server/routes/userRoutes.js` - Routes for forgot-password and reset-password-token endpoints

---

## Testing the Flow

### Test Case 1: Email Reset (Simulate)
1. Navigate to Login → Click "Forgot your password?"
2. Enter email address
3. See reset link displayed on UI
4. Copy and paste URL in new tab
5. Enter new password and confirm
6. See success message and redirect to login

### Test Case 2: Manual Token Input
1. Copy the token from forgot password page
2. Navigate to `/reset-password` (without token in URL)
3. Paste token in the "Reset Token" field
4. Click "Verify Token"
5. Enter new password and confirm
6. See success message and redirect to login

### Test Case 3: Email Link (Production)
1. Request password reset
2. Check email for reset link
3. Click link (automatically has token in URL)
4. Enter new password and confirm
5. See success message and redirect to login

---

## Notes for Production

1. **Email Integration**: Currently the API returns the reset link in the response. In production:
   - Send actual email via Nodemailer, SendGrid, or similar
   - Include reset link in email body
   - Don't expose token in API response

2. **HTTPS**: Always use HTTPS in production to protect tokens in transit

3. **Token Security**: Consider adding:
   - Token blacklist after use
   - Rotating tokens for additional security
   - Rate limiting on forgot password endpoint

4. **Email Template**: Create professional HTML email template with:
   - Reset link with proper branding
   - Expiration time information
   - Support contact information
   - Security warning to never share the link
