import React, { createContext, useContext, useState, useEffect } from  'react';
import useToken from '../useToken';
import { jwtDecode } from 'jwt-decode';


const AuthContext = createContext(null);


export function AuthProvider({ children }) {
  const { token, setToken, removeToken } = useToken();
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const role = decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
        const username = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"];
        setUser({ username, role });
      } catch (error) {
        console.error("Invalid token", error);
        removeToken(); // Token is invalid, so remove it
      }
    } else {
      setUser(null);
    }
  }, [token, removeToken]);

  const login = async (credentials) => {
    // Login logic here
    const response = await fetch('http://localhost:5268/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(credentials)
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    const data = await response.json();
    console.log(data);
    setToken(data);
    // User state will be set by the useEffect hook
    return data;
  };

  

  const logout = () => {
    removeToken();
    setUser(null);
  };

  const value = {
    token,
    user,
    login,
    logout,
    isAuthenticated: !!token
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}