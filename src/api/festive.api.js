import { apiClient } from './client';

let publicFestivePromise = null;

export const festiveApi = {
  /**
   * Public: Get active Festive Theme config (shared in-flight cache)
   */
  async getPublicFestive() {
    if (!publicFestivePromise) {
      publicFestivePromise = apiClient.get('/api/v1/festive').catch((err) => {
        publicFestivePromise = null;
        throw err;
      });
    }
    return publicFestivePromise;
  },

  /**
   * Admin: Get Festive Theme config (Protected)
   */
  async getAdminFestive() {
    return apiClient.get('/api/v1/festive/admin');
  },

  /**
   * Admin: Update Festive Theme config (Protected)
   */
  async updateAdminFestive(data) {
    publicFestivePromise = null;
    return apiClient.put('/api/v1/festive/admin', data);
  },

  /**
   * Admin: Upload Festive image or video (Protected)
   */
  async uploadMedia(formData) {
    return apiClient.upload('/api/v1/festive/admin/upload-media', formData);
  },
};
