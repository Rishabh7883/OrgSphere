import axiosInstance from './axiosConfig';

export const getAllUsers = async () => {
    const response = await axiosInstance.get('/api/users');
    return response.data;
};

export const createUser = async (data) => {
    const response = await axiosInstance.post('/api/users', data);
    return response.data;
};

export const updateUserStatus = async (id, status) => {
    const response = await axiosInstance.patch(`/api/users/${id}/status`, {
        status,
    });
    return response.data;
};

export const deleteUser = async (id) => {
    await axiosInstance.delete(`/api/users/${id}`);
};