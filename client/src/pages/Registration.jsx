import React, { useState, useEffect, useRef } from 'react';
import InputField from '../components/InputField';
import SelectField from '../components/SelectField';
import RadioGroup from '../components/RadioGroup';
import CheckboxGroup from '../components/CheckboxGroup';
import CustomButton from '../components/Button';
import { registerUser, getCountries, getStates, getCities, bulkCreateUsers, bulkCreateUsersStream } from '../services/api';
import { Card, Row, Col, Form, Alert, Spinner, Button as RBButton, Modal } from 'react-bootstrap';
import { showToast } from '../utils/toastService';
import { useNavigate, Link } from 'react-router-dom';

const Registration = () => {
  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', password: '', confirm_password: '',
    gender: '', state_id: '', city_id: '', country_id: '', zip: '', interests: [], profile: null
  });
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [countries, setCountries] = useState([]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPasswordRules, setShowPasswordRules] = useState(false);
  const [passwordChecks, setPasswordChecks] = useState({
    length: false,
    upper: false,
    lower: false,
    number: false,
    special: false
  });
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Fetch countries on component mount
  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    try {
      const response = await getCountries();
      setCountries(response.data || []);
    } catch (error) {
      console.error('Error fetching countries:', error);
      setCountries([]);
    }
  };

  // update password checks in real-time
  useEffect(() => {
    const pw = form.password || '';
    setPasswordChecks({
      length: pw.length >= 8,
      upper: /[A-Z]/.test(pw),
      lower: /[a-z]/.test(pw),
      number: /[0-9]/.test(pw),
      special: /[!@#$%^&*(),.?":{}|<>[\];'`~\-=_+\\/]/.test(pw)
    });
  }, [form.password]);

  const fetchStates = async (countryId) => {
    try {
      if (!countryId) {
        setStates([]);
        return;
      }
      const response = await getStates(countryId);
      setStates(response.data || []);
      setCities([]);
      setForm(prev => ({ ...prev, state_id: '', city_id: '' }));
    } catch (error) {
      console.error('Error fetching states:', error);
      setStates([]);
    }
  };

  const fetchCities = async (stateId) => {
    try {
      if (!stateId) {
        setCities([]);
        return;
      }
      const response = await getCities(stateId);
      setCities(response.data || []);
      setForm(prev => ({ ...prev, city_id: '' }));
    } catch (error) {
      console.error('Error fetching cities:', error);
      setCities([]);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setForm({
        ...form,
        interests: checked
          ? [...form.interests, value]
          : form.interests.filter((i) => i !== value),
      });
    } else if (type === 'file') {
      const file = e.target.files && e.target.files[0];
      console.log('Registration.handleChange - file selected:', !!file, file && { name: file.name, size: file.size, type: file.type });
      setForm({ ...form, profile: file });
    } else {
      setForm({ ...form, [name]: value });
      // Fetch states when country changes
      if (name === 'country_id') {
        fetchStates(value);
      }
      // Fetch cities when state changes
      if (name === 'state_id') {
        fetchCities(value);
      }
    }
    // Clear error for this field
    setErrors({ ...errors, [name]: '' });
  };

  const handleBlur = (e) => {
    const fieldName = e.target.name;
    const err = validate(fieldName);
    setErrors({ ...errors, [fieldName]: err });
    if (fieldName === 'password') setShowPasswordRules(false);
  };

  const validate = (fieldName) => {
    if (fieldName === 'first_name') return !form.first_name ? 'First name is required' : '';
    if (fieldName === 'last_name') return !form.last_name ? 'Last name is required' : '';
    if (fieldName === 'email') {
      if (!form.email) return 'Email is required';
      if (!/\S+@\S+\.\S+/.test(form.email)) return 'Email is not valid';
      return '';
    }
    if (fieldName === 'password') {
      if (!form.password) return 'Password is required';
      const c = passwordChecks;
      const ok = c.length && c.upper && c.lower && c.number && c.special;
      return ok ? '' : 'Password must be at least 8 characters and include upper, lower, number and special character';
    }
    if (fieldName === 'confirm_password') return form.password !== form.confirm_password ? 'Passwords do not match' : '';
    if (fieldName === 'country_id') return !form.country_id ? 'Country is required' : '';
    if (fieldName === 'state_id') return !form.state_id ? 'State is required' : '';
    if (fieldName === 'city_id') return !form.city_id ? 'City is required' : '';
    if (fieldName === 'zip') return !form.zip ? 'Zip is required' : '';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage('');
    const errs = {};
    const fields = ['first_name', 'last_name', 'email', 'password', 'confirm_password', 'country_id', 'state_id', 'city_id', 'zip'];
    fields.forEach(field => {
      errs[field] = validate(field);
    });
    setErrors(errs);
    if (Object.values(errs).some(err => err)) return;
    setLoading(true);
    const formData = new FormData();
    for (let key in form) {
      if (key === 'interests') {
        formData.append(key, form[key].join(','));
      } else if (key === 'profile') {
        if (form.profile) formData.append('profile', form.profile);
      } else {
        formData.append(key, form[key]);
      }
    }
    // Debug: log presence of file
    console.log('Submitting registration, profile field:', form.profile);
    try {
      const res = await registerUser(formData);
      setMessage(res.data.message);
      showToast({ message: 'Registration successful! Please login.', variant: 'success' });
      setForm({
        first_name: '', last_name: '', email: '', password: '', confirm_password: '',
        gender: '', state_id: '', city_id: '', country_id: '', zip: '', interests: [], profile: null
      });
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      const msg = err.response?.data?.message || 'Error registering user';
      setMessage(msg);
      showToast({ message: msg, variant: 'danger' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Modal show={loading} centered backdrop="static" keyboard={false}>
        <Modal.Body className="text-center py-4">
          <Spinner animation="border" role="status" />
          <div className="mt-2">Processing, please wait...</div>
        </Modal.Body>
      </Modal>

      {/* Global toast shown from App-level; use showToast() from utils/toastService */}

      <Card className="p-4 mt-4 shadow-sm dark-card">
      <h3 className="mb-3">Create Account</h3>
      {message && <Alert variant="info">{message}</Alert>}
      <Form onSubmit={handleSubmit} noValidate>
        <Row>
          <Col md={6}>
            <InputField label="First Name" name="first_name" value={form.first_name} onChange={handleChange} required error={errors.first_name} onBlur={handleBlur} />
          </Col>
          <Col md={6}>
            <InputField label="Last Name" name="last_name" value={form.last_name} onChange={handleChange} required error={errors.last_name} onBlur={handleBlur} />
          </Col>
        </Row>

        <RadioGroup
          label="Gender"
          name="gender"
          options={[{ label: 'Male', value: 'Male' }, { label: 'Female', value: 'Female' }]}
          selected={form.gender}
          onChange={handleChange}
        />

        <InputField label="Email" type="email" name="email" value={form.email} onChange={handleChange} required error={errors.email} onBlur={handleBlur} />
        <InputField label="Password" type="password" name="password" value={form.password} onChange={handleChange} required error={errors.password} onBlur={handleBlur} onFocus={() => setShowPasswordRules(true)} />
        {(showPasswordRules || form.password) && (
          <div style={{ padding: '8px 12px', background: 'transparent' }}>
            <div style={{ fontSize: '13px', marginBottom: '6px', color: '#6b7280' }}>Password must contain:</div>
            <ul style={{ listStyle: 'none', paddingLeft: 0, margin: 0 }}>
              <li style={{ color: passwordChecks.length ? '#10b981' : '#6b7280', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: 16 }}>{passwordChecks.length ? '✓' : '○'}</span>
                At least 8 characters
              </li>
              <li style={{ color: passwordChecks.upper ? '#10b981' : '#6b7280', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: 16 }}>{passwordChecks.upper ? '✓' : '○'}</span>
                One uppercase letter
              </li>
              <li style={{ color: passwordChecks.lower ? '#10b981' : '#6b7280', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: 16 }}>{passwordChecks.lower ? '✓' : '○'}</span>
                One lowercase letter
              </li>
              <li style={{ color: passwordChecks.number ? '#10b981' : '#6b7280', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: 16 }}>{passwordChecks.number ? '✓' : '○'}</span>
                One number
              </li>
              <li style={{ color: passwordChecks.special ? '#10b981' : '#6b7280', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: 16 }}>{passwordChecks.special ? '✓' : '○'}</span>
                One special character (e.g. !@#$%)
              </li>
            </ul>
          </div>
        )}
        <InputField label="Confirm Password" type="password" name="confirm_password" value={form.confirm_password} onChange={handleChange} required error={errors.confirm_password} onBlur={handleBlur} />

        <SelectField label="Country" name="country_id" value={form.country_id} onChange={handleChange} options={countries} required error={errors.country_id} onBlur={handleBlur} />
        <SelectField label="State" name="state_id" value={form.state_id} onChange={handleChange} options={states} required error={errors.state_id} onBlur={handleBlur} />
        <SelectField label="City" name="city_id" value={form.city_id} onChange={handleChange} options={cities} required error={errors.city_id} onBlur={handleBlur} />

        <InputField label="Zip" name="zip" value={form.zip} onChange={handleChange} required error={errors.zip} onBlur={handleBlur} />

        <CheckboxGroup
          label="Area of Interest"
          options={[
            { label: 'Reading', value: 'Reading' },
            { label: 'Writing', value: 'Writing' },
            { label: 'Traveling', value: 'Traveling' },
            { label: 'Playing', value: 'Playing' },
          ]}
          selectedValues={form.interests}
          onChange={handleChange}
        />

        <InputField label="Profile Picture" type="file" name="profile" onChange={handleChange} />

          <CustomButton text={loading ? 'Registering...' : 'Register'} type="submit" disabled={Object.values(errors).some(err => err) || loading} />
        <div className="mt-3">
          <input ref={fileInputRef} type="file" accept=".json,.csv" style={{ display: 'none' }} onChange={async (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            const text = await file.text();
            let users = [];
            try {
              if (file.name.endsWith('.json')) {
                users = JSON.parse(text);
              } else {
                // simple CSV parser: first row headers, comma-separated
                const lines = text.split(/\r?\n/).filter(Boolean);
                const headers = lines[0].split(',').map(h => h.trim());
                users = lines.slice(1).map(line => {
                  const cols = line.split(',').map(c => c.trim());
                  const obj = {};
                  headers.forEach((h, i) => { obj[h] = cols[i] ?? ''; });
                  return obj;
                });
              }
            } catch (err) {
              showToast({ message: 'Failed to parse file', variant: 'danger' });
              return;
            }

            if (!Array.isArray(users) || users.length === 0) {
              showToast({ message: 'No users found in file', variant: 'danger' });
              return;
            }

            try {
              setLoading(true);
              let res;
              
              // Use streaming endpoint for large datasets (> 100 users) or large files (> 100KB)
              if (users.length > 100 || file.size > 100 * 1024) {
                console.log(`📊 Using streaming upload for ${users.length} users (${(file.size / 1024).toFixed(2)} KB)`);
                showToast({ message: `Processing ${users.length} users... This may take a moment.`, variant: 'info' });
                res = await bulkCreateUsersStream(file);
              } else {
                console.log(`📊 Using standard upload for ${users.length} users`);
                res = await bulkCreateUsers(users);
              }
              
              console.log('bulkCreate response', res);
              const ok = res && (res.status === 200 || res.status === 201);
              if (ok) {
                const insertedCount = res.data?.inserted || res.data?.users?.length || null;
                const totalCount = res.data?.total || users.length;
                const duration = res.data?.duration || '';
                const successMsg = insertedCount 
                  ? `Successfully inserted ${insertedCount}/${totalCount} users${duration ? ` in ${duration}` : ''}`
                  : 'Bulk insert completed';
                showToast({ message: res.data.message || successMsg, variant: 'success' });
                // clear file input
                if (fileInputRef.current) fileInputRef.current.value = '';
                // redirect to login after short confirmation
                setTimeout(() => navigate('/login'), 3000);
              } else {
                showToast({ message: 'Bulk insert returned unexpected response', variant: 'danger' });
                console.error('Unexpected bulk insert response', res);
              }
            } catch (err) {
              const msg = err.response?.data?.message || err.message || 'Bulk insert failed';
              showToast({ message: msg, variant: 'danger' });
              console.error('bulk insert error', err);
            } finally {
              setLoading(false);
            }
          }} />
          <RBButton variant="secondary" onClick={() => fileInputRef.current && fileInputRef.current.click()} disabled={loading}>
            {loading ? (
              <>
                <Spinner animation="border" size="sm" role="status" aria-hidden="true" className="me-2" />
                Processing...
              </>
            ) : 'Bulk Upload'}
          </RBButton>
        </div>
      </Form>
      <hr />
      <div className="text-center">
        <p>Already have an account? <Link to="/login">Login here</Link></p>
      </div>
      
    </Card>
    </>
  );
};

export default Registration;
