/** أنواع الـauth كما هي في الـAPI بالظبط (ClinicDemo.Api/DTOs). */

export interface LoginRequest {
  username: string;
  password: string;
}

/** رد /auth/login و /auth/register: التوكن + اسم الدكتور. */
export interface AuthResponse {
  token: string;
  fullName: string;
}

/** رد /auth/me. */
export interface DoctorProfile {
  id: number;
  username: string;
  fullName: string;
}
