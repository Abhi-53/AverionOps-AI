import { apiRequest } from './authService';

const notificationService = {
  getNotifications: async () => {
    return await apiRequest('/api/notifications');
  },

  markAsRead: async (notificationId) => {
    return await apiRequest(`/api/notifications/${notificationId}/read`, {
      method: 'POST'
    });
  },

  markAllAsRead: async () => {
    return await apiRequest('/api/notifications/read-all', {
      method: 'POST'
    });
  }
};

export default notificationService;
