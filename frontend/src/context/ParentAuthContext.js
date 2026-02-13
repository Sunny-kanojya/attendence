import React, { createContext, useContext, useState, useEffect } from 'react';
import { parentVerifyToken } from '../services/api';

const ParentAuthContext = createContext();

export const useParentAuth = () => {
  const context = useContext(ParentAuthContext);
  if (!context) {
    throw new Error('useParentAuth must be used within a ParentAuthProvider');
  }
  return context;
};

export const ParentAuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [parent, setParent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('parentToken');
    const parentData = localStorage.getItem('parent');

    if (token && parentData) {
      try {
        const parsedParent = JSON.parse(parentData);
        setParent(parsedParent);
        setIsAuthenticated(true);
        
        // Verify token with backend
        parentVerifyToken()
          .then(() => {
            setIsAuthenticated(true);
          })
          .catch(() => {
            localStorage.removeItem('parentToken');
            localStorage.removeItem('parent');
            setIsAuthenticated(false);
            setParent(null);
          });
      } catch (error) {
        localStorage.removeItem('parentToken');
        localStorage.removeItem('parent');
        setIsAuthenticated(false);
        setParent(null);
      }
    }
    setLoading(false);
  }, []);

  const logout = () => {
    localStorage.removeItem('parentToken');
    localStorage.removeItem('parent');
    setIsAuthenticated(false);
    setParent(null);
  };

  const value = {
    isAuthenticated,
    parent,
    loading,
    logout,
  };

  return (
    <ParentAuthContext.Provider value={value}>
      {children}
    </ParentAuthContext.Provider>
  );
};
