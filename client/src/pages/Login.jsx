import React, { useState, useContext } from 'react';
import InputField from '../components/InputField';
import Button from '../components/Button';
import { loginUser } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Card, Form, Alert } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    // Clear error for this field
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleBlur = (e) => {
    const fieldName = e.target.name;
    const err = validate(fieldName);
    setErrors({ ...errors, [fieldName]: err });
  };

  const validate = (fieldName) => {
    if (fieldName === 'email') {
      if (!form.email) return 'Email is required';
      if (!/\S+@\S+\.\S+/.test(form.email)) return 'Email is not valid';
      return '';
    }
    if (fieldName === 'password') return !form.password ? 'Password is required' : '';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage('');
    const errs = {};
    ['email', 'password'].forEach(field => {
      errs[field] = validate(field);
    });
    setErrors(errs);
    if (Object.values(errs).some(err => err)) return;
    setLoading(true);
    try {
      const res = await loginUser(form);
      login(res.data.user, res.data.token);
      navigate('/users');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Incorrect email or password');
    } finally {
      setLoading(false);
    }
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
      }}>Welcome Back</h3>
      {message && <Alert variant="danger">{message}</Alert>}
      <Form onSubmit={handleSubmit} noValidate>
        <InputField label="Email" type="email" name="email" value={form.email} onChange={handleChange} required error={errors.email} onBlur={handleBlur} />
        <InputField label="Password" type="password" name="password" value={form.password} onChange={handleChange} required error={errors.password} onBlur={handleBlur} />
        <Button text={loading ? 'Logging in...' : 'Login'} type="submit" disabled={Object.values(errors).some(err => err) || loading} />
      </Form>
      <hr />
      <div className="text-center">
        <p>Don't have an account? <Link to="/register">Register here</Link></p>
        <p><Link to="/forgot-password">Forgot your password?</Link></p>
      </div>
    </Card>
  );
};

export default Login;
