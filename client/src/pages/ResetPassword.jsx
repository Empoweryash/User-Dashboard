import React, { useState } from 'react';
import InputField from '../components/InputField';
import Button from '../components/Button';
import { resetPasswordWithToken } from '../services/api';
import { Card, Alert } from 'react-bootstrap';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';

const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [manualToken, setManualToken] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  let token = searchParams.get('token');

  const validate = (fieldName) => {
    if (fieldName === 'password') {
      if (!password) return 'Password is required';
      if (password.length < 6) return 'Password must be at least 6 characters';
      return '';
    }
    if (fieldName === 'confirmPassword') {
      if (!confirmPassword) return 'Confirm password is required';
      if (password !== confirmPassword) return 'Passwords do not match';
      return '';
    }
    return '';
  };

  const handleBlur = (e) => {
    const fieldName = e.target.name;
    const err = validate(fieldName);
    setErrors({ ...errors, [fieldName]: err });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'password') {
      setPassword(value);
    } else if (name === 'confirmPassword') {
      setConfirmPassword(value);
    }
    setErrors({ ...errors, [name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage('');

    const passwordErr = validate('password');
    const confirmErr = validate('confirmPassword');

    if (passwordErr || confirmErr) {
      setErrors({ password: passwordErr, confirmPassword: confirmErr });
      return;
    }

    setLoading(true);
    try {
      // Use manual token if provided, otherwise use URL token
      const tokenToUse = manualToken || token;
      if (!tokenToUse) {
        setMessage('No token provided. Please enter your reset token below.');
        setLoading(false);
        return;
      }
      // Call the reset password API with the token
      await resetPasswordWithToken({ token: tokenToUse, password });
      setMessage('Your password has been reset successfully. Redirecting to login...');
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error resetting password');
    } finally {
      setLoading(false);
    }
  };

  if (!token && !manualToken) {
    return (
      <Card className="p-4 mt-4 shadow-sm" style={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.98), rgba(255,255,255,0.95))',
        borderRadius: '20px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
        maxWidth: '450px',
        margin: '3rem auto'
      }}>
        <h3 style={{
          color: '#667eea',
          fontSize: '1.8rem',
          fontWeight: 700,
          marginBottom: '2rem'
        }}>Reset Password</h3>
        
        {/* Display warning/error messages */}
        {message && (
          <Alert variant="warning" className="mb-3">
            {message}
          </Alert>
        )}
        
        <p className="text-muted">If you don't have a reset token in your URL, you can paste it here:</p>
        
        <div className="mb-4 p-3 border rounded" style={{ borderColor: '#e5e7eb', borderRadius: '12px', background: 'rgba(102, 126, 234, 0.05)' }}>
          <InputField 
            label="Reset Token" 
            type="text" 
            value={manualToken} 
            onChange={(e) => setManualToken(e.target.value)}
            placeholder="Paste your reset token here"
          />
          <Button 
            text="Verify Token" 
            type="button" 
            onClick={() => {
              if (manualToken) {
                window.location.href = `/reset-password?token=${manualToken}`;
              } else {
                alert('Please enter a token');
              }
            }}
          />
        </div>

        <hr />
        <div className="text-center">
          <p>Don't have a token? <Link to="/forgot-password">Request a password reset</Link></p>
          <p>Remember your password? <Link to="/login">Login here</Link></p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4 mt-4 shadow-sm" style={{
      background: 'linear-gradient(135deg, rgba(255,255,255,0.98), rgba(255,255,255,0.95))',
      borderRadius: '20px',
      boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
      maxWidth: '450px',
      margin: '3rem auto'
    }}>
      <h3 style={{
        color: '#667eea',
        fontSize: '2rem',
        fontWeight: 700,
        marginBottom: '2rem'
      }}>Reset Password</h3>

      {/* Display success/error messages */}
      {message && (
        <Alert variant={success ? 'success' : 'danger'} className="mb-3">
          {message}
        </Alert>
      )}

      {!success && (
        <form onSubmit={handleSubmit}>
          <p className="text-muted">Enter your new password below.</p>
          <InputField
            label="New Password"
            type="password"
            name="password"
            value={password}
            onChange={handleChange}
            onBlur={handleBlur}
            required
            error={errors.password}
          />
          <InputField
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            value={confirmPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            required
            error={errors.confirmPassword}
          />
          <Button
            text={loading ? 'Resetting...' : 'Reset Password'}
            type="submit"
            disabled={Object.values(errors).some(err => err) || loading}
          />
        </form>
      )}

      <hr />
      <div className="text-center">
        <p><Link to="/login">Back to Login</Link></p>
      </div>
    </Card>
  );
};

export default ResetPassword;
