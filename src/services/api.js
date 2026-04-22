import axios from 'axios';

const getBaseURL = () => {
    const envUrl = import.meta.env.VITE_API_URL;
    if (import.meta.env.DEV) {
        return '';
    }
    return envUrl || '';
};

const api = axios.create({
    baseURL: getBaseURL(),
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
        const status = error.response?.status;
        const responseData = error.response?.data;

        if (!error.response) {
            return Promise.reject(
                new Error('Cannot reach the backend. Start the Flask server and make sure the backend database is available.'),
            );
        }

        const backendMessage =
            (typeof responseData === 'object' && (responseData?.message || responseData?.error)) ||
            (typeof responseData === 'string' && !responseData.trim().startsWith('<') ? responseData : '') ||
            error.message ||
            'Something went wrong. Please try again.';

        return Promise.reject(new Error(backendMessage));
    }
);


export default api;
