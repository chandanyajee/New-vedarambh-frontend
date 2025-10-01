import React, { useState, useEffect } from 'react';
import './QuizComponent.css';
import { quizAPI } from '../services/api';

const QuizComponent = ({ quizId, user, onQuizComplete, onClose }) => {
  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  useEffect(() => {
    let timer;
    if (quizStarted && timeLeft > 0 && !quizCompleted) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && quizStarted) {
      handleAutoSubmit();
    }
    return () => clearInterval(timer);
  }, [quizStarted, timeLeft, quizCompleted]);

  const fetchQuiz = async () => {
    try {
      const response = await quizAPI.getQuiz(quizId, user.token);
      setQuiz(response.quiz);
      setTimeLeft(response.quiz.timeLimit * 60); // Convert to seconds
    } catch (error) {
      console.error('Error fetching quiz:', error);
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = () => {
    setQuizStarted(true);
  };

  const handleAnswerSelect = (questionId, answer) => {
    const updatedAnswers = answers.filter(a => a.questionId !== questionId);
    setAnswers([...updatedAnswers, { questionId, answer }]);
  };

  const nextQuestion = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      const timeSpent = (quiz.timeLimit * 60) - timeLeft;
      const response = await quizAPI.submitQuiz(quizId, { answers, timeSpent }, user.token);
      setResult(response.result);
      setQuizCompleted(true);
      
      if (onQuizComplete) {
        onQuizComplete(response.result);
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
    }
  };

  const handleAutoSubmit = () => {
    alert('Time is up! Submitting your quiz...');
    handleSubmit();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (loading) {
    return <div className="quiz-loading">Loading quiz...</div>;
  }

  if (!quiz) {
    return <div className="quiz-error">Quiz not found</div>;
  }

  if (!quizStarted) {
    return (
      <div className="quiz-start-screen">
        <div className="quiz-info">
          <h2>📝 {quiz.title}</h2>
          <p>{quiz.description}</p>
          <div className="quiz-meta">
            <span>⏱️ Time Limit: {quiz.timeLimit} minutes</span>
            <span>❓ Questions: {quiz.questions.length}</span>
            <span>🎯 Passing Score: {quiz.passingScore}%</span>
          </div>
          <button onClick={startQuiz} className="start-quiz-btn">
            Start Quiz
          </button>
          <button onClick={onClose} className="close-quiz-btn">
            Close
          </button>
        </div>
      </div>
    );
  }

  if (quizCompleted) {
    return (
      <div className="quiz-result">
        <h2>🎉 Quiz Completed!</h2>
        <div className={`result-card ${result.passed ? 'passed' : 'failed'}`}>
          <h3>{result.passed ? '✅ Congratulations!' : '❌ Try Again'}</h3>
          <p>Your Score: <strong>{result.score}%</strong></p>
          <p>Correct Answers: {result.correctAnswers}/{result.totalQuestions}</p>
          <p>Time Spent: {formatTime(result.timeSpent)}</p>
          <p>Status: <strong>{result.passed ? 'PASSED' : 'FAILED'}</strong></p>
        </div>
        <button onClick={onClose} className="close-quiz-btn">
          Close Quiz
        </button>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <h3>Question {currentQuestion + 1} of {quiz.questions.length}</h3>
        <div className="quiz-timer">
          ⏱️ {formatTime(timeLeft)}
        </div>
      </div>

      <div className="question-container">
        <h4>{question.questionText}</h4>
        
        {question.questionType === 'multiple-choice' && (
          <div className="options-container">
            {question.options.map((option, index) => (
              <label key={index} className="option-label">
                <input
                  type="radio"
                  name={`question-${question._id}`}
                  value={option.text}
                  checked={answers.find(a => 
                    a.questionId === question._id.toString() && 
                    a.answer === option.text
                  )}
                  onChange={() => handleAnswerSelect(question._id.toString(), option.text)}
                />
                <span>{option.text}</span>
              </label>
            ))}
          </div>
        )}

        {question.questionType === 'true-false' && (
          <div className="options-container">
            <label className="option-label">
              <input
                type="radio"
                name={`question-${question._id}`}
                value="true"
                checked={answers.find(a => 
                  a.questionId === question._id.toString() && 
                  a.answer === "true"
                )}
                onChange={() => handleAnswerSelect(question._id.toString(), "true")}
              />
              <span>True</span>
            </label>
            <label className="option-label">
              <input
                type="radio"
                name={`question-${question._id}`}
                value="false"
                checked={answers.find(a => 
                  a.questionId === question._id.toString() && 
                  a.answer === "false"
                )}
                onChange={() => handleAnswerSelect(question._id.toString(), "false")}
              />
              <span>False</span>
            </label>
          </div>
        )}

        {question.questionType === 'short-answer' && (
          <textarea
            className="short-answer-input"
            placeholder="Type your answer here..."
            value={answers.find(a => a.questionId === question._id.toString())?.answer || ''}
            onChange={(e) => handleAnswerSelect(question._id.toString(), e.target.value)}
          />
        )}
      </div>

      <div className="quiz-navigation">
        <button 
          onClick={prevQuestion} 
          disabled={currentQuestion === 0}
          className="nav-btn"
        >
          ← Previous
        </button>
        
        <div className="progress">
          Progress: {currentQuestion + 1}/{quiz.questions.length}
        </div>

        {currentQuestion === quiz.questions.length - 1 ? (
          <button onClick={handleSubmit} className="submit-btn">
            Submit Quiz
          </button>
        ) : (
          <button onClick={nextQuestion} className="nav-btn">
            Next →
          </button>
        )}
      </div>
    </div>
  );
};

export default QuizComponent;