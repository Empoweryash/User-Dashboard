import fs from 'fs';
import path from 'path';
import pool from '../config/db.js';

export const getAuditLogs = async (req, res) => {
  try {
    const auditFile = path.join(process.cwd(), 'server', 'logs', 'audit.log');
    if (!fs.existsSync(auditFile)) return res.json({ logs: [] });
    const content = fs.readFileSync(auditFile, 'utf8');
    const lines = content.split(/\r?\n/).filter(Boolean).reverse(); // newest first
    res.json({ logs: lines });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getAdminDashboard = async (req, res) => {
  try {
    const totalRes = await pool.query('SELECT COUNT(*)::int as count FROM users');
    const adminRes = await pool.query("SELECT COUNT(*)::int as count FROM users WHERE role = 'Admin'");
    res.json({ totalUsers: totalRes.rows[0].count, adminCount: adminRes.rows[0].count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
