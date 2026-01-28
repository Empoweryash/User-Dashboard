import React, { useState } from 'react';
import InputField from '../components/InputField';
import Button from '../components/Button';
import { forgotPassword as forgotPasswordAPI } from '../services/api';
import { Card, Alert, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [resetLink, setResetLink] = useState('');

  const validateEmail = () => {
    if (!email) return 'Email is required';
    if (!/\S+@\S+\.\S+/.test(email)) return 'Email is not valid';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    
    const err = validateEmail();
    if (err) {
      setError(err);
      return;
    }

    setLoading(true);
    try {
      // Call the forgot password API
      const res = await forgotPasswordAPI({ email });
      const fullResetLink = res.data.resetLink || `${window.location.origin}/reset-password?token=${res.data.token}`;
      setResetLink(fullResetLink);
      setMessage(`A password reset link has been sent to ${email}. You can also use the link below.`);
      setSuccess(true);
      setEmail('');
    } catch (err) {
      setError(err.response?.data?.message || 'Error sending reset email');
    } finally {
      setLoading(false);
    }
  };

  const copyLinkToClipboard = () => {
    navigator.clipboard.writeText(resetLink);
    alert('Reset link copied to clipboard!');
  };

  return (
    <Card className="p-4 mt-4 shadow-sm" style={{
      background: 'linear-gradient(135deg, rgba(255,255,255,0.98), rgba(255,255,255,0.95))',
      borderRadius: '20px',
      boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
      maxWidth: '450px',
      margin: '3rem auto'
    }}>
      <h3 style={{
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        fontSize: '2rem',
        marginBottom: '2rem'
      }}>Reset Password</h3>
      {message && <Alert variant={success ? 'success' : 'info'}>{message}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}
      
      {!success ? (
        <form onSubmit={handleSubmit}>
          <p className="text-muted">Enter your email address and we'll send you a link to reset your password.</p>
          <InputField 
            label="Email" 
            type="email" 
            value={email} 
            onChange={(e) => {
              setEmail(e.target.value);
              setError('');
            }} 
            required 
          />
          <Button text={loading ? 'Sending...' : 'Send Reset Link'} type="submit" disabled={loading} />
        </form>
      ) : null}

      {success && resetLink && (
        <div className="mt-4 p-3 border rounded bg-light">
          <h5>Reset Password Link</h5>
          <p className="text-muted">Click the link below or copy and paste it in your browser:</p>
          <Form.Group className="mb-3">
            <Form.Control 
              type="text" 
              value={resetLink} 
              readOnly 
              onClick={(e) => e.target.select()}
              style={{ fontSize: '12px' }}
            />
          </Form.Group>
          <div className="d-flex gap-2 mb-3">
            <Button 
              text="Copy Link" 
              type="button" 
              onClick={copyLinkToClipboard}
              variant="info"
            />
            <a 
              href={resetLink} 
              className="btn btn-primary"
              target="_blank"
              rel="noreferrer"
            >
              Open Reset Page
            </a>
          </div>
          <Button 
            text="Request Another Link" 
            type="button" 
            onClick={() => {
              setSuccess(false);
              setResetLink('');
              setMessage('');
            }}
          />
        </div>
      )}

      <hr />
      <div className="text-center">
        <p>Remember your password? <Link to="/login">Login here</Link></p>
        <p>Don't have an account? <Link to="/register">Register here</Link></p>
      </div>
    </Card>
  );
};

export default ForgotPassword;
