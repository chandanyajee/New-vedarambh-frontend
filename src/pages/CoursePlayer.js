import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import './CoursePlayer.css';
import { studentAPI } from '../services/api';
import QuizComponent from '../components/QuizComponent';

const CoursePlayer = ({ user, onBack }) => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentVideo, setCurrentVideo] = useState(0);
  const [activeTab, setActiveTab] = useState('videos');
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    fetchCourseData();
  }, [courseId]);

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      const response = await studentAPI.getCourseDetails(courseId, user.token);
      setCourse(response.course);
      setProgress(response.progress);
    } catch (error) {
      console.error('Error fetching course data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuizStart = (quiz) => {
    setSelectedQuiz(quiz);
    setShowQuiz(true);
  };

  const handleQuizComplete = (result) => {
    console.log('Quiz completed:', result);
    // Yahan progress update kar sakte hain
    setShowQuiz(false);
    setSelectedQuiz(null);
  };

  const handleQuizClose = () => {
    setShowQuiz(false);
    setSelectedQuiz(null);
  };

  const handleVideoComplete = async (videoIndex) => {
    try {
      await studentAPI.updateProgress(
        courseId, 
        { videoIndex, completed: true }, 
        user.token
      );
      
      // Update local progress
      const newProgress = Math.round(((videoIndex + 1) / course.videos.length) * 100);
      setProgress({
        ...progress,
        progressPercentage: Math.max(progress.progressPercentage, newProgress)
      });
      
      alert(`Video ${videoIndex + 1} marked as complete! Progress: ${newProgress}%`);
      
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  };

  if (loading) {
    return (
      <div className="course-player-loading">
        <div className="loading-spinner"></div>
        <p>Loading course content...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="course-player-error">
        <h2>Course not found</h2>
        <button onClick={onBack} className="back-btn">Back to Dashboard</button>


      </div>
    );
  }

  return (
    <div className="course-player">
      {/* Header */}
      <header className="course-header">
        <div className="header-content">
          <button onClick={onBack} className="back-btn">← Back to Dashboard</button>
          <div className="course-title">
            <h1>{course.title}</h1>
            <p>By {course.teacher?.name || 'Unknown Teacher'}</p>
          </div>
          <div className="progress-display">
            <span>Progress: {progress?.progressPercentage || 0}%</span>
          </div>
        </div>
      </header>


        // Quizzes tab section ko update karenge
{activeTab === 'quizzes' && (
  <div className="quizzes-section">
    <h2>Quizzes & Assessments ({course.quizzes ? course.quizzes.length : 0})</h2>
    
    {/* ✅ DEMO QUIZ BUTTON (Temporary) */}
    <div className="demo-quiz-section">
      <h3>Quick Demo Quiz</h3>
      <p>Try this sample quiz to test the system:</p>
      <button 
        className="demo-quiz-btn"
        onClick={() => handleQuizStart({
          _id: 'demo-quiz-1',
          title: 'Sanatan Dharma Basics Quiz',
          description: 'Sample quiz for testing',
          timeLimit: 10,
          passingScore: 70,
          questions: [
            {
              _id: 'q1',
              questionText: 'What is the ultimate goal of human life according to Sanatan Dharma?',
              questionType: 'multiple-choice',
              options: [
                { text: 'Wealth accumulation', isCorrect: false },
                { text: 'Moksha (Liberation)', isCorrect: true },
                { text: 'Fame and recognition', isCorrect: false },
                { text: 'Power and control', isCorrect: false }
              ]
            },
            {
              _id: 'q2',
              questionText: 'The Bhagavad Gita is part of which great epic?',
              questionType: 'multiple-choice',
              options: [
                { text: 'Ramayana', isCorrect: false },
                { text: 'Mahabharata', isCorrect: true },
                { text: 'Vedas', isCorrect: false },
                { text: 'Puranas', isCorrect: false }
              ]
            }
          ]
        })}
      >
        Start Demo Quiz
      </button>
    </div>

    {/* ✅ ACTUAL COURSE QUIZZES */}
    {course.quizzes && course.quizzes.length > 0 ? (
      <div className="quizzes-grid">
        {course.quizzes.map((quiz, index) => (
          <div key={quiz._id || index} className="quiz-card">
            <div className="quiz-header">
              <span className="quiz-icon">❓</span>
              <h3>{quiz.title}</h3>
            </div>
            <p>{quiz.description}</p>
            <div className="quiz-info">
              <span>Questions: {quiz.questions?.length || 0}</span>
              <span>Time: {quiz.timeLimit} min</span>
              <span>Passing: {quiz.passingScore}%</span>
            </div>
            <button 
              className="start-quiz-btn"
              onClick={() => handleQuizStart(quiz)}
            >
              {quiz.isPublished ? 'Start Quiz' : 'Coming Soon'}
            </button>
          </div>
        ))}
      </div>
    ) : (
      <div className="no-content-message">
        <div className="no-content-icon">❓</div>
        <h2>No Quizzes Available Yet</h2>
        <p>The teacher hasn't added any quizzes to this course yet.</p>
        <p>Try the demo quiz above to test the system!</p>
      </div>
    )}
  </div>
)}



         {/* QUIZ MODAL */}
      {showQuiz && selectedQuiz && (
        <div className="quiz-modal-overlay">
          <div className="quiz-modal-content">
            <QuizComponent 
              quizId={selectedQuiz._id}
              user={user}
              onQuizComplete={handleQuizComplete}
              onClose={handleQuizClose}
            />
          </div>
        </div>
      )}

      <div className="course-layout">


        
        {/* Sidebar - Course Content */}
        <aside className="course-sidebar">
          <nav className="content-nav">
            <button 
              className={activeTab === 'videos' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => setActiveTab('videos')}
            >
              🎬 Videos ({course.videos.length})
            </button>
            <button 
              className={activeTab === 'pdfs' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => setActiveTab('pdfs')}
            >
              📚 PDFs ({course.pdfs.length})
            </button>
            <button 
              className={activeTab === 'quizzes' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => setActiveTab('quizzes')}
            >
              ❓ Quizzes ({course.quizzes.length})
            </button>
          </nav>

          <div className="content-list">
            {activeTab === 'videos' && (
              <div className="video-list">
                <h3>Course Videos</h3>
                {course.videos.map((video, index) => (
                  <div 
                    key={index}
                    className={`video-item ${currentVideo === index ? 'active' : ''}`}
                    onClick={() => setCurrentVideo(index)}
                  >
                    <span className="video-number">{index + 1}</span>
                    <div className="video-info">
                      <h4>{video.title}</h4>
                      <p>{video.duration || 0} min</p>
                    </div>
                    {progress?.progressPercentage >= Math.round(((index + 1) / course.videos.length) * 100) && (
                      <span className="completed-badge">✅</span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'pdfs' && (
              <div className="pdf-list">
                <h3>Study Materials</h3>
                {course.pdfs.map((pdf, index) => (
                  <div key={index} className="pdf-item">
                    <span className="pdf-icon">📄</span>
                    <div className="pdf-info">
                      <h4>{pdf.title}</h4>
                      <p>{pdf.description || 'Study material'}</p>
                    </div>
                  </div>
                ))}
                {course.pdfs.length === 0 && (
                  <p className="no-content">No PDFs available</p>
                )}
              </div>
            )}

            {activeTab === 'quizzes' && (
              <div className="quiz-list">
                <h3>Quizzes & Assessments</h3>
                {course.quizzes.map((quiz, index) => (
                  <div key={index} className="quiz-item">
                    <span className="quiz-icon">❓</span>
                    <div className="quiz-info">
                      <h4>{quiz.title}</h4>
                      <p>{quiz.questions?.length || 0} questions</p>
                    </div>
                  </div>
                ))}
                {course.quizzes.length === 0 && (
                  <p className="no-content">No quizzes available</p>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="course-content">

          {activeTab === 'videos' && course.videos.length > 0 && (
            <div className="video-player-section">
              <div className="video-info-panel">
                <h2>{course.videos[currentVideo].title}</h2>
                <p>{course.videos[currentVideo].description || 'Video lesson'}</p>
                
                {/* YouTube Video Embed */}
                <div className="video-container">
                  {course.videos[currentVideo].videoUrl ? (
                    <iframe
                      src={course.videos[currentVideo].videoUrl}
                      title={course.videos[currentVideo].title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  ) : (
                    <div className="video-placeholder">
                      <div className="placeholder-icon">🎬</div>
                      <h3>Video Content</h3>
                      <p>Video URL not configured</p>
                      <p>Sample Video: {course.videos[currentVideo].title}</p>
                    </div>
                  )}
                </div>
                
                <div className="video-actions">
                  <button 
                    className="complete-btn"
                    onClick={() => handleVideoComplete(currentVideo)}
                  >
                    Mark as Complete ✅
                  </button>
                  
                  <div className="video-navigation">
                    {currentVideo > 0 && (
                      <button 
                        className="nav-btn"
                        onClick={() => setCurrentVideo(currentVideo - 1)}
                      >
                        ← Previous Video
                      </button>
                    )}
                    
                    {currentVideo < course.videos.length - 1 && (
                      <button 
                        className="nav-btn"
                        onClick={() => setCurrentVideo(currentVideo + 1)}
                      >
                        Next Video →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'videos' && course.videos.length === 0 && (
            <div className="no-content-message">
              <div className="no-content-icon">🎬</div>
              <h2>No Videos Available</h2>
              <p>This course doesn't have any video content yet.</p>
            </div>
          )}

          {activeTab === 'pdfs' && (
            <div className="pdf-viewer-section">
              <h2>Study Materials</h2>
              {course.pdfs.length > 0 ? (
                <div className="pdfs-grid">
                  {course.pdfs.map((pdf, index) => (
                    <div key={index} className="pdf-card">
                      <div className="pdf-header">
                        <span className="pdf-icon">📄</span>
                        <h3>{pdf.title}</h3>
                      </div>
                      <p>{pdf.description || 'Study material PDF'}</p>
                      <button className="view-pdf-btn">View PDF</button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-content-message">
                  <div className="no-content-icon">📚</div>
                  <h2>No Study Materials</h2>
                  <p>This course doesn't have any PDF materials yet.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'quizzes' && (
            <div className="quizzes-section">
              <h2>Quizzes & Assessments</h2>
              {course.quizzes.length > 0 ? (
                <div className="quizzes-grid">
                  {course.quizzes.map((quiz, index) => (
                    <div key={index} className="quiz-card">
                      <div className="quiz-header">
                        <span className="quiz-icon">❓</span>
                        <h3>{quiz.title}</h3>
                      </div>
                      <p>Test your knowledge with {quiz.questions?.length || 0} questions</p>
                      <div className="quiz-info">
                        <span>Passing Score: {quiz.passingScore || 70}%</span>
                      </div>
                      <button className="start-quiz-btn">Start Quiz</button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-content-message">
                  <div className="no-content-icon">❓</div>
                  <h2>No Quizzes Available</h2>
                  <p>This course doesn't have any quizzes yet.</p>
                </div>
              )}
            </div>
          )}


          {activeTab === 'quizzes' && (
            <div className="quizzes-section">
              <h2>Quizzes & Assessments ({course.quizzes.length})</h2>
              {course.quizzes.length > 0 ? (
                <div className="quizzes-grid">
                  {course.quizzes.map((quiz, index) => (
                    <div key={index} className="quiz-card">
                      <div className="quiz-header">
                        <span className="quiz-icon">❓</span>
                        <h3>{quiz.title}</h3>
                      </div>
                      <p>{quiz.description || 'Test your knowledge'}</p>
                      <div className="quiz-info">
                        <span>Questions: {quiz.questions?.length || 0}</span>
                        <span>Time: {quiz.timeLimit} min</span>
                        <span>Passing: {quiz.passingScore}%</span>
                      </div>
                      <button 
                        className="start-quiz-btn"
                        onClick={() => handleQuizStart(quiz)}
                      >
                        Start Quiz
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-content-message">
                  <div className="no-content-icon">❓</div>
                  <h2>No Quizzes Available</h2>
                  <p>This course doesn't have any quizzes yet.</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CoursePlayer;