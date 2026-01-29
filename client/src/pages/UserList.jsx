import  { useState, useEffect, useContext, useCallback } from 'react';
import { getUsers, deleteUser, resetPassword, getCountries, getStates, getAllCities, getGenders, changeUserRole } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Button, Card, Row, Col, Container, Form, Table, Pagination } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [genders, setGenders] = useState([]);
  
  // Server-side parameters
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(Number(localStorage.getItem('users_page_size')) || 10);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState(localStorage.getItem('sortBy') || 'id');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [filterGender, setFilterGender] = useState(localStorage.getItem('filterGender') || '');
  const [filterState, setFilterState] = useState(localStorage.getItem('filterState') || '');
  const [filterRole, setFilterRole] = useState(localStorage.getItem('filterRole') || '');
  
  // Pagination metadata from server
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const { user, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    // If a non-admin somehow visits /users, send them to their profile edit page
    if (!user) return;
    if (user.role !== 'Admin') {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        pageSize: pageSize,
        search: searchTerm || undefined,
        sortBy: sortBy,
        sortOrder: sortOrder,
        filterState: filterState || undefined,
        filterGender: filterGender || undefined,
        filterRole: filterRole || undefined
      };
      
      const res = await getUsers(params);
      setUsers(res.data.users || []);
      setTotalCount(res.data.pagination?.totalCount || 0);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } catch (err) {
      // If user is not authorized to list users, redirect to their own profile
      if (err.response && err.response.status === 403 && user) {
        navigate('/dashboard');
        return;
      }
      alert('Error fetching users, please login again');
      logout();
      navigate('/login');
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchTerm, sortBy, sortOrder, filterState, filterGender, filterRole, user, logout, navigate]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    fetchCountries();
    fetchStates();
    fetchCities();
    fetchGenders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    localStorage.setItem('sortBy', sortBy);
  }, [sortBy]);

  useEffect(() => {
    localStorage.setItem('filterGender', filterGender);
  }, [filterGender]);

  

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

  // Smart pagination: only show limited page numbers to avoid overflow
  const getPaginationItems = () => {
    const items = [];
    const maxVisible = 7; // Maximum number of page buttons to show
    
    if (totalPages <= maxVisible) {
      // Show all pages if total is less than max visible
      for (let i = 1; i <= totalPages; i++) {
        items.push(i);
      }
    } else {
      // Always show first page
      items.push(1);
      
      // Calculate range around current page
      let startPage = Math.max(2, currentPage - 1);
      let endPage = Math.min(totalPages - 1, currentPage + 1);
      
      // Adjust if we're near the start
      if (currentPage <= 3) {
        startPage = 2;
        endPage = Math.min(5, totalPages - 1);
      }
      
      // Adjust if we're near the end
      if (currentPage >= totalPages - 2) {
        startPage = Math.max(2, totalPages - 4);
        endPage = totalPages - 1;
      }
      
      // Add ellipsis before if needed
      if (startPage > 2) {
        items.push('...');
      }
      
      // Add middle pages
      for (let i = startPage; i <= endPage; i++) {
        items.push(i);
      }
      
      // Add ellipsis after if needed
      if (endPage < totalPages - 1) {
        items.push('...');
      }
      
      // Always show last page
      items.push(totalPages);
    }
    
    return items;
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

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await deleteUser(id, token);
      // Refresh the current page after deletion
      fetchUsers();
      alert('User deleted');
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting user');
    }
  };

  const handleRoleChange = async (id, role) => {
    if (!window.confirm(`Change role for user ${id} to ${role}?`)) return;
    try {
      const res = await changeUserRole(id, role);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, role: res.data.user?.role || role } : u));
      alert('Role updated');
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating role');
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

  // Handler functions for server-side operations
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to first page on search
  };

  const handleSortChange = (newSortBy) => {
    if (sortBy === newSortBy) {
      // Toggle sort order if same column
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(newSortBy);
      setSortOrder('ASC');
    }
    setCurrentPage(1); // Reset to first page on sort change
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1); // Reset to first page
    localStorage.setItem('users_page_size', String(newSize));
  };

  const handleFilterChange = (filterType, value) => {
    switch(filterType) {
      case 'gender':
        setFilterGender(value);
        localStorage.setItem('filterGender', value);
        break;
      case 'state':
        setFilterState(value);
        localStorage.setItem('filterState', value);
        break;
      case 'role':
        setFilterRole(value);
        localStorage.setItem('filterRole', value);
        break;
      default:
        break;
    }
    setCurrentPage(1); // Reset to first page on filter change
  };

  return (
    <Container className="mt-4">
      <Row className="mb-4">
        <Col>
          <h3>User List</h3>
        </Col>
        <Col xs="auto" className="d-flex align-items-center">
          {user && user.role === 'Admin' && (
            <>
              <Button className="btn-ivory me-2" size="sm" onClick={() => navigate('/admin/dashboard')}>Admin Dashboard</Button>
              <Button className="btn-ivory me-2" size="sm" onClick={() => navigate('/admin/audit')}>Audit Log</Button>
            </>
          )}
          <Button variant="secondary" onClick={() => { logout(); navigate('/login'); }}>Logout</Button>
        </Col>
      </Row>
      <Row className="mb-3">
        <Col md={3}>
          <Form.Group>
            <Form.Label>Search</Form.Label>
            <Form.Control 
              type="text" 
              placeholder="Search by name or email..." 
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </Form.Group>
        </Col>
        <Col md={3}>
          <Form.Group>
            <Form.Label>Sort By</Form.Label>
            <Form.Select value={sortBy} onChange={e => handleSortChange(e.target.value)}>
              <option value="id">ID</option>
              <option value="first_name">First Name</option>
              <option value="last_name">Last Name</option>
              <option value="email">Email</option>
              <option value="role">Role</option>
              <option value="created_at">Date Created</option>
            </Form.Select>
          </Form.Group>
        </Col>
        <Col md={2}>
          <Form.Group>
            <Form.Label>Gender</Form.Label>
            <Form.Select value={filterGender} onChange={e => handleFilterChange('gender', e.target.value)}>
              <option value="">All</option>
              {genders.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
            </Form.Select>
          </Form.Group>
        </Col>
        <Col md={2}>
          <Form.Group>
            <Form.Label>State</Form.Label>
            <Form.Select value={filterState} onChange={e => handleFilterChange('state', e.target.value)}>
              <option value="">All</option>
              {states.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </Form.Select>
          </Form.Group>
        </Col>
        <Col md={2}>
          <Form.Group>
            <Form.Label>Role</Form.Label>
            <Form.Select value={filterRole} onChange={e => handleFilterChange('role', e.target.value)}>
              <option value="">All</option>
              <option value="Admin">Admin</option>
              <option value="User">User</option>
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>
      <Row className="mb-3">
        <Col md={6} className="d-flex align-items-center">
          <Form.Label className="me-2 mb-0">Show</Form.Label>
          <Form.Select value={pageSize} onChange={e => handlePageSizeChange(Number(e.target.value))} style={{ width: '110px' }}>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </Form.Select>
          <span className="ms-2">per page</span>
          <span className="ms-4 text-muted">
            Showing {users.length > 0 ? ((currentPage - 1) * pageSize + 1) : 0} - {Math.min(currentPage * pageSize, totalCount)} of {totalCount}
          </span>
        </Col>
        <Col className="d-flex justify-content-end align-items-center">
          {loading && <span className="me-3 text-muted">Loading...</span>}
          <Button variant="primary" size="sm" onClick={() => setViewMode(v => v === 'cards' ? 'table' : 'cards')}>
            {viewMode === 'cards' ? 'Table View' : 'Card View'}
          </Button>
        </Col>
      </Row>
      {/* Pagination Summary */}
      <Row className="mb-2">
        <Col className="text-center">
          <small className="text-muted">
            Showing {Math.min((currentPage - 1) * pageSize + 1, totalCount)}-{Math.min(currentPage * pageSize, totalCount)} of {totalCount} users
            {searchTerm && ` (filtered by "${searchTerm}")`}
          </small>
        </Col>
      </Row>
      
      {/* Pagination Controls */}
      <Row className="mb-3">
        <Col>
          <div className="d-flex align-items-center flex-wrap justify-content-center" style={{ gap: '0.5rem', maxWidth: '100%', overflow: 'hidden' }}>
            <Button className="btn-ivory" size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>
              Prev
            </Button>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.25rem', maxWidth: '600px' }}>
              <Pagination className="mb-0 pagination-sm" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
                {getPaginationItems().map((page, idx) => (
                  page === '...' ? (
                    <Pagination.Ellipsis key={`ellipsis-${idx}`} disabled />
                  ) : (
                    <Pagination.Item 
                      key={page} 
                      active={page === currentPage} 
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </Pagination.Item>
                  )
                ))}
              </Pagination>
            </div>
            <Button className="btn-ivory" size="sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>
              Next
            </Button>
            {totalPages > 10 && (
              <div className="d-flex align-items-center ms-2" style={{ gap: '0.25rem' }}>
                <small className="text-muted" style={{ whiteSpace: 'nowrap' }}>Go to:</small>
                <Form.Control 
                  type="number" 
                  size="sm" 
                  min="1" 
                  max={totalPages}
                  placeholder="#"
                  style={{ width: '70px' }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      const page = parseInt(e.target.value);
                      if (page >= 1 && page <= totalPages) {
                        setCurrentPage(page);
                        e.target.value = '';
                      }
                    }
                  }}
                />
              </div>
            )}
          </div>
        </Col>
      </Row>
      {viewMode === 'table' ? (
        <div>
          <Table responsive bordered hover>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Gender</th>
                <th>State</th>
                <th>Role</th>
                <th>Interests</th>
                <th style={{ width: 220 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center">
                    {loading ? 'Loading...' : 'No users found'}
                  </td>
                </tr>
              ) : (
                users.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Avatar src={u.profile_picture || u.profile} name={`${u.first_name} ${u.last_name}`} size={40} />
                      <div>{u.first_name} {u.last_name}</div>
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td>{u.gender}</td>
                  <td>{states.find(s => String(s.value) === String(u.state_id))?.label || u.state_id}</td>
                  <td>{u.role || 'User'}</td>
                  <td>{u.interests || 'None'}</td>
                  <td>
                    <div className="action-icons" style={{ display: 'flex', gap: '0.5rem' }}>
                      {user && user.role === 'Admin' && (
                        <Form.Select size="sm" value={u.role || 'User'} onChange={(e) => handleRoleChange(u.id, e.target.value)} style={{ width: 90, minWidth: 70 }}>
                          <option value="User">User</option>
                          <option value="Admin">Admin</option>
                        </Form.Select>
                      )}
                      {(user && (user.role === 'Admin' || user.id === u.id)) && (
                        <Button variant="outline-primary" size="sm" onClick={() => navigate(`/edit-user/${u.id}`)} title="Edit user">
                          <EditIcon />
                        </Button>
                      )}
                      {user && user.role === 'Admin' && (
                        <>
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <Button variant="outline-danger" size="sm" onClick={() => handleDelete(u.id)} title="Delete user">
                              <DeleteIcon />
                            </Button>
                            <Button variant="outline-secondary" size="sm" onClick={() => handleReset(u.id)} title="Reset password">
                              <ResetIcon />
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </Table>
        </div>
      ) : (
        <div>
          {users.length === 0 ? (
            <div className="text-center text-muted mt-5">
              {loading ? 'Loading...' : 'No users found'}
            </div>
          ) : (
            <Row>
              {users.map(u => (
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
                        <Card.Title className="mb-0">{u.first_name} {u.last_name}</Card.Title>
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
                      <div className="action-icons" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        {(user && (user.role === 'Admin' || user.id === u.id)) && (
                          <Button variant="outline-primary" size="sm" onClick={() => navigate(`/edit-user/${u.id}`)} title="Edit user">
                            <EditIcon />
                          </Button>
                        )}
                        {user && user.role === 'Admin' && (
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <Button variant="outline-danger" size="sm" onClick={() => handleDelete(u.id)} title="Delete user">
                              <DeleteIcon />
                            </Button>
                            <Button variant="outline-secondary" size="sm" onClick={() => handleReset(u.id)} title="Reset password">
                              <ResetIcon />
                            </Button>
                          </div>
                        )}
                        {user && user.role === 'Admin' && (
                          <Form.Select size="sm" value={u.role || 'User'} onChange={(e) => handleRoleChange(u.id, e.target.value)} style={{ width: 90, minWidth: 70 }}>
                            <option value="User">User</option>
                            <option value="Admin">Admin</option>
                          </Form.Select>
                        )}
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </div>
      )}
    </Container>
  );
};

export default UserList;
