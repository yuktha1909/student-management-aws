// Every call to the backend goes through this file.

export class ApiError extends Error {
  constructor(message, status, fieldErrors) {
    super(message);
    this.status = status; // 0 means the server could not be reached
    this.fieldErrors = fieldErrors;
  }
}

async function request(method, path, body) {
  let response;
  try {
    // The browser attaches the HttpOnly login cookie by itself.
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
  }

  // Some responses have no JSON, such as logout or a proxy error page.
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.message ?? 'The server is unavailable. Please try again shortly.';
    throw new ApiError(message, response.status, data?.errors);
  }
  return data;
}

export const register = (details) => request('POST', '/auth/register', details);
export const login = (details) => request('POST', '/auth/login', details);
export const forgotPassword = (email) => request('POST', '/auth/forgot-password', { email });
export const resetPassword = (token, password) =>
  request('POST', '/auth/reset-password', { token, password });
export const logout = () => request('POST', '/auth/logout');
export const createProfile = (details) => request('POST', '/profile', details);
export const updateProfile = (details) => request('PUT', '/profile', details);
export const getProfile = async () => (await request('GET', '/profile')).profile;
export const getCareerInterests = async () =>
  (await request('GET', '/career-interests')).careerInterests;
