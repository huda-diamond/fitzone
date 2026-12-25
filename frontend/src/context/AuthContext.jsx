import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

const API_URL = 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('fitzone_token') || null);
  const [loading, setLoading] = useState(true);

  // Set up Axios authorization headers
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common['Authorization'];
  }

  // Load user profile details on startup or token change
  const loadUser = async () => {
    if (!token) {
      setUser(null);
      setProfile(null);
      setLoading(false);
      return;
    }

    try {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      const res = await axios.get(`${API_URL}/auth/me`);
      if (res.data.success) {
        setUser(res.data.user);
        setProfile(res.data.profile);
      } else {
        logout();
      }
    } catch (err) {
      console.error('Error loading active user details:', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, [token]);

  // Login handler
  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API_URL}/auth/login`, { email, password });
      if (res.data.success) {
        localStorage.setItem('fitzone_token', res.data.token);
        setToken(res.data.token);
        setUser(res.data.user);
        return { success: true };
      }
    } catch (err) {
      console.error('Login request failed:', err);
      return {
        success: false,
        message: err.response?.data?.message || 'Invalid credentials'
      };
    }
  };

  // Register handler
  const register = async (userData) => {
    try {
      const res = await axios.post(`${API_URL}/auth/register`, userData);
      if (res.data.success) {
        localStorage.setItem('fitzone_token', res.data.token);
        setToken(res.data.token);
        setUser(res.data.user);
        return { success: true };
      }
    } catch (err) {
      console.error('Registration failed:', err);
      return {
        success: false,
        message: err.response?.data?.message || 'Registration failed'
      };
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('fitzone_token');
    setToken(null);
    setUser(null);
    setProfile(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  // Update profile
  const updateProfile = async (profileData) => {
    try {
      const endpoint = user?.role === 'trainer' ? '/trainers/profile' : '/members/profile';
      const res = await axios.put(`${API_URL}${endpoint}`, profileData);
      if (res.data.success) {
        setProfile(res.data.member || res.data.trainer);
        return { success: true };
      }
    } catch (err) {
      console.error('Profile update failed:', err);
      return {
        success: false,
        message: err.response?.data?.message || 'Update failed'
      };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      token,
      loading,
      login,
      register,
      logout,
      updateProfile,
      loadUser,
      API_URL
    }}>
      {children}
    </AuthContext.Provider>
  );
};
