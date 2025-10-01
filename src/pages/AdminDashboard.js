import React, { useState, useEffect } from 'react';
import './AdminDashboard.css';
import { adminAPI } from '../services/api';

const AdminDashboard = ({ user, onLogout }) => {
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [usersResponse, coursesResponse, analyticsResponse] = await Promise.all([
        adminAPI.getUsers(user.token),
        adminAPI.getCourses(user.token),
        adminAPI.getAnalytics(user.token)
      ]);
      
      setUsers(usersResponse.users || []);
      setCourses(coursesResponse.courses || []);
      setStats(analyticsResponse.analytics || {});
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveCourse = async (courseId, approve) => {
  try {
    console.log('🔄 Approving course:', courseId, 'Status:', approve);
    
    // Temporary direct API call
    const response = await fetch(`http://localhost:5000/api/admin/courses/${courseId}/approve`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user.token}`
      },
      body: JSON.stringify({ isPublished: approve })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Approval failed');
    }

    alert(`Course ${approve ? 'approved' : 'rejected'} successfully!`);
    fetchAdminData(); // Refresh data
    
  } catch (error) {
    console.error('❌ Error updating course status:', error);
    
    // Fallback: Direct MongoDB update try karenge
    try {
      alert(`Trying alternative method...`);
      
      // Alternative approach - courses API use karenge
      const updateResponse = await fetch(`http://localhost:5000/api/courses/${courseId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ isPublished: approve })
      });

      const updateData = await updateResponse.json();
      
      if (updateResponse.ok) {
        alert(`Course status updated via alternative method!`);
        fetchAdminData();
      } else {
        throw new Error(updateData.message || 'Alternative method failed');
      }
      
    } catch (fallbackError) {
      alert(`Error: ${fallbackError.message}`);
    }
  }
};


  const handleUserAction = async (userId, action) => {
    try {
      // User actions implement karenge baad mein
      alert(`${action} action for user ${userId}`);
    } catch (error) {
      console.error('Error performing user action:', error);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <h1>⚙️ Admin Dashboard</h1>
            <p>Welcome, {user.name}! Manage the VedArambh platform.</p>
          </div>
          <div className="header-right">
            <button onClick={onLogout} className="logout-btn">Logout</button>
          </div>
        </div>
      </header>

      {/* Stats Overview */}
      <section className="stats-section">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <h3>{stats.totalUsers || 0}</h3>
              <p>Total Users</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-info">
              <h3>{stats.totalCourses || 0}</h3>
              <p>Total Courses</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">🎓</div>
            <div className="stat-info">
              <h3>{stats.totalEnrollments || 0}</h3>
              <p>Total Enrollments</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <h3>{stats.activeCourses || 0}</h3>
              <p>Active Courses</p>
            </div>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <nav className="dashboard-nav">
        <button 
          className={activeTab === 'overview' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('overview')}
        >
          📊 Platform Overview
        </button>
        <button 
          className={activeTab === 'users' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('users')}
        >
          👥 User Management ({users.length})
        </button>
        <button 
          className={activeTab === 'courses' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('courses')}
        >
          📚 Course Approval ({courses.filter(c => !c.isPublished).length})
        </button>
        <button 
          className={activeTab === 'analytics' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('analytics')}
        >
          📈 Advanced Analytics
        </button>
      </nav>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <OverviewTab 
            stats={stats} 
            users={users} 
            courses={courses} 
          />
        )}
        {activeTab === 'users' && (
          <UsersTab 
            users={users} 
            onUserAction={handleUserAction}
            onSelectUser={setSelectedUser}
          />
        )}
        {activeTab === 'courses' && (
          <CoursesTab 
            courses={courses} 
            onApproveCourse={handleApproveCourse}
            onSelectCourse={setSelectedCourse}
          />
        )}
        {activeTab === 'analytics' && (
          <AnalyticsTab 
            stats={stats} 
            users={users} 
            courses={courses} 
          />
        )}
      </div>

      {/* User Detail Modal */}
      {selectedUser && (
        <UserDetailModal 
          user={selectedUser} 
          onClose={() => setSelectedUser(null)}
          onUserAction={handleUserAction}
        />
      )}

      {/* Course Detail Modal */}
      {selectedCourse && (
        <CourseDetailModal 
          course={selectedCourse} 
          onClose={() => setSelectedCourse(null)}
          onApproveCourse={handleApproveCourse}
        />
      )}
    </div>
  );
};

// Tab Components
const OverviewTab = ({ stats, users, courses }) => (
  <div className="tab-panel">
    <h2>📊 Platform Overview</h2>
    
    <div className="overview-grid">
      <div className="overview-card">
        <h3>📈 Quick Stats</h3>
        <div className="stats-list">
          <div className="stat-item">
            <span>New Users (Today):</span>
            <strong>{
              users.filter(u => 
                new Date(u.createdAt).toDateString() === new Date().toDateString()
              ).length
            }</strong>
          </div>
          <div className="stat-item">
            <span>Pending Approvals:</span>
            <strong>{courses.filter(c => !c.isPublished).length}</strong>
          </div>
          <div className="stat-item">
            <span>Active Teachers:</span>
            <strong>{users.filter(u => u.role === 'teacher').length}</strong>
          </div>
          <div className="stat-item">
            <span>Platform Health:</span>
            <strong className="health-good">Excellent</strong>
          </div>
        </div>
      </div>

      <div className="overview-card">
        <h3>👥 Recent Activity</h3>
        <div className="activity-list">
          {users.slice(0, 5).map(user => (
            <div key={user._id} className="activity-item">
              <div className="user-avatar">{user.name?.charAt(0)}</div>
              <div className="activity-info">
                <strong>{user.name}</strong>
                <span>({user.role})</span>
                <small>Joined: {new Date(user.createdAt).toLocaleDateString()}</small>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="overview-card">
        <h3>📚 Recent Courses</h3>
        <div className="courses-list">
          {courses.slice(0, 5).map(course => (
            <div key={course._id} className="course-item">
              <div className="course-icon">📖</div>
              <div className="course-info">
                <strong>{course.title}</strong>
                <span>By {course.teacher?.name}</span>
                <small className={`status ${course.isPublished ? 'published' : 'pending'}`}>
                  {course.isPublished ? 'Published' : 'Pending'}
                </small>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const UsersTab = ({ users, onUserAction, onSelectUser }) => (
  <div className="tab-panel">
    <div className="tab-header">
      <h2>👥 User Management ({users.length})</h2>
      <div className="tab-actions">
        <input 
          type="text" 
          placeholder="Search users..." 
          className="search-input"
        />
        <button className="filter-btn">Filter</button>
      </div>
    </div>

    <div className="users-table">
      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>Role</th>
            <th>Email</th>
            <th>Joined</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user._id}>
              <td>
                <div 
                  className="user-cell"
                  onClick={() => onSelectUser(user)}
                  style={{cursor: 'pointer'}}
                >
                  <div className="user-avatar-small">{user.name?.charAt(0)}</div>
                  <div>
                    <strong>{user.name}</strong>
                    <small>ID: {user._id.substring(0, 8)}...</small>
                  </div>
                </div>
              </td>
              <td>
                <span className={`role-badge ${user.role}`}>
                  {user.role}
                </span>
              </td>
              <td>{user.email}</td>
              <td>{new Date(user.createdAt).toLocaleDateString()}</td>
              <td>
                <span className="status-active">Active</span>
              </td>
              <td>
                <div className="action-buttons">
                  <button 
                    className="view-btn"
                    onClick={() => onSelectUser(user)}
                  >
                    View
                  </button>
                  <button 
                    className="message-btn"
                    onClick={() => onUserAction(user._id, 'message')}
                  >
                    Message
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const CoursesTab = ({ courses, onApproveCourse, onSelectCourse }) => {
  const pendingCourses = courses.filter(course => !course.isPublished);
  
  return (
    <div className="tab-panel">
      <div className="tab-header">
        <h2>📚 Course Approval ({pendingCourses.length} pending)</h2>
        <div className="tab-actions">
          <span className="pending-badge">{pendingCourses.length} awaiting review</span>
        </div>
      </div>

      {pendingCourses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">✅</div>
          <h3>No pending approvals</h3>
          <p>All courses have been reviewed and approved.</p>
        </div>
      ) : (
        <div className="courses-grid">
          {pendingCourses.map(course => (
            <div key={course._id} className="course-card pending">
              <div className="course-header">
                <div className="course-icon">📖</div>
                <div className="course-title">
                  <h4>{course.title}</h4>
                  <p>By {course.teacher?.name}</p>
                </div>
                <span className="pending-tag">PENDING</span>
              </div>
              
              <div className="course-details">
                <p>{course.description}</p>
                <div className="course-meta">
                  <span>Category: {course.category}</span>
                  <span>Difficulty: {course.difficulty}</span>
                  <span>Videos: {course.videos?.length || 0}</span>
                </div>
              </div>

              <div className="course-actions">
                <button 
                  className="view-details-btn"
                  onClick={() => onSelectCourse(course)}
                >
                  View Details
                </button>
                <button 
                  className="approve-btn"
                  onClick={() => onApproveCourse(course._id, true)}
                >
                  Approve
                </button>
                <button 
                  className="reject-btn"
                  onClick={() => onApproveCourse(course._id, false)}
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Approved Courses Section */}
      <div className="approved-section">
        <h3>✅ Approved Courses ({courses.filter(c => c.isPublished).length})</h3>
        <div className="approved-courses">
          {courses.filter(c => c.isPublished).slice(0, 5).map(course => (
            <div key={course._id} className="approved-course-item">
              <span>{course.title}</span>
              <small>by {course.teacher?.name}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const AnalyticsTab = ({ stats, users, courses }) => (
  <div className="tab-panel">
    <h2>📈 Advanced Analytics</h2>
    
    <div className="analytics-grid">
      <div className="analytics-card">
        <h3>User Growth</h3>
        <div className="chart-placeholder">
          <p>📊 User growth chart will be displayed here</p>
          <div className="mock-chart">
            <div className="chart-bar" style={{height: '80%'}}></div>
            <div className="chart-bar" style={{height: '60%'}}></div>
            <div className="chart-bar" style={{height: '90%'}}></div>
            <div className="chart-bar" style={{height: '75%'}}></div>
          </div>
        </div>
      </div>

      <div className="analytics-card">
        <h3>Course Statistics</h3>
        <div className="stats-breakdown">
          <div className="stat-breakdown">
            <span>Total Courses:</span>
            <strong>{courses.length}</strong>
          </div>
          <div className="stat-breakdown">
            <span>Published:</span>
            <strong>{courses.filter(c => c.isPublished).length}</strong>
          </div>
          <div className="stat-breakdown">
            <span>Pending:</span>
            <strong>{courses.filter(c => !c.isPublished).length}</strong>
          </div>
          <div className="stat-breakdown">
            <span>Average Rating:</span>
            <strong>4.5/5</strong>
          </div>
        </div>
      </div>

      <div className="analytics-card">
        <h3>Platform Metrics</h3>
        <div className="metrics-list">
          <div className="metric-item">
            <span>Daily Active Users:</span>
            <strong>1,234</strong>
          </div>
          <div className="metric-item">
            <span>Course Completion Rate:</span>
            <strong>68%</strong>
          </div>
          <div className="metric-item">
            <span>Average Session Duration:</span>
            <strong>24 min</strong>
          </div>
          <div className="metric-item">
            <span>Platform Uptime:</span>
            <strong className="uptime-excellent">99.9%</strong>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Modal Components
const UserDetailModal = ({ user, onClose, onUserAction }) => (
  <div className="modal-overlay">
    <div className="modal-content">
      <div className="modal-header">
        <h2>User Details</h2>
        <button onClick={onClose} className="close-btn">×</button>
      </div>
      <div className="modal-body">
        <div className="user-detail-header">
          <div className="user-avatar-large">{user.name?.charAt(0)}</div>
          <div>
            <h3>{user.name}</h3>
            <p>{user.email} • {user.role}</p>
          </div>
        </div>
        
        <div className="user-info-grid">
          <div className="info-item">
            <label>User ID:</label>
            <span>{user._id}</span>
          </div>
          <div className="info-item">
            <label>Joined:</label>
            <span>{new Date(user.createdAt).toLocaleDateString()}</span>
          </div>
          <div className="info-item">
            <label>Status:</label>
            <span className="status-active">Active</span>
          </div>
          <div className="info-item">
            <label>Last Login:</label>
            <span>Recently</span>
          </div>
        </div>

        <div className="modal-actions">
          <button onClick={() => onUserAction(user._id, 'message')}>
            Send Message
          </button>
          <button onClick={() => onUserAction(user._id, 'deactivate')}>
            Deactivate
          </button>
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  </div>
);

const CourseDetailModal = ({ course, onClose, onApproveCourse }) => (
  <div className="modal-overlay">
    <div className="modal-content">
      <div className="modal-header">
        <h2>Course Review</h2>
        <button onClick={onClose} className="close-btn">×</button>
      </div>
      <div className="modal-body">
        <h3>{course.title}</h3>
        <p><strong>Teacher:</strong> {course.teacher?.name}</p>
        <p><strong>Description:</strong> {course.description}</p>
        
        <div className="course-details-grid">
          <div className="detail-item">
            <label>Category:</label>
            <span>{course.category}</span>
          </div>
          <div className="detail-item">
            <label>Difficulty:</label>
            <span>{course.difficulty}</span>
          </div>
          <div className="detail-item">
            <label>Videos:</label>
            <span>{course.videos?.length || 0}</span>
          </div>
          <div className="detail-item">
            <label>Created:</label>
            <span>{new Date(course.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="modal-actions">
          <button 
            className="approve-btn"
            onClick={() => onApproveCourse(course._id, true)}
          >
            Approve Course
          </button>
          <button 
            className="reject-btn"
            onClick={() => onApproveCourse(course._id, false)}
          >
            Request Changes
          </button>
          <button onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  </div>
);

export default AdminDashboard;