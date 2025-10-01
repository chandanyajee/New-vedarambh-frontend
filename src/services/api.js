const API_BASE_URL = 'http://localhost:5000/api';

// Improved API call function with timeout
export const apiCall = async (endpoint, options = {}) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;

  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error.name === 'AbortError') {
      throw new Error('Request timeout! Server is not responding.');
    }
    
    throw new Error(error.message || 'Network error! Please check your connection.');
  }
};

// ✅ AUTH APIs
export const authAPI = {
  login: (email, password) => 
    apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (userData) =>
    apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  getProfile: (token) =>
    apiCall('/auth/profile', {
      headers: { Authorization: `Bearer ${token}` },
    }),
};

// ✅ STUDENT APIs
export const studentAPI = {
  getMyCourses: (token) =>
    apiCall('/student/my-courses', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  getCourseDetails: (courseId, token) =>
    apiCall(`/student/course/${courseId}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),

  updateProgress: (courseId, progressData, token) =>
    apiCall(`/student/progress/${courseId}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(progressData),
    }),

  getDashboardStats: (token) =>
    apiCall('/student/dashboard-stats', {
      headers: { Authorization: `Bearer ${token}` },
    }),
};

// ✅ TEST CONNECTION
export const testConnection = () => apiCall('/auth/health');


// ... existing code ...

// ✅ TEACHER APIs
export const teacherAPI = {
  getMyCourses: (token) =>
    apiCall('/teacher/my-courses', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  getCourseAnalytics: (courseId, token) =>
    apiCall(`/teacher/analytics/${courseId}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),

  publishCourse: (courseId, publishData, token) =>
    apiCall(`/teacher/course/${courseId}/publish`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(publishData),
    }),

  addVideoToCourse: (courseId, videoData, token) =>
    apiCall(`/courses/${courseId}/videos`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(videoData),
    }),
};

// ✅ COURSES APIs (Updated with create course)
export const coursesAPI = {
  getAllCourses: () => apiCall('/courses'),
  getCourse: (id) => apiCall(`/courses/${id}`),
  createCourse: (courseData, token) =>
    apiCall('/courses/create', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}` 
      },
      body: JSON.stringify(courseData),
    }),
};


// ... existing code ...

// ✅ ADMIN APIs
export const adminAPI = {
  getUsers: (token) =>
    apiCall('/admin/users', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  getCourses: (token) =>
    apiCall('/admin/courses', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  getAnalytics: (token) =>
    apiCall('/admin/analytics', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  approveCourse: (courseId, approveData, token) =>
    apiCall(`/admin/courses/${courseId}/approve`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(approveData),
    }),
};



// ... existing code ...

// ✅ QUIZ APIs
export const quizAPI = {
  createQuiz: (quizData, token) =>
    apiCall('/quizzes/create', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(quizData),
    }),

  getQuiz: (quizId, token) =>
    apiCall(`/quizzes/${quizId}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),

  submitQuiz: (quizId, submissionData, token) =>
    apiCall(`/quizzes/${quizId}/submit`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(submissionData),
    }),

  getQuizResults: (quizId, token) =>
    apiCall(`/quizzes/${quizId}/results`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
};

// ... existing APIs ...


// ✅ CERTIFICATE APIs
export const certificateAPI = {
  generateCertificate: (courseId, token) =>
    apiCall('/certificates/generate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ courseId }),
    }),

  getMyCertificates: (token) =>
    apiCall('/certificates/my-certificates', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  getCertificate: (certificateId, token) =>
    apiCall(`/certificates/${certificateId}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),

  downloadCertificate: (certificateId, token) =>
    apiCall(`/certificates/${certificateId}/download`, {
      headers: { Authorization: `Bearer ${token}` },
    }),

  verifyCertificate: (verificationCode) =>
    apiCall(`/certificates/verify/${verificationCode}`),
};


// ... existing code ...

// ✅ UPLOAD APIs
export const uploadAPI = {
  uploadThumbnail: (formData, token) =>
    apiCall('/upload/thumbnail', {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`
        // Note: Don't set Content-Type for FormData, browser will set it automatically
      },
      body: formData
    }),

  uploadVideo: (courseId, formData, token) =>
    apiCall(`/upload/video/${courseId}`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`
      },
      body: formData
    }),

  uploadPDF: (courseId, formData, token) =>
    apiCall(`/upload/pdf/${courseId}`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`
      },
      body: formData
    }),

  deleteFile: (publicId, resourceType, token) =>
    apiCall('/upload/file', {
      method: 'DELETE',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ publicId, resourceType })
    }),
};