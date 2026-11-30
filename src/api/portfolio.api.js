import { apiClient } from './client';

export const portfolioApi = {
  /**
   * Fetch active portfolio projects for public showcase
   * @param {Object} params - e.g. { category: 'web' }
   */
  async getPublicPortfolio(params = {}) {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'all') {
      query.append('category', params.category);
    }
    const qs = query.toString() ? `?${query.toString()}` : '';
    return apiClient.get(`/api/v1/portfolio${qs}`);
  },

  /**
   * Fetch all portfolio projects for admin management
   * @param {Object} params - e.g. { search: '', category: 'all' }
   */
  async getAdminPortfolio(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.category && params.category !== 'all') query.append('category', params.category);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return apiClient.get(`/api/v1/portfolio/admin${qs}`);
  },

  /**
   * Get single project by ID
   * @param {string} id
   */
  async getPortfolioById(id) {
    return apiClient.get(`/api/v1/portfolio/${id}`);
  },

  /**
   * Create new project (Admin Only)
   * @param {Object} data
   */
  async createPortfolio(data) {
    return apiClient.post('/api/v1/portfolio', data);
  },

  /**
   * Update existing project (Admin Only)
   * @param {string} id
   * @param {Object} data
   */
  async updatePortfolio(id, data) {
    return apiClient.put(`/api/v1/portfolio/${id}`, data);
  },

  /**
   * Delete project (Admin Only)
   * @param {string} id
   */
  async deletePortfolio(id) {
    return apiClient.delete(`/api/v1/portfolio/${id}`);
  },

  /**
   * Upload Cover Image (Admin Only)
   * @param {FormData} formData
   */
  async uploadCoverImage(formData) {
    return apiClient.upload('/api/v1/portfolio/upload-image', formData);
  },
};

export default portfolioApi;
