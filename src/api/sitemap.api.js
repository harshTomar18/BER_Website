import { apiClient } from './client';

export const sitemapApi = {
  /**
   * Fetch all sitemap entries and indexing stats for admin management
   * @param {Object} params - e.g. { category: 'all', search: '' }
   */
  async getAdminSitemap(params = {}) {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'all') query.append('category', params.category);
    if (params.search) query.append('search', params.search);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return apiClient.get(`/api/v1/sitemap/admin${qs}`);
  },

  /**
   * Update priority, changefreq, isIncluded or title of a sitemap entry
   * @param {string} id
   * @param {Object} data
   */
  async updateEntry(id, data) {
    return apiClient.put(`/api/v1/sitemap/${id}`, data);
  },

  /**
   * Add a custom URL to the sitemap
   * @param {Object} data - { loc, title, priority, changefreq }
   */
  async createCustomEntry(data) {
    return apiClient.post('/api/v1/sitemap/custom', data);
  },

  /**
   * Delete a custom sitemap URL
   * @param {string} id
   */
  async deleteCustomEntry(id) {
    return apiClient.delete(`/api/v1/sitemap/${id}`);
  },

  /**
   * Trigger automatic synchronization with all blogs and services
   */
  async triggerSync() {
    return apiClient.post('/api/v1/sitemap/sync');
  },
};

export default sitemapApi;
