import { apiClient } from './client';

export const scriptApi = {
  /**
   * Fetch active scripts for visitor pages
   */
  async getPublicScripts() {
    return apiClient.get('/api/v1/scripts/public');
  },

  /**
   * Fetch all scripts for admin manager
   * @param {Object} params - { placement: 'ALL', status: 'ALL', search: '' }
   */
  async getAdminScripts(params = {}) {
    const query = new URLSearchParams();
    if (params.placement && params.placement !== 'ALL') query.append('placement', params.placement);
    if (params.status && params.status !== 'ALL') query.append('status', params.status);
    if (params.search) query.append('search', params.search);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return apiClient.get(`/api/v1/scripts${qs}`);
  },

  /**
   * Create new tracking script
   * @param {Object} data
   */
  async createScript(data) {
    return apiClient.post('/api/v1/scripts', data);
  },

  /**
   * Update existing tracking script
   * @param {string} id
   * @param {Object} data
   */
  async updateScript(id, data) {
    return apiClient.put(`/api/v1/scripts/${id}`, data);
  },

  /**
   * Toggle script active state
   * @param {string} id
   */
  async toggleScript(id) {
    return apiClient.patch(`/api/v1/scripts/${id}/toggle`);
  },

  /**
   * Delete script
   * @param {string} id
   */
  async deleteScript(id) {
    return apiClient.delete(`/api/v1/scripts/${id}`);
  },
};

export default scriptApi;
