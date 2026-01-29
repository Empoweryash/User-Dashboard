import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import InputField from '../components/InputField';
import SelectField from '../components/SelectField';
import RadioGroup from '../components/RadioGroup';
import CheckboxGroup from '../components/CheckboxGroup';
import Button from '../components/Button';
import { AuthContext } from '../context/AuthContext';
import { Card, Form, Alert, Row, Col } from 'react-bootstrap';
import { getCountries, getStates, getCities, getUser, updateUser } from '../services/api';

const EditUser = () => {
  const { id } = useParams();
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    gender: '',
    city_id: '',
    state_id: '',
    country_id: '',
    zip: '',
    interests: [],
    profile: null
  });

  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [countries, setCountries] = useState([]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Fetch countries, states and user data
  useEffect(() => {
    fetchCountries();
    fetchStates();
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Only allow admins or the owner to edit
    if (!user) return;
    if (user.role !== 'Admin' && String(user.id) !== String(id)) {
      navigate('/');
    }
  }, [user, id, navigate]);

  const fetchCountries = async () => {
    try {
      const res = await getCountries();
      setCountries(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStates = async () => {
    try {
      const res = await getStates();
      setStates(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCities = async (stateId) => {
    try {
      const res = await getCities(stateId);
      setCities(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUser = async () => {
    try {
      const res = await getUser(id, token);
      const user = res.data;
      setForm({
        first_name: user.first_name,
        last_name: user.last_name,
        gender: user.gender,
        city_id: user.city_id,
        state_id: user.state_id,
        country_id: user.country_id,
        zip: user.zip,
        interests: user.interests ? user.interests.split(',') : [],
        profile: null
      });

      if (user.state_id) fetchCities(user.state_id);
    } catch (err) {
      alert('Error fetching user data');
      navigate('/users');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setForm({
        ...form,
        interests: checked
          ? [...form.interests, value]
          : form.interests.filter((i) => i !== value)
      });
    } else if (type === 'file') {
      setForm({ ...form, profile: e.target.files[0] });
    } else {
      setForm({ ...form, [name]: value });

      // Fetch cities if state changes
      if (name === 'state_id') {
        setForm({ ...form, state_id: value, city_id: '' });
        fetchCities(value);
        // Clear city error
        setErrors({ ...errors, city_id: '' });
      }
    }
    // Clear error for this field
    setErrors({ ...errors, [name]: '' });
  };

  const handleBlur = (e) => {
    const fieldName = e.target.name;
    const err = validate(fieldName);
    setErrors({ ...errors, [fieldName]: err });
  };

  const validate = (fieldName) => {
    if (fieldName === 'first_name') return !form.first_name ? 'First name is required' : '';
    if (fieldName === 'last_name') return !form.last_name ? 'Last name is required' : '';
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
    ['first_name', 'last_name', 'country_id', 'state_id', 'city_id', 'zip'].forEach(field => {
      errs[field] = validate(field);
    });
    setErrors(errs);
    if (Object.values(errs).some(err => err)) return;
    setLoading(true);
    try {
      const formData = new FormData();
      for (let key in form) {
        if (key === 'interests') formData.append(key, form[key].join(','));
        else formData.append(key, form[key]);
      }

      await updateUser(id, formData, token);

      setMessage('User updated successfully');
      setTimeout(() => navigate('/users'), 1500);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error updating user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-4 mt-4 shadow-sm" style={{
      background: 'linear-gradient(135deg, rgba(255,255,255,0.98), rgba(255,255,255,0.95))',
      borderRadius: '20px',
      boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
      marginBottom: '2rem'
    }}>
      <h3 style={{
        color: '#667eea',
        fontSize: '2rem',
        fontWeight: 700
      }}>Edit User</h3>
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

        <Button text={loading ? 'Updating...' : 'Update User'} type="submit" variant="success" disabled={Object.values(errors).some(err => err) || loading} />
      </Form>
    </Card>
  );
};

export default EditUser;
