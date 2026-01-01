import { createContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const AuthContext = createContext();

const API_URL = 'http://localhost:5000/api/v1/auth';

// Create an axios instance for better interception
const api = axios.create({
    baseURL: 'http://localhost:5000/api/v1',
});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const logout = useCallback(() => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        delete api.defaults.headers.common['Authorization'];
        setUser(null);
        toast.info('Session expired or logged out');
    }, []);

    // Set up interceptors for token refresh
    useEffect(() => {
        const interceptor = api.interceptors.response.use(
            (response) => response,
            async (error) => {
                const originalRequest = error.config;

                // If error is 401 and not already retried
                if (error.response?.status === 401 && !originalRequest._retry) {
                    originalRequest._retry = true;

                    const refreshToken = localStorage.getItem('refreshToken');
                    if (refreshToken) {
                        try {
                            const res = await axios.post(`${API_URL}/refresh`, { refreshToken });
                            const { accessToken, refreshToken: newRefreshToken } = res.data;

                            localStorage.setItem('accessToken', accessToken);
                            localStorage.setItem('refreshToken', newRefreshToken);

                            api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
                            originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;

                            return api(originalRequest);
                        } catch (refreshError) {
                            logout();
                            return Promise.reject(refreshError);
                        }
                    }
                }
                return Promise.reject(error);
            }
        );

        return () => api.interceptors.response.eject(interceptor);
    }, [logout]);

    useEffect(() => {
        checkUserLoggedIn();
    }, []);

    const checkUserLoggedIn = async () => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            try {
                const res = await api.get('/auth/me');
                setUser(res.data.data);
            } catch (error) {
                // Interceptor might handle this, but for initial check:
                if (error.response?.status === 401) {
                    // Token might be refreshable, let interceptor logic run or handle if needed
                } else {
                    logout();
                }
            }
        }
        setLoading(false);
    };

    const register = async (userData) => {
        try {
            const res = await axios.post(`${API_URL}/register`, userData);
            const { accessToken, refreshToken, user: loggedInUser } = res.data;

            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
            api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
            setUser(loggedInUser);

            toast.success('Registration successful!');
            return true;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Registration failed');
            return false;
        }
    };

    const login = async (userData) => {
        try {
            const res = await axios.post(`${API_URL}/login`, userData);
            const { accessToken, refreshToken, user: loggedInUser } = res.data;

            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
            api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
            setUser(loggedInUser);

            toast.success('Login successful!');
            return true;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Login failed');
            return false;
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, register, login, logout, api }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
