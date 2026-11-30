import { apiClient } from './client';

export const seoApi = {
  /**
   * Fetch all configured SEO records
   */
  async getAllSeo() {
    return apiClient.get('/api/v1/seo');
  },

  /**
   * Fetch SEO metadata for a specific page by pageKey (e.g. 'home', 'about', 'services')
   * @param {string} pageKey
   */
  async getSeoByPage(pageKey) {
    return apiClient.get(`/api/v1/seo/${encodeURIComponent(pageKey)}`);
  },

  /**
   * Update SEO metadata for a page (Protected)
   * @param {string} pageKey
   * @param {Object} data
   */
  async updateSeo(pageKey, data) {
    return apiClient.put(`/api/v1/seo/${encodeURIComponent(pageKey)}`, data);
  },

  /**
   * Upload Social Share OG Image (Protected)
   * @param {FormData} formData
   */
  async uploadImage(formData) {
    return apiClient.upload('/api/v1/seo/upload-image', formData);
  },
};

export default seoApi;
