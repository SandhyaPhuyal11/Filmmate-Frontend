import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '', // Use env var for prod, let Vite proxy handle it locally
    withCredentials: true, // Important for session-based auth
    headers: {
        'Content-Type': 'application/json',
    }
});

// Extract meaningful error messages from backend JSON responses.
// Instead of "Request failed with status code 404", the caller will
// receive the actual backend message, e.g. "Email doesn't exist, register first!"
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const backendMessage =
            error.response?.data?.message ||
            error.response?.data?.error ||
            error.message ||
            'Something went wrong. Please try again.';
        return Promise.reject(new Error(backendMessage));
    }
);


export default api;
