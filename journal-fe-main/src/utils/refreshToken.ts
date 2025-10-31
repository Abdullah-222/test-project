// utils/refreshToken.ts
import axios from 'axios';
import { getRefreshToken, setTokens, clearTokens } from './tokenUtils';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export const refreshToken = async (): Promise<string> => {
  const refreshTokenValue = getRefreshToken();
  
  if (!refreshTokenValue) {
    throw new Error('No refresh token available');
  }

  try {
    const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
      refreshToken: refreshTokenValue,
    });

    const { accessToken, refreshToken: newRefreshToken } = response.data;
    
    setTokens(accessToken, newRefreshToken);
    
    return accessToken;
  } catch (error) {
    clearTokens();
    throw new Error('Failed to refresh token');
  }
};