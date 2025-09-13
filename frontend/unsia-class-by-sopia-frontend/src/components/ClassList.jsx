import React, { useState, useEffect } from 'react';
import './ClassList.css';

const ClassList = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
        setLoading(true);
        setError(null);
        const response = await fetch('http://localhost:4000/api/classes');
    
        if (!response.ok) {
         throw new Error('Gagal memuat data kelas');
        }
    
        const data = await response.json();
        setClasses(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
 };

  const getQuotaPercentage = (cls) => {
    return Math.round((cls.availableQuota / cls.totalQuota) * 100);
  };

  const registerForClass = async (classId) => {
    try {
      const response = await fetch(`http://localhost:4000/api/register/${classId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: 1
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Gagal mendaftar');
      }
      
      const result = await response.json();
      alert('🎉 Pendaftaran berhasil!');
      await fetchClasses();
      
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Memuat kelas...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error">
        <p>❌ {error}</p>
        <button onClick={fetchClasses} className="retry-btn">
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="class-list">
        <div className="header-with-refresh">
            <h2>🎓 Daftar Kelas Tersedia</h2>
            <button onClick={fetchClasses} className="refresh-btn">
              🔄 Refresh Kuota
            </button>
          </div>

      <div className="classes-container">
        {classes.map(cls => (
          <div key={cls.id} className="class-card">
            <div className="card-header">
              <h3>{cls.title}</h3>
              <span className={`quota-badge ${cls.availableQuota < 5 ? 'quota-low' : ''}`}>
                {cls.availableQuota} tersisa
              </span>
            </div>
            
            <p className="description">{cls.description}</p>
            
            <div className="quota-info">
              <div className="quota-stats">
                <span className="quota-text">Kuota: {cls.availableQuota}/{cls.totalQuota}</span>
                <span className="quota-percentage">{getQuotaPercentage(cls)}%</span>
              </div>
              <div className="quota-bar">
                <div 
                  className={`quota-fill ${getQuotaPercentage(cls) < 30 ? 'quota-warning' : ''}`}
                  style={{ width: `${getQuotaPercentage(cls)}%` }}
                ></div>
              </div>
            </div>
            
            <button 
              onClick={() => registerForClass(cls.id)}
              disabled={cls.availableQuota === 0}
              className={`register-btn ${cls.availableQuota === 0 ? 'btn-disabled' : ''}`}
            >
              {cls.availableQuota === 0 ? '🛑 Kelas Penuh' : '✅ Daftar Sekarang'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ClassList;