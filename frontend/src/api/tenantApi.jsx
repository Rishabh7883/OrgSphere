import axiosInstance from './axiosConfig';

export const getAllTenants = async () => {
    const response = await axiosInstance.get('/api/tenants');
    return response.data;
};

export const createTenant = async (data) => {
    const response = await axiosInstance.post('/api/tenants', data);
    return response.data;
};

export const updateTenantStatus = async (id, status) => {
    const response = await axiosInstance.patch(`/api/tenants/${id}/status`, {
        status,
    });
    return response.data;
};

export const deleteTenant = async (id) => {
    await axiosInstance.delete(`/api/tenants/${id}`);
};