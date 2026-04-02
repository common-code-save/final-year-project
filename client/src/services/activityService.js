import { api } from './api'

const activityService = {
  getRecentActivities: async (limit = 10) => {
    const response = await api.get('/activities', { params: { limit } })
    return response.data
  }
}

export default activityService
