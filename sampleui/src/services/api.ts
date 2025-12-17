// Import axios value normally
import axios from 'axios';
// Import all types/interfaces using 'import type'
import type { AxiosInstance, AxiosResponse, AxiosError } from 'axios'; 

// --- Configuration ---
const API_BASE_URL = 'http://localhost:5097/api'; 
const STORAGE_KEY = 'accessToken';
const ID_KEY = 'networkId';

// --- API Instance ---
const api: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// ⭐ Updated to handle both Token and NetworkId
export const setToken = (token: string, networkId: string): void => {
    localStorage.setItem(STORAGE_KEY, token);
    localStorage.setItem(ID_KEY, networkId);
};

export const clearToken = (): void => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ID_KEY);
};

// --- Interceptor Functions ---

// const getToken = (): string | null => localStorage.getItem(STORAGE_KEY);
// export const setToken = (token: string): void => localStorage.setItem(STORAGE_KEY, token);
// export const clearToken = (): void => localStorage.removeItem(STORAGE_KEY);

const handleLogin = async (): Promise<string | 'LOGIN_FAILED'> => {
    try {      

        const response = await axios.post(`${API_BASE_URL}/Auth/login`);
        const { token, networkId } = response.data;
        //const newToken = response.data.token;
        if (token) {
            setToken(token, networkId);
            return token;
        }
        return 'LOGIN_FAILED';
    } catch (error) {
        console.error('Silent login attempt failed:', error);
        return 'LOGIN_FAILED'; 
    }
};

// --- Request Interceptor ---
api.interceptors.request.use(
    // config => {
    //     const token = getToken();
    //     if (token && token !== 'LOGIN_FAILED') {
    //         config.headers.Authorization = `Bearer ${token}`;
    //     }
    //     return config;
    // },
    config => {
        const token = localStorage.getItem(STORAGE_KEY);
        if (token) config.headers.Authorization = `Bearer ${token}`;
        return config;
    },
    error => Promise.reject(error)
);

// --- Response Interceptor (Handles Automatic Token Refresh on 401) ---
api.interceptors.response.use(
    (response: AxiosResponse) => response, 
    async (error: AxiosError) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && originalRequest && !originalRequest.url?.includes('Auth/login')) {
            
            // @ts-ignore
            if (originalRequest._retry) {
                clearToken(); 
                return Promise.reject(error);
            }
            
            // @ts-ignore
            originalRequest._retry = true;

            const newToken = await handleLogin();
            
            if (newToken !== 'LOGIN_FAILED') {
                originalRequest.headers.Authorization = `Bearer ${newToken}`;
                console.log('Retrying original request with new token.');
                return api(originalRequest);
            }
            
            clearToken();
            return Promise.reject(error);
        }

        return Promise.reject(error);
    }
);

export default api;