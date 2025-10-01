import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import './App.css';
import Login from './components/Login';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CoursePlayer from './pages/CoursePlayer';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const [user, setUser] = useState(null);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('token', userData.token);
    localStorage.setItem('user', JSON.stringify(userData.user));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  React.useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser({ token, user: JSON.parse(userData) });
    }
  }, []);

  return (
    <ErrorBoundary>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/course/:courseId" element={
              user ? (
                <CoursePlayerWrapper 
                  user={user} 
                  onLogout={handleLogout} 
                />
              ) : (
                <Login onLogin={handleLogin} />
              )
            } />
            
            <Route path="/" element={
              user ? (
                <DashboardRouter 
                  user={user} 
                  onLogout={handleLogout} 
                />
              ) : (
                <Login onLogin={handleLogin} />
              )
            } />
          </Routes>
        </div>
      </Router>
    </ErrorBoundary>
  );
}

// ... rest of the code remains same

// Dashboard Router Component
const DashboardRouter = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const handleViewCourse = (courseId) => {
    navigate(`/course/${courseId}`);
  };

  const renderDashboard = () => {
    switch (user.user.role) {
      case 'student':
        return (
          <StudentDashboard 
            user={user} 
            onLogout={onLogout} 
            onViewCourse={handleViewCourse}
          />
        );
      case 'teacher':
        return <TeacherDashboard user={user} onLogout={onLogout} />;
      case 'admin':
        return <AdminDashboard user={user} onLogout={onLogout} />;
      default:
        return (
          <div className="default-dashboard">
            <h1>Welcome to VedArambh! 🚀</h1>
            <p>Role: {user.user.role}</p>
            <button onClick={onLogout}>Logout</button>
          </div>
        );
    }
  };

  return renderDashboard();
};

// Course Player Wrapper Component
const CoursePlayerWrapper = ({ user, onLogout }) => {
  const navigate = useNavigate();
  
  const handleBackToDashboard = () => {
    navigate('/');
  };

  return (
    <CoursePlayer 
      user={user} 
      onBack={handleBackToDashboard}
      onLogout={onLogout}
    />
  );
};

export default App;