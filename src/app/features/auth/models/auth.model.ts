export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  fullName: string;
}

export interface DoctorProfile {
  id: number;
  username: string;
  fullName: string;
}
