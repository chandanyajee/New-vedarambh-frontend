import React, { useState, useEffect } from 'react';
import './Certificates.css';
import { certificateAPI } from '../services/api';

const Certificates = ({ user, onBack }) => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      const response = await certificateAPI.getMyCertificates(user.token);
      setCertificates(response.certificates || []);
    } catch (error) {
      console.error('Error fetching certificates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCertificate = async (courseId) => {
    try {
      await certificateAPI.generateCertificate(courseId, user.token);
      alert('Certificate generated successfully! 🎉');
      fetchCertificates(); // Refresh list
    } catch (error) {
      alert('Error generating certificate: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="certificates-loading">
        <div className="loading-spinner"></div>
        <p>Loading your certificates...</p>
      </div>
    );
  }

  return (
    <div className="certificates-page">
      <header className="certificates-header">
        <div className="header-content">
          <button onClick={onBack} className="back-btn">← Back</button>
          <h1>🏆 My Certificates</h1>
          <div className="header-stats">
            <span>{certificates.length} Certificates Earned</span>
          </div>
        </div>
      </header>

      <div className="certificates-content">
        {certificates.length === 0 ? (
          <div className="empty-certificates">
            <div className="empty-icon">🏆</div>
            <h2>No Certificates Yet</h2>
            <p>Complete courses to earn certificates!</p>
          </div>
        ) : (
          <div className="certificates-grid">
            {certificates.map(certificate => (
              <div key={certificate._id} className="certificate-card">
                <div className="certificate-header">
                  <div className="certificate-badge">🏆</div>
                  <div className="certificate-title">
                    <h3>{certificate.course?.title}</h3>
                    <span className="certificate-id">ID: {certificate.certificateId}</span>
                  </div>
                </div>

                <div className="certificate-details">
                  <div className="detail-item">
                    <label>Student:</label>
                    <span>{certificate.studentName}</span>
                  </div>
                  <div className="detail-item">
                    <label>Teacher:</label>
                    <span>{certificate.teacherName}</span>
                  </div>
                  <div className="detail-item">
                    <label>Issued:</label>
                    <span>{new Date(certificate.issueDate).toLocaleDateString()}</span>
                  </div>
                  <div className="detail-item">
                    <label>Grade:</label>
                    <span className={`grade grade-${certificate.grade}`}>
                      {certificate.grade}
                    </span>
                  </div>
                  <div className="detail-item">
                    <label>Score:</label>
                    <span>{certificate.finalScore}%</span>
                  </div>
                </div>

                <div className="certificate-actions">
                  <button 
                    className="view-btn"
                    onClick={() => setSelectedCertificate(certificate)}
                  >
                    View Certificate
                  </button>
                  <button className="download-btn">
                    Download PDF
                  </button>
                  <button className="share-btn">
                    Share
                  </button>
                </div>

                <div className="verification-info">
                  <small>Verify: {certificate.verificationCode}</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Certificate Modal */}
      {selectedCertificate && (
        <CertificateModal 
          certificate={selectedCertificate}
          onClose={() => setSelectedCertificate(null)}
        />
      )}
    </div>
  );
};

// Certificate Modal Component
const CertificateModal = ({ certificate, onClose }) => {
  return (
    <div className="modal-overlay">
      <div className="certificate-modal">
        <div className="modal-header">
          <h2>Certificate of Completion</h2>
          <button onClick={onClose} className="close-btn">×</button>
        </div>

        <div className="certificate-preview">
          <div className="certificate-design">
            <div className="certificate-border">
              <div className="certificate-content">
                <div className="certificate-logo">🎓 VedArambh</div>
                <h1>Certificate of Completion</h1>
                <p className="awarded-to">This is to certify that</p>
                <h2 className="student-name">{certificate.studentName}</h2>
                <p className="completion-text">has successfully completed the course</p>
                <h3 className="course-name">{certificate.courseName}</h3>
                <p className="teacher-text">under the guidance of {certificate.teacherName}</p>
                
                <div className="certificate-footer">
                  <div className="grade-section">
                    <strong>Grade: {certificate.grade}</strong>
                    <span>Score: {certificate.finalScore}%</span>
                  </div>
                  <div className="date-section">
                    <p>Issued on: {new Date(certificate.issueDate).toLocaleDateString()}</p>
                    <p>Certificate ID: {certificate.certificateId}</p>
                  </div>
                </div>

                <div className="verification-section">
                  <small>Verify at: vedarambh.com/verify/{certificate.verificationCode}</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button className="download-pdf-btn">Download PDF</button>
          <button className="print-btn">Print Certificate</button>
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default Certificates;