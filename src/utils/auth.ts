import { UserWithoutPassword } from '../types';

// Storage keys
const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const USER_KEY = 'currentUser';

// Token utilities
export const getAccessToken = (): string | null => {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const setAccessToken = (token: string): void => {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
};

export const removeAccessToken = (): void => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
};

export const getRefreshToken = (): string | null => {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
};

export const setRefreshToken = (token: string): void => {
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
};

export const removeRefreshToken = (): void => {
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

// User utilities
export const getUser = (): UserWithoutPassword | null => {
  try {
    const userStr = localStorage.getItem(USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    console.error('Error parsing user from localStorage:', error);
    return null;
  }
};

export const setUser = (user: UserWithoutPassword): void => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const removeUser = (): void => {
  localStorage.removeItem(USER_KEY);
};

// Token validation
export const isTokenExpired = (token: string): boolean => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return true; // Invalid token format
    }

    const payload = JSON.parse(atob(parts[1]));
    const currentTime = Math.floor(Date.now() / 1000);
    
    return payload.exp < currentTime;
  } catch (error) {
    console.error('Error checking token expiration:', error);
    return true; // If we can't decode, consider it expired
  }
};

export const isTokenValid = (token: string): boolean => {
  return !!(token && !isTokenExpired(token));
};

// Authentication state
export const isAuthenticated = (): boolean => {
  const token = getAccessToken();
  const user = getUser();
  
  return !!(token && user && isTokenValid(token));
};

// Clear all auth data
export const clearAuthData = (): void => {
  removeAccessToken();
  removeRefreshToken();
  removeUser();
};

// Set auth data
export const setAuthData = (accessToken: string, refreshToken: string, user: UserWithoutPassword): void => {
  setAccessToken(accessToken);
  setRefreshToken(refreshToken);
  setUser(user);
};

// Get token expiration time
export const getTokenExpirationTime = (token: string): number | null => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const payload = JSON.parse(atob(parts[1]));
    return payload.exp;
  } catch (error) {
    console.error('Error getting token expiration time:', error);
    return null;
  }
};

// Check if token expires soon (within minutes)
export const isTokenExpiringSoon = (token: string, minutes: number = 5): boolean => {
  const expTime = getTokenExpirationTime(token);
  if (!expTime) {
    return true; // If we can't get expiration, consider it expiring soon
  }

  const currentTime = Math.floor(Date.now() / 1000);
  const timeUntilExpiry = expTime - currentTime;
  const minutesUntilExpiry = timeUntilExpiry / 60;

  return minutesUntilExpiry <= minutes;
};
