import React, { useContext, useState, useEffect } from 'react';
import { Container, Button, Card, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { getUser, getCountries, getStates, getCities } from '../services/api';

const Dashboard = () => {
  const { user, logout, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [userDetails, setUserDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  useEffect(() => {
    if (user && user.id) {
      fetchUserDetails();
      fetchLocationData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      const res = await getUser(user.id, token);
      setUserDetails(res.data);
    } catch (err) {
      setError('Failed to load user details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLocationData = async () => {
    try {
      const [countriesRes, statesRes, citiesRes] = await Promise.all([
        getCountries(),
        getStates(),
        getCities(user?.state_id)
      ]);
      setCountries(countriesRes.data);
      setStates(statesRes.data);
      setCities(citiesRes.data);
    } catch (err) {
      console.error('Failed to fetch location data:', err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getLocationName = (id, list) => {
    const item = list.find(l => String(l.value) === String(id));
    return item ? item.label : id || 'N/A';
  };

  const Avatar = ({ src, name, size = 120 }) => {
    const [imgError, setImgError] = useState(false);
    const initials = (name || '').split(' ').map(n => n && n[0]).filter(Boolean).join('').slice(0, 2).toUpperCase();
    const hasSrc = Boolean(src) && !imgError;
    
    if (hasSrc) {
      const apiBase = (process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
      const finalSrc = src.startsWith('/') ? `${apiBase}${src}` : src;
      return (
        <img
          src={finalSrc}
          alt={name || 'avatar'}
          onError={() => setImgError(true)}
          style={{ 
            width: size, 
            height: size, 
            objectFit: 'cover', 
            borderRadius: '50%',
            border: '4px solid #667eea',
            boxShadow: '0 8px 20px rgba(102, 126, 234, 0.3)'
          }}
        />
      );
    }
    
    return (
      <div style={{ 
        width: size, 
        height: size, 
        borderRadius: '50%', 
        background: 'linear-gradient(135deg, #667eea, #764ba2)', 
        display: 'inline-flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        fontWeight: 700, 
        color: 'white',
        fontSize: size / 2.5,
        border: '4px solid rgba(255,255,255,0.2)',
        boxShadow: '0 8px 20px rgba(102, 126, 234, 0.3)'
      }}>
        {initials || 'U'}
      </div>
    );
  };

  if (loading) {
    return (
      <Container className="mt-4 text-center">
        <Spinner animation="border" style={{ color: '#667eea' }} />
        <p className="mt-3" style={{ color: '#b8c7d6' }}>Loading your dashboard...</p>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 style={{
            color: '#e6eef8',
            fontSize: '2.5rem',
            fontWeight: 700,
            marginBottom: '0.5rem'
          }}>
            My Dashboard
          </h2>
          <p style={{ color: '#b8c7d6', fontSize: '1.1rem', margin: 0 }}>
            Welcome back, <strong style={{ color: '#a8b5ff' }}>{userDetails?.first_name}!</strong>
          </p>
        </div>
        <div>
          {user && user.role === 'Admin' && (
            <>
              <Button className="btn-ivory me-2" size="sm" onClick={() => navigate('/admin/dashboard')}>
                Admin Dashboard
              </Button>
              <Button className="btn-ivory me-2" size="sm" onClick={() => navigate('/users')}>
                Manage Users
              </Button>
            </>
          )}
          <Button variant="secondary" onClick={handleLogout}>Logout</Button>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Profile Card */}
      {userDetails && (
        <Row>
          <Col lg={4} className="mb-4">
            <Card style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.98), rgba(255,255,255,0.95))',
              borderRadius: '20px',
              boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
              border: 'none',
              padding: '2rem',
              textAlign: 'center'
            }}>
              <Card.Body>
                <div className="mb-4">
                  <Avatar 
                    src={userDetails.profile_picture || userDetails.profile} 
                    name={`${userDetails.first_name} ${userDetails.last_name}`}
                    size={120}
                  />
                </div>
                <h3 style={{ 
                  color: '#1f2937', 
                  fontWeight: 700,
                  marginBottom: '0.5rem'
                }}>
                  {userDetails.first_name} {userDetails.last_name}
                </h3>
                <p style={{ 
                  color: '#667eea', 
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  marginBottom: '1rem'
                }}>
                  {userDetails.role || 'User'}
                </p>
                <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
                  {userDetails.email}
                </p>
                <Button 
                  variant="primary" 
                  className="w-100 mb-2"
                  style={{
                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                    border: 'none',
                    padding: '0.75rem',
                    fontWeight: 600,
                    borderRadius: '10px'
                  }}
                  onClick={() => navigate(`/edit-user/${userDetails.id}`)}
                >
                  Edit Profile
                </Button>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={8} className="mb-4">
            <Card style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.98), rgba(255,255,255,0.95))',
              borderRadius: '20px',
              boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
              border: 'none',
              padding: '2rem'
            }}>
              <Card.Body>
                <h4 style={{ 
                  color: '#1f2937', 
                  fontWeight: 700,
                  marginBottom: '1.5rem'
                }}>
                  Personal Information
                </h4>
                
                <Row className="mb-3">
                  <Col md={6}>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong style={{ color: '#6b7280', fontSize: '0.9rem' }}>First Name</strong>
                      <p style={{ color: '#1f2937', fontSize: '1.1rem', fontWeight: 500, margin: '0.25rem 0' }}>
                        {userDetails.first_name || 'N/A'}
                      </p>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong style={{ color: '#6b7280', fontSize: '0.9rem' }}>Last Name</strong>
                      <p style={{ color: '#1f2937', fontSize: '1.1rem', fontWeight: 500, margin: '0.25rem 0' }}>
                        {userDetails.last_name || 'N/A'}
                      </p>
                    </div>
                  </Col>
                </Row>

                <Row className="mb-3">
                  <Col md={6}>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong style={{ color: '#6b7280', fontSize: '0.9rem' }}>Email</strong>
                      <p style={{ color: '#667eea', fontSize: '1.1rem', fontWeight: 500, margin: '0.25rem 0' }}>
                        {userDetails.email || 'N/A'}
                      </p>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong style={{ color: '#6b7280', fontSize: '0.9rem' }}>Last Login</strong>
                      <p style={{ color: '#1f2937', fontSize: '1.1rem', fontWeight: 500, margin: '0.25rem 0' }}>
                        {userDetails.last_login 
                          ? new Date(userDetails.last_login).toLocaleString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: true
                            })
                          : 'First time login'}
                      </p>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong style={{ color: '#6b7280', fontSize: '0.9rem' }}>Gender</strong>
                      <p style={{ color: '#1f2937', fontSize: '1.1rem', fontWeight: 500, margin: '0.25rem 0' }}>
                        {userDetails.gender || 'N/A'}
                      </p>
                    </div>
                  </Col>
                </Row>

                <h5 style={{ 
                  color: '#1f2937', 
                  fontWeight: 700,
                  marginTop: '2rem',
                  marginBottom: '1rem'
                }}>
                  Location Details
                </h5>

                <Row className="mb-3">
                  <Col md={6}>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong style={{ color: '#6b7280', fontSize: '0.9rem' }}>Country</strong>
                      <p style={{ color: '#1f2937', fontSize: '1.1rem', fontWeight: 500, margin: '0.25rem 0' }}>
                        {getLocationName(userDetails.country_id, countries)}
                      </p>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong style={{ color: '#6b7280', fontSize: '0.9rem' }}>State</strong>
                      <p style={{ color: '#1f2937', fontSize: '1.1rem', fontWeight: 500, margin: '0.25rem 0' }}>
                        {getLocationName(userDetails.state_id, states)}
                      </p>
                    </div>
                  </Col>
                </Row>

                <Row className="mb-3">
                  <Col md={6}>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong style={{ color: '#6b7280', fontSize: '0.9rem' }}>City</strong>
                      <p style={{ color: '#1f2937', fontSize: '1.1rem', fontWeight: 500, margin: '0.25rem 0' }}>
                        {getLocationName(userDetails.city_id, cities)}
                      </p>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong style={{ color: '#6b7280', fontSize: '0.9rem' }}>ZIP Code</strong>
                      <p style={{ color: '#1f2937', fontSize: '1.1rem', fontWeight: 500, margin: '0.25rem 0' }}>
                        {userDetails.zip || 'N/A'}
                      </p>
                    </div>
                  </Col>
                </Row>

                <h5 style={{ 
                  color: '#1f2937', 
                  fontWeight: 700,
                  marginTop: '2rem',
                  marginBottom: '1rem'
                }}>
                  Interests
                </h5>
                <p style={{ 
                  color: '#1f2937', 
                  fontSize: '1.1rem', 
                  fontWeight: 500,
                  background: 'rgba(102, 126, 234, 0.1)',
                  padding: '0.75rem',
                  borderRadius: '10px'
                }}>
                  {userDetails.interests || 'No interests specified'}
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default Dashboard;
