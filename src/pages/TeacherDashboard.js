import React, { useState, useEffect } from 'react';
import './TeacherDashboard.css';
import { teacherAPI, coursesAPI } from '../services/api';
import FileUpload from '../components/FileUpload';

const TeacherDashboard = ({ user, onLogout }) => {
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadType, setUploadType] = useState('image');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    category: 'geeta',
    difficulty: 'beginner',
    language: 'hindi',
    price: 0
  });

  useEffect(() => {
    fetchTeacherData();
  }, []);

  const fetchTeacherData = async () => {
    try {
      setLoading(true);
      const response = await teacherAPI.getMyCourses(user.token);
      setCourses(response.courses || []);
      
      const teacherStats = {
        totalCourses: response.courses?.length || 0,
        totalStudents: response.courses?.reduce((total, course) => total + course.totalStudents, 0) || 0,
        totalEarnings: response.courses?.reduce((total, course) => total + (course.price * course.totalStudents), 0) || 0,
        averageRating: response.courses?.length > 0 
          ? response.courses.reduce((total, course) => total + course.averageRating, 0) / response.courses.length 
          : 0
      };
      setStats(teacherStats);
    } catch (error) {
      console.error('Error fetching teacher data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      const response = await coursesAPI.createCourse(newCourse, user.token);
      alert('Course created successfully!');
      setShowCreateCourse(false);
      setNewCourse({
        title: '',
        description: '',
        category: 'geeta',
        difficulty: 'beginner',
        language: 'hindi',
        price: 0
      });
      fetchTeacherData();
    } catch (error) {
      console.error('Error creating course:', error);
      alert('Error creating course: ' + error.message);
    }
  };

  const handlePublishCourse = async (courseId, isPublished) => {
    try {
      await teacherAPI.publishCourse(courseId, { isPublished }, user.token);
      alert(`Course ${isPublished ? 'published' : 'unpublished'} successfully!`);
      fetchTeacherData();
    } catch (error) {
      console.error('Error updating course status:', error);
      alert('Error updating course status: ' + error.message);
    }
  };

  const handleUpload = (type, course = null) => {
    setUploadType(type);
    setSelectedCourse(course);
    setShowUploadModal(true);
  };

  const handleUploadComplete = (result) => {
    alert(result.message);
    setShowUploadModal(false);
    setSelectedCourse(null);
    
    // Refresh course data if video or PDF was uploaded
    if (uploadType === 'video' || uploadType === 'pdf') {
      fetchTeacherData();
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

  // Tab Components
  const OverviewTab = ({ courses }) => (
    <div className="tab-panel">
      <h2>📊 Teaching Overview</h2>
      
      {courses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <h3>No courses created yet</h3>
          <p>Start by creating your first course using the "Create Course" button!</p>
        </div>
      ) : (
        <div className="overview-content">
          <div className="recent-courses">
            <h3>Recent Courses</h3>
            {courses.slice(0, 3).map(course => (
              <div key={course._id} className="course-card">
                <div className="course-info">
                  <h4>{course.title}</h4>
                  <p>{course.totalStudents} students • {course.isPublished ? 'Published' : 'Draft'}</p>
                  <div className="course-meta">
                    <span className="rating">⭐ {course.averageRating || 0}/5</span>
                    <span className="students">👥 {course.totalStudents}</span>
                  </div>
                </div>
                <div className="course-actions">
                  <button className="view-btn">View</button>
                  <button className="edit-btn">Edit</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const CoursesTab = ({ courses, onPublishCourse }) => (
    <div className="tab-panel">
      <div className="tab-header">
        <h2>My Courses ({courses.length})</h2>
        <div className="tab-actions">
          <button className="filter-btn">Filter</button>
          <button className="sort-btn">Sort</button>
        </div>
      </div>
      
      {courses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <h3>No courses created</h3>
          <p>Create your first course to start teaching!</p>
        </div>
      ) : (
        <div className="courses-table">
          <table>
            <thead>
              <tr>
                <th>Course Title</th>
                <th>Status</th>
                <th>Content</th>
                <th>Students</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(course => (
                <tr key={course._id}>
                  <td>
                    <div className="course-title-cell">
                      <div className="course-thumb">
                        {course.thumbnail ? '🖼️' : '📚'}
                      </div>
                      <div>
                        <h4>{course.title}</h4>
                        <p>{course.category} • {course.difficulty}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`status ${course.isPublished ? 'published' : 'draft'}`}>
                      {course.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td>
                    <div className="content-stats">
                      <span>🎬 {course.totalVideos || 0}</span>
                      <span>📄 {course.totalPDFs || 0}</span>
                    </div>
                  </td>
                  <td>{course.totalStudents}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="view-btn">View</button>
                      
                      {/* Upload Dropdown */}
                      <div className="upload-dropdown">
                        <button className="upload-toggle">📤 Upload</button>
                        <div className="upload-menu">
                          <button onClick={() => handleUpload('image', course)}>
                            🖼️ Thumbnail
                          </button>
                          <button onClick={() => handleUpload('video', course)}>
                            🎬 Video
                          </button>
                          <button onClick={() => handleUpload('pdf', course)}>
                            📄 PDF
                          </button>
                        </div>
                      </div>
                      
                      <button 
                        className={`publish-btn ${course.isPublished ? 'unpublish' : 'publish'}`}
                        onClick={() => onPublishCourse(course._id, !course.isPublished)}
                      >
                        {course.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const StudentsTab = ({ courses }) => {
    const allStudents = courses.flatMap(course => 
      course.students?.map(student => ({
        ...student,
        courseTitle: course.title
      })) || []
    );

    return (
      <div className="tab-panel">
        <h2>👥 Students ({allStudents.length})</h2>
        
        {allStudents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <h3>No students enrolled</h3>
            <p>Students will appear here once they enroll in your courses.</p>
          </div>
        ) : (
          <div className="students-grid">
            {allStudents.map((student, index) => (
              <div key={index} className="student-card">
                <div className="student-avatar">
                  {student.name?.charAt(0) || 'S'}
                </div>
                <div className="student-info">
                  <h4>{student.name || 'Student'}</h4>
                  <p>{student.email || 'No email'}</p>
                  <p className="course-name">{student.courseTitle}</p>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${student.progress || 0}%` }}
                    ></div>
                  </div>
                  <span>{student.progress || 0}% Complete</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const AnalyticsTab = ({ courses }) => (
    <div className="tab-panel">
      <h2>📈 Teaching Analytics</h2>
      
      {courses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📈</div>
          <h3>No analytics data</h3>
          <p>Analytics will appear once students enroll in your courses.</p>
        </div>
      ) : (
        <div className="analytics-content">
          <div className="analytics-cards">
            <div className="analytics-card">
              <h3>Student Engagement</h3>
              <div className="engagement-chart">
                {courses.map(course => (
                  <div key={course._id} className="engagement-item">
                    <span>{course.title}</span>
                    <div className="engagement-bar">
                      <div 
                        className="engagement-fill" 
                        style={{ width: `${Math.min((course.totalStudents / 10) * 100, 100)}%` }}
                      ></div>
                    </div>
                    <span>{course.totalStudents} students</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="teacher-dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <h1>👨‍🏫 Teacher Dashboard</h1>
            <p>Welcome, {user.name}! Manage your courses and students.</p>
          </div>
          <div className="header-right">
            <button 
              onClick={() => setShowCreateCourse(true)} 
              className="create-course-btn"
            >
              + Create Course
            </button>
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
              <h3>{stats.totalCourses}</h3>
              <p>Total Courses</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <h3>{stats.totalStudents}</h3>
              <p>Total Students</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div className="stat-info">
              <h3>₹{stats.totalEarnings}</h3>
              <p>Total Earnings</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">⭐</div>
            <div className="stat-info">
              <h3>{stats.averageRating.toFixed(1)}</h3>
              <p>Average Rating</p>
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
          className={activeTab === 'students' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('students')}
        >
          👥 Students
        </button>
        <button 
          className={activeTab === 'analytics' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('analytics')}
        >
          📈 Analytics
        </button>
      </nav>

      {/* Create Course Modal */}
      {showCreateCourse && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Create New Course</h2>
              <button 
                onClick={() => setShowCreateCourse(false)} 
                className="close-btn"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreateCourse}>
              <div className="form-group">
                <label>Course Title</label>
                <input
                  type="text"
                  value={newCourse.title}
                  onChange={(e) => setNewCourse({...newCourse, title: e.target.value})}
                  required
                  placeholder="Enter course title"
                />
              </div>
              
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({...newCourse, description: e.target.value})}
                  required
                  placeholder="Enter course description"
                  rows="4"
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={newCourse.category}
                    onChange={(e) => setNewCourse({...newCourse, category: e.target.value})}
                  >
                    <option value="geeta">Bhagavad Gita</option>
                    <option value="vedas">Vedas</option>
                    <option value="upanishads">Upanishads</option>
                    <option value="sanskrit">Sanskrit</option>
                    <option value="yoga">Yoga</option>
                    <option value="history">History</option>
                    <option value="culture">Culture</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Difficulty</label>
                  <select
                    value={newCourse.difficulty}
                    onChange={(e) => setNewCourse({...newCourse, difficulty: e.target.value})}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Language</label>
                  <select
                    value={newCourse.language}
                    onChange={(e) => setNewCourse({...newCourse, language: e.target.value})}
                  >
                    <option value="hindi">Hindi</option>
                    <option value="english">English</option>
                    <option value="sanskrit">Sanskrit</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    value={newCourse.price}
                    onChange={(e) => setNewCourse({...newCourse, price: parseInt(e.target.value) || 0})}
                    min="0"
                    placeholder="0 for free course"
                  />
                </div>
              </div>
              
              <div className="modal-actions">
                <button type="button" onClick={() => setShowCreateCourse(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  Create Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <FileUpload
          type={uploadType}
          onUpload={handleUploadComplete}
          onCancel={() => {
            setShowUploadModal(false);
            setSelectedCourse(null);
          }}
          courseId={selectedCourse?._id}
          token={user.token}
        />
      )}

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && <OverviewTab courses={courses} />}
        {activeTab === 'courses' && (
          <CoursesTab 
            courses={courses} 
            onPublishCourse={handlePublishCourse} 
          />
        )}
        {activeTab === 'students' && <StudentsTab courses={courses} />}
        {activeTab === 'analytics' && <AnalyticsTab courses={courses} />}
      </div>
    </div>
  );
};

export default TeacherDashboard;