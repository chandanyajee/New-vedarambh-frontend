import React, { useState, useEffect } from 'react';
import './LiveClasses.css';
import { liveClassAPI } from '../services/api';

const LiveClasses = ({ user, onBack }) => {
  const [liveClasses, setLiveClasses] = useState([]);
  const [myClasses, setMyClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('available');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);

  useEffect(() => {
    fetchLiveClasses();
  }, [activeTab]);

  const fetchLiveClasses = async () => {
    try {
      setLoading(true);
      if (activeTab === 'available') {
        const response = await liveClassAPI.getAvailableClasses(user.token);
        setLiveClasses(response.liveClasses || []);
      } else if (activeTab === 'my-classes' && user.role === 'student') {
        const response = await liveClassAPI.getMyClasses(user.token);
        setMyClasses(response.liveClasses || []);
      } else if (activeTab === 'my-classes' && user.role === 'teacher') {
        const response = await liveClassAPI.getTeacherClasses(user.token);
        setMyClasses(response.liveClasses || []);
      }
    } catch (error) {
      console.error('Error fetching live classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (classId) => {
    try {
      await liveClassAPI.enrollInClass(classId, user.token);
      alert('Successfully enrolled in live class! 🎉');
      fetchLiveClasses();
    } catch (error) {
      alert('Error enrolling: ' + error.message);
    }
  };

  const handleStartClass = async (classId) => {
    try {
      await liveClassAPI.startClass(classId, user.token);
      alert('Class started! Students can now join. 🎉');
      fetchLiveClasses();
    } catch (error) {
      alert('Error starting class: ' + error.message);
    }
  };

  const handleJoinClass = (liveClass) => {
    if (liveClass.meetingUrl) {
      window.open(liveClass.meetingUrl, '_blank');
    } else {
      alert('Meeting link not available yet.');
    }
  };

  const getTimeRemaining = (scheduledDate) => {
    const now = new Date();
    const classTime = new Date(scheduledDate);
    const diff = classTime - now;
    
    if (diff <= 0) return 'Live Now!';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `in ${days}d ${hours}h`;
    if (hours > 0) return `in ${hours}h ${minutes}m`;
    return `in ${minutes}m`;
  };

  const getStatusBadge = (liveClass) => {
    const now = new Date();
    const classTime = new Date(liveClass.scheduledDate);
    const diff = classTime - now;

    if (liveClass.status === 'completed') return 'completed';
    if (liveClass.status === 'cancelled') return 'cancelled';
    if (liveClass.status === 'live') return 'live';
    if (diff <= 15 * 60 * 1000 && diff > 0) return 'starting-soon';
    return 'scheduled';
  };

  if (loading) {
    return (
      <div className="live-classes-loading">
        <div className="loading-spinner"></div>
        <p>Loading live classes...</p>
      </div>
    );
  }

  return (
    <div className="live-classes-page">
      {/* Header */}
      <header className="live-classes-header">
        <div className="header-content">
          <button onClick={onBack} className="back-btn">← Back</button>
          <h1>🎥 Live Classes</h1>
          <div className="header-actions">
            {user.role === 'teacher' && (
              <button 
                onClick={() => setShowCreateModal(true)}
                className="create-class-btn"
              >
                + Create Class
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="classes-nav">
        <button 
          className={activeTab === 'available' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('available')}
        >
          📅 Available Classes
        </button>
        <button 
          className={activeTab === 'my-classes' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('my-classes')}
        >
          {user.role === 'teacher' ? '👨‍🏫 My Classes' : '🎓 My Enrollments'}
        </button>
      </nav>

      {/* Content */}
      <div className="classes-content">
        {activeTab === 'available' && (
          <AvailableClassesTab 
            classes={liveClasses}
            user={user}
            onEnroll={handleEnroll}
            onJoin={handleJoinClass}
            onViewDetails={setSelectedClass}
            getTimeRemaining={getTimeRemaining}
            getStatusBadge={getStatusBadge}
          />
        )}

        {activeTab === 'my-classes' && (
          <MyClassesTab 
            classes={myClasses}
            user={user}
            onStartClass={handleStartClass}
            onJoin={handleJoinClass}
            onViewDetails={setSelectedClass}
            getTimeRemaining={getTimeRemaining}
            getStatusBadge={getStatusBadge}
          />
        )}
      </div>

      {/* Create Class Modal */}
      {showCreateModal && (
        <CreateClassModal 
          user={user}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchLiveClasses();
          }}
        />
      )}

      {/* Class Details Modal */}
      {selectedClass && (
        <ClassDetailsModal 
          liveClass={selectedClass}
          user={user}
          onClose={() => setSelectedClass(null)}
          onJoin={handleJoinClass}
          onEnroll={handleEnroll}
          getTimeRemaining={getTimeRemaining}
          getStatusBadge={getStatusBadge}
        />
      )}
    </div>
  );
};

// Available Classes Tab Component
const AvailableClassesTab = ({ classes, user, onEnroll, onJoin, onViewDetails, getTimeRemaining, getStatusBadge }) => (
  <div className="tab-panel">
    <h2>Available Live Classes ({classes.length})</h2>
    
    {classes.length === 0 ? (
      <div className="empty-state">
        <div className="empty-icon">🎥</div>
        <h3>No Live Classes Available</h3>
        <p>Check back later for upcoming live classes.</p>
      </div>
    ) : (
      <div className="classes-grid">
        {classes.map(liveClass => (
          <LiveClassCard 
            key={liveClass._id}
            liveClass={liveClass}
            user={user}
            onEnroll={onEnroll}
            onJoin={onJoin}
            onViewDetails={onViewDetails}
            getTimeRemaining={getTimeRemaining}
            getStatusBadge={getStatusBadge}
            showEnrollButton={true}
          />
        ))}
      </div>
    )}
  </div>
);

// My Classes Tab Component
const MyClassesTab = ({ classes, user, onStartClass, onJoin, onViewDetails, getTimeRemaining, getStatusBadge }) => (
  <div className="tab-panel">
    <h2>
      {user.role === 'teacher' ? 'My Scheduled Classes' : 'My Enrolled Classes'} 
      ({classes.length})
    </h2>
    
    {classes.length === 0 ? (
      <div className="empty-state">
        <div className="empty-icon">
          {user.role === 'teacher' ? '👨‍🏫' : '🎓'}
        </div>
        <h3>
          {user.role === 'teacher' ? 'No Classes Scheduled' : 'No Class Enrollments'}
        </h3>
        <p>
          {user.role === 'teacher' 
            ? 'Create your first live class to start teaching.'
            : 'Enroll in available live classes to join sessions.'
          }
        </p>
      </div>
    ) : (
      <div className="classes-grid">
        {classes.map(liveClass => (
          <LiveClassCard 
            key={liveClass._id}
            liveClass={liveClass}
            user={user}
            onStartClass={onStartClass}
            onJoin={onJoin}
            onViewDetails={onViewDetails}
            getTimeRemaining={getTimeRemaining}
            getStatusBadge={getStatusBadge}
            showEnrollButton={false}
          />
        ))}
      </div>
    )}
  </div>
);

// Live Class Card Component
const LiveClassCard = ({ 
  liveClass, 
  user, 
  onEnroll, 
  onStartClass, 
  onJoin, 
  onViewDetails, 
  getTimeRemaining, 
  getStatusBadge,
  showEnrollButton 
}) => {
  const status = getStatusBadge(liveClass);
  const isTeacher = user.role === 'teacher';
  const isEnrolled = liveClass.enrolledStudents?.some(
    e => e.student?._id === user._id || e.student === user._id
  );

  return (
    <div className={`live-class-card status-${status}`}>
      <div className="class-header">
        <div className="class-badge">
          {status === 'live' && '🔴 LIVE'}
          {status === 'starting-soon' && '⏰ Starting Soon'}
          {status === 'scheduled' && '📅 Scheduled'}
          {status === 'completed' && '✅ Completed'}
          {status === 'cancelled' && '❌ Cancelled'}
        </div>
        <div className="class-time">
          {getTimeRemaining(liveClass.scheduledDate)}
        </div>
      </div>

      <div className="class-content">
        <h3>{liveClass.title}</h3>
        <p className="class-topic">{liveClass.topic}</p>
        <p className="class-description">{liveClass.description}</p>
        
        <div className="class-meta">
          <div className="meta-item">
            <span className="label">👨‍🏫 Teacher:</span>
            <span>{liveClass.teacher?.name}</span>
          </div>
          <div className="meta-item">
            <span className="label">📚 Course:</span>
            <span>{liveClass.course?.title}</span>
          </div>
          <div className="meta-item">
            <span className="label">⏰ Duration:</span>
            <span>{liveClass.duration} minutes</span>
          </div>
          <div className="meta-item">
            <span className="label">👥 Enrolled:</span>
            <span>{liveClass.enrolledStudents?.length || 0} students</span>
          </div>
        </div>

        <div className="class-schedule">
          <strong>📅 {new Date(liveClass.scheduledDate).toLocaleString()}</strong>
        </div>
      </div>

      <div className="class-actions">
        <button 
          className="view-details-btn"
          onClick={() => onViewDetails(liveClass)}
        >
          View Details
        </button>

        {status === 'live' && (
          <button 
            className="join-btn"
            onClick={() => onJoin(liveClass)}
          >
            Join Now 🚀
          </button>
        )}

        {status === 'scheduled' && showEnrollButton && !isEnrolled && (
          <button 
            className="enroll-btn"
            onClick={() => onEnroll(liveClass._id)}
          >
            Enroll Free
          </button>
        )}

        {isTeacher && status === 'scheduled' && (
          <button 
            className="start-btn"
            onClick={() => onStartClass(liveClass._id)}
          >
            Start Class
          </button>
        )}

        {isTeacher && status === 'live' && (
          <button 
            className="manage-btn"
            onClick={() => onViewDetails(liveClass)}
          >
            Manage Class
          </button>
        )}
      </div>
    </div>
  );
};

// Create Class Modal Component
const CreateClassModal = ({ user, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    topic: '',
    scheduledDate: '',
    duration: 60,
    courseId: '',
    maxParticipants: 100,
    isFree: true,
    price: 0
  });
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTeacherCourses();
  }, []);

  const fetchTeacherCourses = async () => {
    try {
      // We'll need to create this API or use existing one
      const response = await fetch(`/api/teacher/my-courses`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      const data = await response.json();
      setCourses(data.courses || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await liveClassAPI.createClass(formData, user.token);
      onSuccess();
    } catch (error) {
      alert('Error creating class: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Create Live Class</h2>
          <button onClick={onClose} className="close-btn">×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Class Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Enter class title"
            />
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              placeholder="Describe what you'll teach in this class"
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Topic *</label>
              <input
                type="text"
                name="topic"
                value={formData.topic}
                onChange={handleChange}
                required
                placeholder="Class topic/subject"
              />
            </div>

            <div className="form-group">
              <label>Duration (minutes) *</label>
              <input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                required
                min="30"
                max="180"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Scheduled Date & Time *</label>
              <input
                type="datetime-local"
                name="scheduledDate"
                value={formData.scheduledDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Max Participants</label>
              <input
                type="number"
                name="maxParticipants"
                value={formData.maxParticipants}
                onChange={handleChange}
                min="1"
                max="500"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Course *</label>
            <select
              name="courseId"
              value={formData.courseId}
              onChange={handleChange}
              required
            >
              <option value="">Select a course</option>
              {courses.map(course => (
                <option key={course._id} value={course._id}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="isFree"
                  checked={formData.isFree}
                  onChange={handleChange}
                />
                Free Class
              </label>
            </div>

            {!formData.isFree && (
              <div className="form-group">
                <label>Price (₹)</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  min="0"
                />
              </div>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" disabled={loading} className="primary-btn">
              {loading ? 'Creating...' : 'Create Class'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Class Details Modal Component
const ClassDetailsModal = ({ liveClass, user, onClose, onJoin, onEnroll, getTimeRemaining, getStatusBadge }) => {
  const status = getStatusBadge(liveClass);
  const isTeacher = user.role === 'teacher';
  const isEnrolled = liveClass.enrolledStudents?.some(
    e => e.student?._id === user._id || e.student === user._id
  );

  return (
    <div className="modal-overlay">
      <div className="modal-content class-details-modal">
        <div className="modal-header">
          <h2>Class Details</h2>
          <button onClick={onClose} className="close-btn">×</button>
        </div>

        <div className="class-details-content">
          <div className={`class-hero status-${status}`}>
            <div className="hero-badge">
              {status === 'live' && '🔴 LIVE NOW'}
              {status === 'starting-soon' && '⏰ STARTING SOON'}
              {status === 'scheduled' && '📅 SCHEDULED'}
              {status === 'completed' && '✅ COMPLETED'}
              {status === 'cancelled' && '❌ CANCELLED'}
            </div>
            <h1>{liveClass.title}</h1>
            <p className="class-topic">{liveClass.topic}</p>
          </div>

          <div className="details-grid">
            <div className="detail-section">
              <h3>📖 Description</h3>
              <p>{liveClass.description}</p>
            </div>

            <div className="detail-section">
              <h3>📅 Schedule</h3>
              <div className="schedule-details">
                <p><strong>Date & Time:</strong> {new Date(liveClass.scheduledDate).toLocaleString()}</p>
                <p><strong>Duration:</strong> {liveClass.duration} minutes</p>
                <p><strong>Time Remaining:</strong> {getTimeRemaining(liveClass.scheduledDate)}</p>
              </div>
            </div>

            <div className="detail-section">
              <h3>👨‍🏫 Instructor</h3>
              <div className="instructor-info">
                <div className="instructor-avatar">
                  {liveClass.teacher?.name?.charAt(0)}
                </div>
                <div>
                  <strong>{liveClass.teacher?.name}</strong>
                  <p>{liveClass.teacher?.bio || 'VedArambh Instructor'}</p>
                </div>
              </div>
            </div>

            <div className="detail-section">
              <h3>📚 Course</h3>
              <p><strong>{liveClass.course?.title}</strong></p>
              <p>{liveClass.course?.description}</p>
            </div>

            {liveClass.meetingUrl && (
              <div className="detail-section">
                <h3>🔗 Meeting Link</h3>
                <p className="meeting-link">
                  <a href={liveClass.meetingUrl} target="_blank" rel="noopener noreferrer">
                    {liveClass.meetingUrl}
                  </a>
                </p>
              </div>
            )}

            {isTeacher && (
              <div className="detail-section">
                <h3>👥 Enrollment</h3>
                <p><strong>{liveClass.enrolledStudents?.length || 0}</strong> students enrolled</p>
                {liveClass.enrolledStudents?.length > 0 && (
                  <div className="enrolled-students">
                    <h4>Enrolled Students:</h4>
                    {liveClass.enrolledStudents.map((enrollment, index) => (
                      <div key={index} className="student-item">
                        {enrollment.student?.name || 'Student'}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="action-buttons">
            {status === 'live' && (
              <button className="join-btn-large" onClick={() => onJoin(liveClass)}>
                🚀 Join Live Class
              </button>
            )}

            {status === 'scheduled' && !isTeacher && !isEnrolled && (
              <button className="enroll-btn-large" onClick={() => onEnroll(liveClass._id)}>
                Enroll for Free
              </button>
            )}

            {status === 'scheduled' && isTeacher && (
              <button className="start-btn-large" onClick={() => onJoin(liveClass)}>
                Start Class
              </button>
            )}

            <button onClick={onClose} className="close-details-btn">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveClasses;