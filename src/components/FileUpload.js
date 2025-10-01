import React, { useState } from 'react';
import './FileUpload.css';

const FileUpload = ({ 
  type = 'image', 
  onUpload, 
  onCancel, 
  courseId,
  token 
}) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [useExternalUrl, setUseExternalUrl] = useState(type === 'video');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration: '',
    videoUrl: '',
    pdfUrl: ''
  });

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const maxSize = type === 'video' ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
      if (selectedFile.size > maxSize) {
        alert(`File size too large. Maximum size: ${maxSize / (1024 * 1024)}MB`);
        return;
      }
      setFile(selectedFile);
      
      if (!formData.title) {
        const fileName = selectedFile.name.replace(/\.[^/.]+$/, "");
        setFormData(prev => ({ ...prev, title: fileName }));
      }
    }
  };

  const handleUpload = async () => {
    if (!useExternalUrl && !file) {
      alert('Please select a file to upload');
      return;
    }

    if (useExternalUrl && type === 'video' && !formData.videoUrl) {
      alert('Please enter a YouTube URL');
      return;
    }

    if (useExternalUrl && type === 'pdf' && !formData.pdfUrl) {
      alert('Please enter a PDF URL');
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      let endpoint = '';
      let requestData = { ...formData };

      if (useExternalUrl) {
        // External URL use kar rahe hain
        if (type === 'video') {
          endpoint = `/api/upload/youtube-video/${courseId}`;
          requestData.youtubeUrl = formData.videoUrl;
        } else if (type === 'pdf') {
          endpoint = `/api/upload/pdf/${courseId}`;
          requestData.pdfUrl = formData.pdfUrl;
        }
      } else {
        // File upload kar rahe hain
        const uploadFormData = new FormData();
        uploadFormData.append(type === 'image' ? 'thumbnail' : type, file);
        
        Object.keys(formData).forEach(key => {
          if (formData[key]) {
            uploadFormData.append(key, formData[key]);
          }
        });

        if (type === 'image') endpoint = '/api/upload/thumbnail';
        else if (type === 'video') endpoint = `/api/upload/video/${courseId}`;
        else if (type === 'pdf') endpoint = `/api/upload/pdf/${courseId}`;

        requestData = uploadFormData;
      }

      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: useExternalUrl ? {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        } : {
          'Authorization': `Bearer ${token}`
        },
        body: useExternalUrl ? JSON.stringify(requestData) : requestData
      });

      clearInterval(progressInterval);
      setProgress(100);

      const result = await response.json();

      if (result.success) {
        if (onUpload) {
          onUpload(result);
        }
      } else {
        throw new Error(result.message);
      }

    } catch (error) {
      console.error('Upload error:', error);
      alert(`Upload failed: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const getAcceptTypes = () => {
    switch (type) {
      case 'image':
        return 'image/jpeg,image/jpg,image/png,image/webp';
      case 'video':
        return 'video/mp4,video/webm,video/quicktime';
      case 'pdf':
        return 'application/pdf';
      default:
        return '*';
    }
  };

  return (
    <div className="file-upload-modal">
      <div className="upload-header">
        <h3>Add {type.toUpperCase()}</h3>
        <button onClick={onCancel} className="close-btn">×</button>
      </div>

      <div className="upload-content">
        {/* Upload Method Selection (Video aur PDF ke liye) */}
        {(type === 'video' || type === 'pdf') && (
          <div className="upload-method">
            <label>
              <input
                type="radio"
                checked={!useExternalUrl}
                onChange={() => setUseExternalUrl(false)}
                disabled={uploading}
              />
              Upload File
            </label>
            <label>
              <input
                type="radio"
                checked={useExternalUrl}
                onChange={() => setUseExternalUrl(true)}
                disabled={uploading}
              />
              Use URL
            </label>
          </div>
        )}

        {/* File Selection */}
        {!useExternalUrl && (
          <div className="file-selection">
            <label className="file-input-label">
              <input
                type="file"
                onChange={handleFileSelect}
                accept={getAcceptTypes()}
                disabled={uploading}
              />
              <div className="file-input-box">
                {file ? (
                  <div className="file-selected">
                    <span className="file-icon">
                      {type === 'image' ? '🖼️' : type === 'video' ? '🎬' : '📄'}
                    </span>
                    <div className="file-info">
                      <strong>{file.name}</strong>
                      <span>{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                    </div>
                  </div>
                ) : (
                  <div className="file-placeholder">
                    <span className="upload-icon">📁</span>
                    <p>Click to select {type} file</p>
                    <small>Max size: {type === 'video' ? '100MB' : '10MB'}</small>
                  </div>
                )}
              </div>
            </label>
          </div>
        )}

        {/* URL Input (External URL ke liye) */}
        {useExternalUrl && (
          <div className="url-input">
            <div className="form-group">
              <label>
                {type === 'video' ? 'YouTube URL' : 'PDF URL'}
              </label>
              <input
                type="url"
                value={type === 'video' ? formData.videoUrl : formData.pdfUrl}
                onChange={(e) => setFormData({
                  ...formData,
                  [type === 'video' ? 'videoUrl' : 'pdfUrl']: e.target.value
                })}
                placeholder={type === 'video' 
                  ? 'https://www.youtube.com/watch?v=...' 
                  : 'https://example.com/document.pdf'
                }
                disabled={uploading}
              />
            </div>
          </div>
        )}

        {/* Additional Form Fields */}
        <div className="upload-form">
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              placeholder={`Enter ${type} title`}
              disabled={uploading}
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder={`Enter ${type} description`}
              rows="3"
              disabled={uploading}
            />
          </div>

          {type === 'video' && (
            <div className="form-group">
              <label>Duration (minutes)</label>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: e.target.value})}
                placeholder="Enter video duration"
                min="1"
                disabled={uploading}
              />
            </div>
          )}
        </div>

        {/* Progress Bar */}
        {uploading && (
          <div className="upload-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <span>{progress}%</span>
          </div>
        )}

        {/* Actions */}
        <div className="upload-actions">
          <button 
            onClick={onCancel}
            disabled={uploading}
            className="cancel-btn"
          >
            Cancel
          </button>
          <button 
            onClick={handleUpload}
            disabled={uploading || (!useExternalUrl && !file) || (useExternalUrl && !formData.videoUrl && !formData.pdfUrl)}
            className="upload-btn"
          >
            {uploading ? 'Uploading...' : `Add ${type.toUpperCase()}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;