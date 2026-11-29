import axiosInstance from './axiosConfig';

export const login = async (email, password) => {
    const response = await axiosInstance.post('/api/auth/login', {
        email,
        password,
    });
    return response.data;
};

export const register = async (email, password, role, tenantId) => {
    const response = await axiosInstance.post('/api/auth/register', {
        email,
        password,
        role,
        tenantId,
    });
    return response.data;
};