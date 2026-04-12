import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import SpaceRoom from './pages/SpaceRoom';
import { focusManager } from './utils/focusManager';

function App() {
  const [user, setUser] = useState(() => {
    // Try to load user from localStorage on initial render
    const saved = localStorage.getItem('hongik_study_user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('hongik_study_user', JSON.stringify(userData));
    // Start tracking focus once logged in
    focusManager.start();
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('hongik_study_user');
    focusManager.stop();
  };

  const handleUpdateUser = (updates) => {
    setUser(prev => {
      const newUser = { ...prev, ...updates };
      localStorage.setItem('hongik_study_user', JSON.stringify(newUser));
      return newUser;
    });
  };

  useEffect(() => {
    if (user) {
      focusManager.start();
    }
    return () => {
      focusManager.stop();
    };
  }, [user]);

  return (
    <Router>
      <div className="space-background"></div>
      <Routes>
        <Route 
          path="/" 
          element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/space" />} 
        />
        <Route 
          path="/space" 
          element={user ? <SpaceRoom user={user} onLogout={handleLogout} onUpdateUser={handleUpdateUser} /> : <Navigate to="/" />} 
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
