// services/authService.ts
import { post } from '../utils/api';
import { setTokens, setUserData, clearTokens, type UserData } from '../utils/tokenUtils';
import { type SignupFormData } from '../schemas/SignupSchema';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: UserData;
  accessToken: string;
  refreshToken: string;
  message?: string;
}

export interface SignupResponse {
  user: UserData;
  accessToken: string;
  refreshToken: string;
  message?: string;
}

export const authService = {
  // Signup
  signup: async (formData: SignupFormData): Promise<SignupResponse> => {
    try {
      const response = await post<SignupResponse>('/auth/register', {
        data: formData,
        withAuth: false,
      });

      // Store tokens and user data
      setTokens(response.accessToken, response.refreshToken);
      setUserData(response.user);

      return response;
    } catch (error) {
      throw error;
    }
  },

  // Login
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    try {
      const response = await post<AuthResponse>('/auth/login', {
        data: credentials,
        withAuth: false,
      });

      // Store tokens and user data
      setTokens(response.accessToken, response.refreshToken);
      setUserData(response.user);

      return response;
    } catch (error) {
      throw error;
    }
  },

  // Logout
  logout: async (): Promise<void> => {
      clearTokens();
      window.location.href = '/login';
  }
};