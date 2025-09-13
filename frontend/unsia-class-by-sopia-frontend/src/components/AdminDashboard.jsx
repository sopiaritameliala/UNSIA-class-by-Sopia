import React, { useState, useEffect } from 'react';
import './AdminDashboard.css';

const AdminDashboard = ({ adminToken }) => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('classes');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editClass, setEditClass] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    quota: ''
  });

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      let endpoint = '';

      if (activeTab === 'classes') {
        endpoint = 'http://localhost:4000/api/admin/classes';
      } else if (activeTab === 'users') {
        endpoint = 'http://localhost:4000/api/admin/users';
      }

      const response = await fetch(endpoint, {
        headers: {
          'Authorization': adminToken
        }
      });

      if (!response.ok) {
        throw new Error('Gagal memuat data');
      }

      const data = await response.json();
      setClasses(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateClass = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:4000/api/admin/classes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': adminToken
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Gagal membuat kelas');
      }

      alert('Kelas berhasil dibuat!');
      setShowCreateForm(false);
      setFormData({ title: '', description: '', quota: '' });
      fetchAdminData();
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const handleDeleteClass = async (classId) => {
    if (!confirm('Apakah Anda yakin ingin menghapus kelas ini?')) return;

    try {
      const response = await fetch(`http://localhost:4000/api/admin/classes/${classId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': adminToken
        }
      });

      if (!response.ok) {
        throw new Error('Gagal menghapus kelas');
      }

      alert('Kelas berhasil dihapus!');
      fetchAdminData();
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="spinner"></div>
        <p>Memuat data admin...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <h2>👑 Dashboard Admin</h2>
      
      <div className="admin-tabs">
        <button 
          className={activeTab === 'classes' ? 'active' : ''}
          onClick={() => setActiveTab('classes')}
        >
          📚 Kelas
        </button>
        <button 
          className={activeTab === 'users' ? 'active' : ''}
          onClick={() => setActiveTab('users')}
        >
          👥 Users
        </button>
      </div>

      {activeTab === 'classes' && (
        <div className="classes-tab">
          <div className="admin-actions">
            <button 
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="create-btn"
            >
              ➕ Tambah Kelas Baru
            </button>
          </div>

          
{showCreateForm && (
  <div className="create-form">
    <h3>{editClass ? 'Edit Kelas' : 'Buat Kelas Baru'}</h3>
    <form onSubmit={editClass ? handleUpdateClass : handleCreateClass}>
      <div className="form-group">
        <label>Nama Kelas:</label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({...formData, title: e.target.value})}
          required
        />
      </div>
      <div className="form-group">
        <label>Deskripsi:</label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          required
        />
      </div>
      <div className="form-group">
        <label>Kuota:</label>
        <input
          type="number"
          value={formData.quota}
          onChange={(e) => setFormData({...formData, quota: e.target.value})}
          required
          min="1"
        />
      </div>
      <div className="form-actions">
        <button type="submit">
          {editClass ? 'Update Kelas' : 'Buat Kelas'}
        </button>
        <button type="button" onClick={handleCancelEdit}>
          Batal
        </button>
      </div>
    </form>
  </div>
)}

          <div className="classes-list">
            {classes.map(cls => (
              <div key={cls.id} className="admin-class-card">
                <div className="class-header">
                  <h3>{cls.title}</h3>
                  // Ganti bagian class-actions dengan ini:
<div className="class-actions">
  <button 
    className="edit-btn"
    onClick={() => handleEditClass(cls)}
  >
    ✏️ Edit
  </button>
  <button 
    className="delete-btn"
    onClick={() => handleDeleteClass(cls.id)}
  >
    🗑️ Hapus
  </button>
</div>
                </div>
                <p className="class-description">{cls.description}</p>
                <div className="class-stats">
                  <span>Kuota: {cls.availableQuota}/{cls.quota}</span>
                  <span>Peserta: {cls.totalRegistrants}</span>
                </div>
                <div className="registrants-list">
                  <h4>Peserta Terdaftar:</h4>
                  {cls.registrants.length > 0 ? (
                    <ul>
                      {cls.registrants.map(reg => (
                        <li key={reg.id}>
                          {reg.userName} ({reg.userEmail}) - {new Date(reg.registeredAt).toLocaleDateString()}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>Belum ada peserta</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="users-tab">
          <h3>Daftar User</h3>
          <div className="users-list">
            {classes.map(user => (
              <div key={user.id} className="user-card">
                <h4>{user.name}</h4>
                <p>Email: {user.email}</p>
                <p>Role: {user.role}</p>
                <p>Total Pendaftaran: {user._count.registrations}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;


const handleEditClass = (cls) => {
  setEditClass(cls);
  setFormData({
    title: cls.title,
    description: cls.description,
    quota: cls.quota.toString()
  });
  setShowCreateForm(true);
};

const handleUpdateClass = async (e) => {
  e.preventDefault();
  try {
    const response = await fetch(`http://localhost:4000/api/admin/classes/${editClass.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': adminToken
      },
      body: JSON.stringify(formData)
    });

    if (!response.ok) {
      throw new Error('Gagal mengupdate kelas');
    }

    alert('Kelas berhasil diupdate!');
    setShowCreateForm(false);
    setEditClass(null);
    setFormData({ title: '', description: '', quota: '' });
    fetchAdminData();
  } catch (error) {
    alert('Error: ' + error.message);
  }
};


const handleCancelEdit = () => {
  setShowCreateForm(false);
  setEditClass(null);
  setFormData({ 
    title: '', 
    description: '', 
    quota: '' 
  });
};