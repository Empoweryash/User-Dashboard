import React, { useEffect, useState, useContext } from 'react';
import { Container, Card, Row, Col, Spinner, Button } from 'react-bootstrap';
import { getAdminDashboard } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    if (user.role !== 'Admin') {
      navigate('/dashboard');
      return;
    }
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getAdminDashboard();
      setData(res.data);
    } catch (err) {
      console.error('Failed to fetch admin dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Admin Dashboard</h3>
        <div>
          <Link to="/admin/audit" className="btn btn-ivory me-2">View Audit Log</Link>
          <Link to="/users" className="btn btn-ivory me-2">Manage Users</Link>
          <Button variant="secondary" size="sm" onClick={() => { logout(); navigate('/login'); }}>Logout</Button>
        </div>
      </div>
      {loading ? <Spinner animation="border" /> : (
        <Row>
          <Col md={4}>
            <Card className="p-3" style={{ background: 'rgba(255,255,255,0.03)', color: '#e6eef8' }}>
              <h5 style={{ color: '#dbe8f8' }}>Total Users</h5>
              <div style={{ fontSize: '1.5rem' }}>{data?.totalUsers ?? '-'}</div>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="p-3" style={{ background: 'rgba(255,255,255,0.03)', color: '#e6eef8' }}>
              <h5 style={{ color: '#dbe8f8' }}>Admin Users</h5>
              <div style={{ fontSize: '1.5rem' }}>{data?.adminCount ?? '-'}</div>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default AdminDashboard;
