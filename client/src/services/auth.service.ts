import apiClient from '@/lib/api';

export interface SignupRequestOtpData {
  fullName: string;
  phone: string;
}

export interface SignupVerifyOtpData {
  fullName: string;
  phone: string;
  otp: string;
  pin: string;
}

export interface SigninRequestOtpData {
  phone: string;
}

export interface SigninVerifyOtpData {
  phone: string;
  otp: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: any;
}

export interface UserProfile {
  id: string;
  fullName: string;
  phone: string;
  role?: string;
  upiId: Array<{
    id: string;
    upiId: string;
    isPrimary: boolean;
  }>;
}

// Signup endpoints
export const signupRequestOtp = async (data: SignupRequestOtpData): Promise<AuthResponse> => {
  const response = await apiClient.post('/auth/signUp/request-otp', data);
  return response.data;
};

export const signupVerifyOtp = async (data: SignupVerifyOtpData): Promise<AuthResponse> => {
  const response = await apiClient.post('/auth/signUp/verify-otp', data);
  if (response.data.success && response.data.data) {
    // Store user data and token
    localStorage.setItem('user', JSON.stringify(response.data.data));
    const token = response.data.token || 'mock-token-' + response.data.data.id;
    localStorage.setItem('authToken', token);
    localStorage.setItem('phone', data.phone);
  }
  return response.data;
};

// Signin endpoints
export const signinRequestOtp = async (data: SigninRequestOtpData): Promise<AuthResponse> => {
  const response = await apiClient.post('/auth/signIn/request-otp', data);
  return response.data;
};

export const signinVerifyOtp = async (data: SigninVerifyOtpData): Promise<AuthResponse> => {
  const response = await apiClient.post('/auth/signIn/verify-otp', data);
  if (response.data.success && response.data.data) {
    // Store user data and token
    localStorage.setItem('user', JSON.stringify(response.data.data));
    const token = response.data.token || 'mock-token-' + response.data.data.id;
    localStorage.setItem('authToken', token);
    localStorage.setItem('phone', data.phone);
  }
  return response.data;
};

// Logout
export const logout = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
  localStorage.removeItem('phone');
};

// Get user profile
export const getUserProfile = async (): Promise<UserProfile> => {
  const response = await apiClient.get('/auth/profile');
  return response.data.data;
};
