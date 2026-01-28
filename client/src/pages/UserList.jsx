import  { useState, useEffect, useContext, useCallback } from 'react';
import { getUsers, deleteUser, resetPassword, getCountries, getStates, getAllCities, getGenders, getSortOptions } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Button, Card, Row, Col, Container, Form, Table, Pagination } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [genders, setGenders] = useState([]);
  const [sortOptions, setSortOptions] = useState([]);
  const [sortBy, setSortBy] = useState(localStorage.getItem('sortBy') || 'first_name');
  const [filterGender, setFilterGender] = useState(localStorage.getItem('filterGender') || '');
  const [filterCountry, setFilterCountry] = useState(localStorage.getItem('filterCountry') || '');
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const fetchUsers = useCallback(async () => {
    try {
      const res = await getUsers(token);
      setUsers(res.data);
    } catch (err) {
      alert('Error fetching users, please login again');
      logout();
      navigate('/login');
    }
  }, [token, logout, navigate]);

  useEffect(() => {
    fetchUsers();
    fetchCountries();
    fetchStates();
    fetchCities();
    fetchGenders();
    fetchSortOptions();
  }, [fetchUsers]);

  useEffect(() => {
    localStorage.setItem('sortBy', sortBy);
  }, [sortBy]);

  useEffect(() => {
    localStorage.setItem('filterGender', filterGender);
  }, [filterGender]);

  useEffect(() => {
    localStorage.setItem('filterCountry', filterCountry);
  }, [filterCountry]);

  

  const fetchCountries = async () => {
    try {
      const res = await getCountries();
      setCountries(res.data);
    } catch (err) {
      console.error('Error fetching countries:', err);
    }
  };

  const fetchStates = async () => {
    try {
      const res = await getStates();
      setStates(res.data);
    } catch (err) {
      console.error('Error fetching states:', err);
    }
  };

  const fetchCities = async () => {
    try {
      const res = await getAllCities();
      setCities(res.data);
    } catch (err) {
      console.error('Error fetching cities:', err);
    }
  };

  const fetchGenders = async () => {
    try {
      const res = await getGenders();
      setGenders(res.data);
    } catch (err) {
      console.error('Error fetching genders:', err);
    }
  };

  const fetchSortOptions = async () => {
    try {
      const res = await getSortOptions();
      setSortOptions(res.data);
    } catch (err) {
      console.error('Error fetching sort options:', err);
    }
  };

  // Inline SVG icons to avoid new dependencies
  const EditIcon = ({ size = 16 }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M12.146.854a.5.5 0 0 1 .708 0l2.292 2.292a.5.5 0 0 1 0 .708l-9.193 9.193a.5.5 0 0 1-.168.11l-4 1.5a.5.5 0 0 1-.65-.65l1.5-4a.5.5 0 0 1 .11-.168l9.193-9.193zM11.207 3L13 4.793 12.5 5.293 10.707 3.5 11.207 3zM10.5 3.707L2 12.207V14h1.793L13 4.793 10.5 3.707z" />
    </svg>
  );

  const DeleteIcon = ({ size = 16 }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M5.5 5.5a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0v-6a.5.5 0 0 1 .5-.5zm5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0v-6a.5.5 0 0 1 .5-.5z"/>
      <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 1 1 0-2h3.11a1 1 0 0 1 .9-.6h2.98c.36 0 .69.22.87.56H14.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM6.5 2a.5.5 0 0 0-.5.5V3h4v-.5a.5.5 0 0 0-.5-.5h-3z"/>
    </svg>
  );

  const ResetIcon = ({ size = 16 }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z"/>
      <path d="M8 1.5a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0V2A.5.5 0 0 1 8 1.5z"/>
    </svg>
  );

  const Avatar = ({ src, name, size = 48 }) => {
    const [imgError, setImgError] = useState(false);
    const initials = (name || '').split(' ').map(n => n && n[0]).filter(Boolean).join('').slice(0,2).toUpperCase();
    const hasSrc = Boolean(src) && !imgError;
    if (hasSrc) {
      // If backend returns a relative path like '/uploads/..', prefix with API origin
      const apiBase = (process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
      const finalSrc = src.startsWith('/') ? `${apiBase}${src}` : src;
      return (
        <img
          src={finalSrc}
          alt={name || 'avatar'}
          onError={() => setImgError(true)}
          style={{ width: size, height: size, objectFit: 'cover', borderRadius: '50%' }}
        />
      );
    }
    return (
      <div style={{ width: size, height: size, borderRadius: '50%', background: '#e6eef9', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, color: '#1f2937' }}>
        {initials || 'U'}
      </div>
    );
  };

  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'
  const [pageSize, setPageSize] = useState(Number(localStorage.getItem('users_page_size')) || 10);
  const [currentPage, setCurrentPage] = useState(1);


  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await deleteUser(id, token);
      setUsers((prev) => prev.filter(u => u.id !== id));
      alert('User deleted');
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting user');
    }
  };

  const handleReset = async (id) => {
    const pwd = window.prompt('Enter new password for user:');
    if (!pwd) return;
    try {
      await resetPassword(id, { password: pwd }, token);
      alert('Password reset successful');
    } catch (err) {
      alert(err.response?.data?.message || 'Error resetting password');
    }
  };

  // Filter and sort users
  const processedUsers = users
    .filter(u => !filterGender || u.gender === filterGender)
    .filter(u => !filterCountry || String(u.country_id) === String(filterCountry))
    .sort((a, b) => {
      if (sortBy === 'name') return (a.first_name + ' ' + a.last_name).localeCompare(b.first_name + ' ' + b.last_name);
      return a[sortBy] > b[sortBy] ? 1 : a[sortBy] < b[sortBy] ? -1 : 0;
    });

  // Pagination
  const totalItems = processedUsers.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const paginatedUsers = processedUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Group the current page by gender for card layout
  const groupedUsers = paginatedUsers.reduce((acc, u) => {
    const key = u.gender || 'Unknown';
    acc[key] = acc[key] || [];
    acc[key].push(u);
    return acc;
  }, {});

  return (
    <Container className="mt-4">
      <Row className="mb-4">
        <Col>
          <h3>User List</h3>
        </Col>
        <Col xs="auto" className="d-flex align-items-center">
          <Button variant="secondary" onClick={() => { logout(); navigate('/login'); }}>Logout</Button>
        </Col>
      </Row>
      <Row className="mb-3">
        <Col md={4}>
          <Form.Group>
            <Form.Label>Sort By</Form.Label>
            <Form.Select value={sortBy} onChange={e => setSortBy(e.target.value)}>
              {sortOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </Form.Select>
          </Form.Group>
        </Col>
        <Col md={4}>
          <Form.Group>
            <Form.Label>Filter by Gender</Form.Label>
            <Form.Select value={filterGender} onChange={e => setFilterGender(e.target.value)}>
              <option value="">All</option>
              {genders.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
            </Form.Select>
          </Form.Group>
        </Col>
        <Col md={4}>
          <Form.Group>
            <Form.Label>Filter by Country</Form.Label>
            <Form.Select value={filterCountry} onChange={e => setFilterCountry(e.target.value)}>
              <option value="">All</option>
              {countries.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>
      <Row className="mb-3">
        <Col md={6} className="d-flex align-items-center">
          <Form.Label className="me-2 mb-0">Show</Form.Label>
          <Form.Select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setCurrentPage(1); localStorage.setItem('users_page_size', String(e.target.value)); }} style={{ width: '110px' }}>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </Form.Select>
          <span className="ms-2">per page</span>
        </Col>
        <Col className="d-flex justify-content-end">
          <Button variant="primary" size="sm" onClick={() => setViewMode(v => v === 'cards' ? 'table' : 'cards')}>
            {viewMode === 'cards' ? 'Table View' : 'Card View'}
          </Button>
        </Col>
      </Row>
      <Row className="mb-3">
        <Col className="d-flex justify-content-center">
          <div className="d-flex align-items-center">
            <Button variant="outline-secondary" size="sm" className="me-2" disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>Prev</Button>
            <Pagination className="mb-0">
              {Array.from({ length: totalPages }).map((_, i) => (
                <Pagination.Item key={i+1} active={i + 1 === currentPage} onClick={() => setCurrentPage(i + 1)}>{i + 1}</Pagination.Item>
              ))}
            </Pagination>
            <Button variant="outline-secondary" size="sm" className="ms-2" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>Next</Button>
          </div>
        </Col>
      </Row>
      {viewMode === 'table' ? (
        <div>
          <div className="mb-2" style={{ textAlign: 'right', color: '#9aa9bf' }}>
            Showing {(totalItems === 0) ? 0 : (currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, totalItems)} of {totalItems}
          </div>
          <Table responsive bordered hover>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Gender</th>
                <th>Country</th>
                <th>State</th>
                <th>City</th>
                <th>Zip</th>
                <th>Interests</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Avatar src={u.profile_picture || u.profile} name={`${u.first_name} ${u.last_name}`} size={40} />
                      <div>{u.first_name} {u.last_name}</div>
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td>{u.gender}</td>
                  <td>{countries.find(c => String(c.value) === String(u.country_id))?.label || u.country_id}</td>
                  <td>{states.find(s => String(s.value) === String(u.state_id))?.label || u.state_id}</td>
                  <td>{cities.find(c => String(c.value) === String(u.city_id))?.label || u.city_id}</td>
                  <td>{u.zip}</td>
                  <td>{u.interests || 'None'}</td>
                  <td>
                    <div className="action-icons" style={{ display: 'flex', gap: '0.5rem' }}>
                      <Button variant="outline-primary" size="sm" onClick={() => navigate(`/edit-user/${u.id}`)} title="Edit user">
                        <EditIcon />
                      </Button>
                      <Button variant="outline-danger" size="sm" onClick={() => handleDelete(u.id)} title="Delete user">
                        <DeleteIcon />
                      </Button>
                      <Button variant="outline-secondary" size="sm" onClick={() => handleReset(u.id)} title="Reset password">
                        <ResetIcon />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      ) : (
        Object.keys(groupedUsers).map(gender => (
          <div key={gender}>
            <h4 className="mt-4">{gender}</h4>
            <Row>
              {groupedUsers[gender].map(u => (
                <Col md={6} lg={4} key={u.id} className="mb-4">
                  <Card
                    className="h-100 dark-card"
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 20px 60px rgba(2,6,23,0.85)';
                      e.currentTarget.style.transform = 'translateY(-6px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '0 8px 30px rgba(2,6,23,0.7)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <Card.Body>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                        <Avatar src={u.profile_picture || u.profile} name={`${u.first_name} ${u.last_name}`} size={56} />
                        <Card.Title className="mb-0">
                          {u.first_name} {u.last_name}
                        </Card.Title>
                      </div>
                      <Card.Text>
                        <strong style={{ color: '#1f2937' }}>Email:</strong> <span style={{ color: '#667eea' }}>{u.email}</span><br />
                        <strong style={{ color: '#9aa9bf' }}>Gender:</strong> {u.gender}<br />
                        <strong style={{ color: '#9aa9bf' }}>Country:</strong> {countries.find(c => String(c.value) === String(u.country_id))?.label || u.country_id}<br />
                        <strong style={{ color: '#9aa9bf' }}>State:</strong> {states.find(s => String(s.value) === String(u.state_id))?.label || u.state_id}<br />
                        <strong style={{ color: '#9aa9bf' }}>City:</strong> {cities.find(c => String(c.value) === String(u.city_id))?.label || u.city_id}<br />
                        <strong style={{ color: '#9aa9bf' }}>Zip:</strong> {u.zip}<br />
                        <strong style={{ color: '#9aa9bf' }}>Interests:</strong> {u.interests || 'None'}
                      </Card.Text>
                      <div className="action-icons" style={{ 
                        display: 'flex', 
                        gap: '0.5rem',
                        flexWrap: 'wrap'
                      }}>
                        <Button variant="outline-primary" size="sm" onClick={() => navigate(`/edit-user/${u.id}`)} title="Edit user">
                          <EditIcon />
                        </Button>
                        <Button variant="outline-danger" size="sm" onClick={() => handleDelete(u.id)} title="Delete user">
                          <DeleteIcon />
                        </Button>
                        <Button variant="outline-secondary" size="sm" onClick={() => handleReset(u.id)} title="Reset password">
                          <ResetIcon />
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        ))
      )}
    </Container>
  );
};

export default UserList;
