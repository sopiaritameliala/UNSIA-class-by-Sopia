import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import ClassList from './components/ClassList';
import AdminDashboard from './components/AdminDashboard';
import UserAuth from './components/UserAuth';
import './App.css';

const MainApp = () => {
  const { user, logout, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="app-header">
        <div className="header-content">
          <h1>UNSIA_class-by_Sopia</h1>
          <p>🎓 Sistem Pendaftaran Kelas Online Real-time</p>
          
          {user && (
            <div className="user-info">
              <span>👤 {user.name} ({user.role})</span>
              <button onClick={logout} className="logout-btn">
                Logout
              </button>
            </div>
          )}
        </div>
      </header>
      
      <main className="app-main">
        {!user ? (
          <UserAuth />
        ) : user.role === 'admin' ? (
          <AdminDashboard />
        ) : (
          <ClassList />
        )}
      </main>
      
      <footer className="app-footer">
        <p>© 2025 UNSIA - Developed by Sopia</p>
      </footer>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

export default App;