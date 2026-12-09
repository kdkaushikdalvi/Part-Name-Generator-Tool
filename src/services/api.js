import axios from 'axios'

/** Base URL: Vite proxies /api to JSON Server (see vite.config.js). */
const baseURL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || '/api'

export const api = axios.create({ baseURL, timeout: 15000 })

/** Normalises axios errors into a readable message. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback
  if (error.response?.data?.message) return error.response.data.message
  if (error.response?.status === 404) return 'The requested record was not found.'
  if (error.response?.status === 409) return 'A record with the same value already exists.'
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond.'
  if (error.message === 'Network Error' || error.code === 'ERR_NETWORK')
    return 'Cannot reach the API server. Make sure JSON Server is running (npm run server).'
  return error.message || fallback
}

/** Generic CRUD service for a JSON Server collection. */
export function createCrudService(resource) {
  return {
    list: (params) => api.get(`/${resource}`, { params }).then((r) => r.data),
    get: (id) => api.get(`/${resource}/${id}`).then((r) => r.data),
    create: (data) => api.post(`/${resource}`, data).then((r) => r.data),
    update: (id, data) => api.put(`/${resource}/${id}`, data).then((r) => r.data),
    patch: (id, data) => api.patch(`/${resource}/${id}`, data).then((r) => r.data),
    remove: (id) => api.delete(`/${resource}/${id}`).then((r) => r.data),
  }
}

export const materialTypesApi = createCrudService('materialTypes')
export const propertyConfigurationsApi = createCrudService('propertyConfigurations')
export const propertyValuesApi = createCrudService('propertyValues')
export const materialGroupsApi = createCrudService('materialGroups')
export const materialSubGroupsApi = createCrudService('materialSubGroups')
export const uomsApi = createCrudService('uoms')
export const partsApi = createCrudService('parts')
export const approvalHistoryApi = createCrudService('approvalHistory')
export const usersApi = createCrudService('users')

/** `settings` is a singular JSON Server resource. */
export const settingsApi = {
  get: () => api.get('/settings').then((r) => r.data),
  update: (data) => api.put('/settings', data).then((r) => r.data),
}
