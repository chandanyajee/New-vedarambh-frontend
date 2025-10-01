import React from 'react';
import './Dashboard.css';

const Dashboard = ({ user, onLogout }) => {
  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>🚀 VedArambh Dashboard</h1>
          <div className="user-info">
            <span>Welcome, {user.name} ({user.role})</span>
            <button onClick={onLogout} className="logout-btn">Logout</button>
          </div>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="welcome-section">
          <h2>🎓 Welcome to Your Digital Gurukul</h2>
          <p>Start your journey of learning Sanatan Dharma</p>
        </div>

        <div className="dashboard-cards">
          <div className="card">
            <h3>📚 My Courses</h3>
            <p>Access your enrolled courses</p>
            <button className="card-btn">View Courses</button>
          </div>

          <div className="card">
            <h3>📊 Progress</h3>
            <p>Track your learning journey</p>
            <button className="card-btn">View Progress</button>
          </div>

          <div className="card">
            <h3>👨‍🏫 Profile</h3>
            <p>Manage your account</p>
            <button className="card-btn">Edit Profile</button>
          </div>
        </div>

        {user.role === 'teacher' && (
          <div className="teacher-section">
            <h3>👨‍🏫 Teacher Panel</h3>
            <p>Create and manage courses</p>
          </div>
        )}

        {user.role === 'admin' && (
          <div className="admin-section">
            <h3>⚙️ Admin Panel</h3>
            <p>Manage platform settings</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;