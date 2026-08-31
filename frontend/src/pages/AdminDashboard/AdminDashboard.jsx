import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import './AdminDashboard.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const statusOptions = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered'];

function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ totalOrders: 0, pending: 0, delivered: 0, totalRevenue: 0 });
  const [menu, setMenu] = useState([]);
  const [form, setForm] = useState({ category: '', name: '', price: '', description: '' });
  const [statusMessage, setStatusMessage] = useState('');

  const loadData = async () => {
    try {
      const [ordersRes, statsRes, menuRes] = await Promise.all([
        fetch(`${API_BASE}/orders`),
        fetch(`${API_BASE}/orders/stats`),
        fetch(`${API_BASE}/menu`),
      ]);

      const ordersData = await ordersRes.json();
      const statsData = await statsRes.json();
      const menuData = await menuRes.json();

      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setStats(statsData || { totalOrders: 0, pending: 0, delivered: 0, totalRevenue: 0 });
      setMenu(Array.isArray(menuData) ? menuData : []);
    } catch (error) {
      console.error(error);
      setStatusMessage('Unable to load admin data.');
    }
  };

  const refreshPendingOrders = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/orders`);
      if (!response.ok) {
        throw new Error('Unable to fetch pending orders');
      }

      const allOrders = await response.json();
      const pendingOrders = Array.isArray(allOrders)
        ? allOrders.filter((order) => (order.status || '').toLowerCase() === 'pending')
        : [];

      setOrders(pendingOrders);
    } catch (error) {
      console.error('Pending orders refresh failed:', error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    refreshPendingOrders();
    const intervalId = window.setInterval(refreshPendingOrders, 5000);
    return () => window.clearInterval(intervalId);
  }, []);

  const handleStatusChange = async (orderId, status) => {
    try {
      const response = await fetch(`${API_BASE}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) throw new Error('Unable to update status');
      await loadData();
      setStatusMessage('Order status updated.');
    } catch (error) {
      setStatusMessage(error.message || 'Unable to update status.');
    }
  };

  const handleAddItem = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch(`${API_BASE}/menu/${encodeURIComponent(form.category)}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          price: Number(form.price),
          description: form.description,
        }),
      });

      if (!response.ok) throw new Error('Unable to add menu item');
      setForm({ category: '', name: '', price: '', description: '' });
      await loadData();
      setStatusMessage('Menu item added.');
    } catch (error) {
      setStatusMessage(error.message || 'Unable to add menu item.');
    }
  };

  const totalItems = useMemo(() => menu.reduce((sum, section) => sum + (section.items?.length || 0), 0), [menu]);

  return (
    <div className="admin-dashboard-page">
      <div className="admin-dashboard-hero">
        <div className="container">
          <span className="admin-eyebrow">Operations Center</span>
          <h1>Admin Dashboard</h1>
          <p>Monitor orders, manage menu visibility, and keep the kitchen moving.</p>
          <Link to="/menu" className="admin-ghost-btn">View Customer Menu</Link>
        </div>
      </div>

      <div className="container admin-dashboard-body">
        {statusMessage && <div className="admin-status-pill">{statusMessage}</div>}

        <div className="row g-4 mb-4">
          <div className="col-md-3">
            <div className="admin-stat-card">
              <span>Total Orders</span>
              <strong>{stats.totalOrders}</strong>
            </div>
          </div>
          <div className="col-md-3">
            <div className="admin-stat-card">
              <span>Pending</span>
              <strong>{stats.pending}</strong>
            </div>
          </div>
          <div className="col-md-3">
            <div className="admin-stat-card">
              <span>Delivered</span>
              <strong>{stats.delivered}</strong>
            </div>
          </div>
          <div className="col-md-3">
            <div className="admin-stat-card">
              <span>Revenue</span>
              <strong>Rs. {Number(stats.totalRevenue || 0).toFixed(2)}</strong>
            </div>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-8">
            <div className="admin-card">
              <div className="admin-card-header">
                <h2>Recent Orders</h2>
                <span>{orders.length} active orders</span>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order._id || order.id}>
                        <td>
                          <div className="admin-customer-cell">
                            <strong>{order.customerName || order.userEmail || 'Guest'}</strong>
                            <span>{order.deliveryAddress || order.address}</span>
                          </div>
                        </td>
                        <td>
                          <div className="admin-items-cell">
                            {(order.items || []).slice(0, 2).map((item, index) => (
                              <span key={`${item.name}-${index}`}>{item.name}</span>
                            ))}
                          </div>
                        </td>
                        <td>Rs. {Number(order.totalAmount || 0).toFixed(2)}</td>
                        <td>
                          <select
                            value={order.status || 'Pending'}
                            onChange={(event) => handleStatusChange(order._id, event.target.value)}
                            className="admin-status-select"
                          >
                            {statusOptions.map((status) => (
                              <option key={status} value={status}>{status}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="admin-card">
              <div className="admin-card-header">
                <h2>Add Menu Item</h2>
                <span>{totalItems} dishes live</span>
              </div>
              <form className="admin-form" onSubmit={handleAddItem}>
                <input
                  className="admin-input"
                  placeholder="Category"
                  value={form.category}
                  onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
                  required
                />
                <input
                  className="admin-input"
                  placeholder="Name"
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  required
                />
                <input
                  className="admin-input"
                  type="number"
                  placeholder="Price"
                  value={form.price}
                  onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
                  required
                />
                <textarea
                  className="admin-input"
                  rows="3"
                  placeholder="Description"
                  value={form.description}
                  onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
                  required
                />
                <button type="submit" className="admin-submit-btn">Add to Menu</button>
              </form>
            </div>

            <div className="admin-card mt-4">
              <div className="admin-card-header">
                <h2>Live Menu</h2>
                <span>Theme-matched overview</span>
              </div>
              <div className="admin-menu-list">
                {menu.map((section) => (
                  <div key={section._id || section.category} className="admin-menu-section">
                    <strong>{section.category}</strong>
                    <ul>
                      {(section.items || []).map((item) => (
                        <li key={`${section.category}-${item.name}`}>{item.name} — Rs. {Number(item.price || 0).toFixed(2)}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;