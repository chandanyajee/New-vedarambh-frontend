import React, { useState, useEffect } from 'react';
import './StudentDashboard.css';
import { studentAPI, coursesAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const StudentDashboard = ({ user, onLogout, onViewCourse }) => {
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [availableCourses, setAvailableCourses] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
    fetchAvailableCourses();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [coursesResponse, statsResponse] = await Promise.all([
        studentAPI.getMyCourses(user.token),
        studentAPI.getDashboardStats(user.token)
      ]);
      
      setCourses(coursesResponse.courses || []);
      setStats(statsResponse.stats || {});
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setCourses([]);
      setStats({});
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableCourses = async () => {
    try {
      const response = await coursesAPI.getAllCourses();
      setAvailableCourses(response.courses || []);
    } catch (error) {
      console.error('Error fetching available courses:', error);
    }
  };


  const handleEnrollCourse = async (courseId) => {
  try {
    console.log('🎯 Enrolling in course:', courseId);
    
    // ✅ DIRECT API CALL WITH PROPER ERROR HANDLING
    const response = await fetch(`http://localhost:5000/api/student/enroll/${courseId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user.token}`
      }
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Enrollment failed');
    }

    alert(`✅ ${data.message}`);
    fetchDashboardData(); // Refresh courses list
    
  } catch (error) {
    console.error('❌ Enrollment error:', error);
    alert(`Enrollment failed: ${error.message}`);
    
    // Fallback: Manual enrollment try karenge
    try {
      const fallbackResponse = await fetch(`http://localhost:5000/api/courses/${courseId}/enroll`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        }
      });
      
      const fallbackData = await fallbackResponse.json();
      if (fallbackResponse.ok) {
        alert(`✅ Enrollment successful via fallback method!`);
        fetchDashboardData();
      }
    } catch (fallbackError) {
      console.error('Fallback also failed:', fallbackError);
    }
  }
};

const handleViewCertificates = () => {
    navigate('/certificates');
  };

  const handleViewCourse = (courseId) => {
    if (onViewCourse) {
      onViewCourse(courseId);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="student-dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <h1>🎓 VedArambh Student Dashboard</h1>
            <p>Welcome back, {user.name}! Continue your learning journey.</p>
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
            <div className="stat-icon">📚</div>
            <div className="stat-info">
              <h3>{stats.totalEnrolled || courses.length}</h3>
              <p>Enrolled Courses</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <h3>{stats.completedCourses || 0}</h3>
              <p>Completed</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <h3>{Math.round(stats.averageProgress || 0)}%</h3>
              <p>Average Progress</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">🎬</div>
            <div className="stat-info">
              <h3>{Math.round(stats.totalVideosWatched || 0)}</h3>
              <p>Videos Watched</p>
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
          📊 Overview
        </button>
        <button 
          className={activeTab === 'courses' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('courses')}
        >
          📚 My Courses ({courses.length})
        </button>
        <button 
          className={activeTab === 'discover' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('discover')}
        >
          🔍 Discover Courses
        </button>
        <button 
          className={activeTab === 'progress' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('progress')}
        >
          📈 Progress
        </button>

        <button 
      className={activeTab === 'certificates' ? 'nav-btn active' : 'nav-btn'}
      onClick={() => setActiveTab('certificates')}
    >
      🏆 Certificates
    </button>

      </nav>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <OverviewTab 
            courses={courses} 
            onViewCourse={handleViewCourse} 
          />
        )}
        {activeTab === 'courses' && (
          <CoursesTab 
            courses={courses} 
            onViewCourse={handleViewCourse} 
          />
        )}
        {activeTab === 'certificates' && (
        <CertificatesTab 
         onViewCertificates={handleViewCertificates}
        />
         )}
        {activeTab === 'discover' && (
          <DiscoverTab 
            courses={availableCourses} 
            onEnroll={handleEnrollCourse} 
          />
        )}
        {activeTab === 'progress' && <ProgressTab courses={courses} />}
      </div>
    </div>
  );
};

// Tab Components - Updated with onViewCourse prop
const OverviewTab = ({ courses, onViewCourse }) => (
  <div className="tab-panel">
    <h2>📊 Learning Overview</h2>
    
    {courses.length === 0 ? (
      <div className="empty-state">
        <div className="empty-icon">📚</div>
        <h3>No courses enrolled yet</h3>
        <p>Start your learning journey by enrolling in courses from the Discover tab!</p>
      </div>
    ) : (
      <div className="recent-courses">
        <h3>Recently Accessed Courses</h3>
        {courses.slice(0, 3).map(course => (
          <div key={course._id} className="course-card">
            <div className="course-info">
              <h4>{course.title}</h4>
              <p>By {course.teacher?.name || 'Unknown Teacher'}</p>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${course.progress || 0}%` }}
                ></div>
              </div>
              <span>{course.progress || 0}% Complete</span>
            </div>
            <button 
              className="continue-btn"
              onClick={() => onViewCourse(course._id)}
            >
              {course.progress > 0 ? 'Continue' : 'Start'}
            </button>
          </div>
        ))}
      </div>
    )}
  </div>
);

const CertificatesTab = ({ onViewCertificates }) => (
  <div className="tab-panel">
    <h2>🏆 My Certificates</h2>
    <div className="certificates-preview">
      <div className="preview-card">
        <div className="preview-icon">🎓</div>
        <h3>Your Achievements</h3>
        <p>View and download your course completion certificates</p>
        <button 
          onClick={onViewCertificates}
          className="view-certificates-btn"
        >
          View All Certificates
        </button>
      </div>
    </div>
  </div>
);

const CoursesTab = ({ courses, onViewCourse }) => (
  <div className="tab-panel">
    <h2>📚 All My Courses ({courses.length})</h2>
    
    {courses.length === 0 ? (
      <div className="empty-state">
        <div className="empty-icon">🎓</div>
        <h3>No courses enrolled</h3>
        <p>You haven't enrolled in any courses yet.</p>
      </div>
    ) : (
      <div className="courses-grid">
        {courses.map(course => (
          <div key={course._id} className="course-card-full">
            <div className="course-thumbnail">
              {course.thumbnail ? (
                <img src={course.thumbnail} alt={course.title} />
              ) : (
                <div className="thumbnail-placeholder">
                  {getCategoryIcon(course.category)}
                </div>
              )}
            </div>
            <div className="course-details">
              <h3>{course.title}</h3>
              <p className="course-description">{course.description}</p>
              <div className="course-meta">
                <span className="category">{course.category}</span>
                <span className="difficulty">{course.difficulty}</span>
                <span className="videos">{course.totalVideos || 0} videos</span>
              </div>
              <div className="progress-section">
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${course.progress || 0}%` }}
                  ></div>
                </div>
                <span>{course.progress || 0}% Complete</span>
              </div>
              <button 
                className="view-course-btn"
                onClick={() => onViewCourse(course._id)}
              >
                {course.progress > 0 ? 'Continue Learning' : 'Start Learning'}
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

const DiscoverTab = ({ courses, onEnroll }) => (
  <div className="tab-panel">
    <h2>🔍 Discover New Courses ({courses.length})</h2>
    
    {courses.length === 0 ? (
      <div className="empty-state">
        <div className="empty-icon">🔍</div>
        <h3>No courses available</h3>
        <p>Check back later for new courses!</p>
      </div>
    ) : (
      <div className="courses-grid">
        {courses.map(course => (
          <div key={course._id} className="course-card-full discover-card">
            <div className="course-thumbnail">
              <div className="thumbnail-placeholder">
                {getCategoryIcon(course.category)}
              </div>
            </div>
            <div className="course-details">
              <h3>{course.title}</h3>
              <p className="course-description">{course.description}</p>
              <div className="course-meta">
                <span className="category">{course.category}</span>
                <span className="difficulty">{course.difficulty}</span>
                <span className="teacher">By {course.teacher?.name}</span>
              </div>
              <div className="discover-actions">
                <button 
                  className="enroll-btn"
                  onClick={() => onEnroll(course._id)}
                >
                  Enroll Now
                </button>
                <button className="preview-btn">Preview</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

const ProgressTab = ({ courses }) => (
  <div className="tab-panel">
    <h2>📈 Learning Progress</h2>
    
    {courses.length === 0 ? (
      <div className="empty-state">
        <div className="empty-icon">📈</div>
        <h3>No progress data</h3>
        <p>Enroll in courses to track your progress!</p>
      </div>
    ) : (
      <div className="progress-chart">
        {courses.map(course => (
          <div key={course._id} className="progress-item">
            <div className="course-name">{course.title}</div>
            <div className="progress-bar-horizontal">
              <div 
                className="progress-fill" 
                style={{ width: `${course.progress || 0}%` }}
              ></div>
            </div>
            <div className="progress-percent">{course.progress || 0}%</div>
          </div>
        ))}
      </div>
    )}
  </div>
);

// Helper function for category icons
const getCategoryIcon = (category) => {
  const icons = {
    vedas: '📜',
    upanishads: '🕉️',
    geeta: '📖',
    sanskrit: '🔤',
    history: '🏛️',
    yoga: '🧘',
    culture: '🎎',
    other: '📚'
  };
  return icons[category] || '📚';
};

export default StudentDashboard;