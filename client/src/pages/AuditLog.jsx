import React, { useEffect, useState, useContext } from 'react';
import { Container, Card, ListGroup, Spinner, Button } from 'react-bootstrap';
import { getAuditLogs } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AuditLog = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    if (user.role !== 'Admin') {
      navigate('/dashboard');
      return;
    }
    fetchLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await getAuditLogs();
      setLogs(res.data.logs || []);
    } catch (err) {
      console.error('Failed to fetch audit logs', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Audit Log</h3>
        <div>
          {user && user.role === 'Admin' && (
            <>
              <Button className="btn-ivory me-2" size="sm" onClick={() => navigate('/admin/dashboard')}>Admin Dashboard</Button>
              <Button className="btn-ivory me-2" size="sm" onClick={() => navigate('/users')}>User List</Button>
            </>
          )}
          <Button variant="secondary" size="sm" onClick={() => { logout(); navigate('/login'); }}>Logout</Button>
        </div>
      </div>

      {loading ? <Spinner animation="border" /> : (
        <Card className="mt-3" style={{ background: 'rgba(255,255,255,0.03)', color: '#e6eef8' }}>
          <ListGroup variant="flush">
            {logs.length === 0 && <ListGroup.Item style={{ background: 'transparent', color: '#b8c7d6' }}>No audit entries</ListGroup.Item>}
            {logs.map((l, i) => (
              <ListGroup.Item key={i} style={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap', background: 'transparent', color: '#d6e9fb', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>{l}</ListGroup.Item>
            ))}
          </ListGroup>
        </Card>
      )}
    </Container>
  );
};

export default AuditLog;
