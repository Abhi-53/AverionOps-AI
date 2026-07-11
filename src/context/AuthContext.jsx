import React, { createContext, useContext, useState, useEffect } from 'react';
import authService, { setSessionExpiredCallback, getAccessToken } from '../services/authService';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  // Session expiry interceptor listener
  useEffect(() => {
    setSessionExpiredCallback(() => {
      setUser(null);
      setSessionExpired(true);
    });
  }, []);

  // Try to restore session on page mount
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const data = await authService.refreshSession();
        if (data && data.user) {
          setUser(data.user);
        }
      } catch (err) {
        console.log('No active session found on restore check.');
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  const login = async (email, password, role) => {
    setSessionExpired(false);
    const data = await authService.login(email, password, role);
    setUser(data.user);
    return data;
  };

  const register = async (registerData) => {
    return await authService.register(registerData);
  };

  const verifyOtp = async (email, otpCode) => {
    return await authService.verifyOtp(email, otpCode);
  };

  const resendOtp = async (email) => {
    return await authService.resendOtp(email);
  };

  const forgotPassword = async (email) => {
    return await authService.forgotPassword(email);
  };

  const verifyResetOtp = async (email, otpCode) => {
    return await authService.verifyResetOtp(email, otpCode);
  };

  const resetPassword = async (email, otpCode, password, confirmPassword) => {
    return await authService.resetPassword(email, otpCode, password, confirmPassword);
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const impersonate = async (employeeId) => {
    const data = await authService.impersonate(employeeId);
    setUser(data.user);
    return data;
  };

  const stopImpersonation = async () => {
    const data = await authService.stopImpersonation();
    setUser(data.user);
    return data;
  };

  const value = {
    user,
    accessToken: getAccessToken(),
    isAuthenticated: !!user,
    loading,
    sessionExpired,
    setSessionExpired,
    login,
    register,
    verifyOtp,
    resendOtp,
    forgotPassword,
    verifyResetOtp,
    resetPassword,
    logout,
    impersonate,
    stopImpersonation
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
