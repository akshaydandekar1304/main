// Same-origin API paths. The Angular development proxy forwards /api to FastAPI.
const API_BASE_URL = '/api/v1';

// Authentication
const AUTH_URL = API_BASE_URL + '/auth';
export const USER_LOGIN_URL = AUTH_URL + '/login';
export const USER_REGISTER_URL = AUTH_URL + '/register';
export const FORGOT_PASSWORD_URL = AUTH_URL + '/forgot-password';
export const RESET_PASSWORD_URL = AUTH_URL + '/reset-password';
export const CURRENT_USER_URL = AUTH_URL + '/me';

// Courses
export const COURSES_URL = API_BASE_URL + '/courses';
export const MY_CREATED_COURSES_URL = COURSES_URL + '/mine/created';
export const MY_ENROLLMENTS_URL = API_BASE_URL + '/enrollments/mine';

export function courseByIdUrl(id: number): string {
  return `${COURSES_URL}/${id}`;
}
