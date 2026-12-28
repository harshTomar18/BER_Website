import { apiClient } from './client';

export const userApi = {
  async getMeta() {
    return apiClient.get('/api/v1/users/meta');
  },
  async getUsers() {
    return apiClient.get('/api/v1/users');
  },
  async createUser(payload) {
    return apiClient.post('/api/v1/users', payload);
  },
  async updateUser(id, payload) {
    return apiClient.put(`/api/v1/users/${id}`, payload);
  },
  async deleteUser(id) {
    return apiClient.delete(`/api/v1/users/${id}`);
  },
};
