import api from './api';

export const createRide = (payload) => api.post('/api/rides/create', payload);
export const getRideStatus = (rideId) => api.get(`/api/rides/${rideId}`);
export const updateRideStatus = (rideId, status) =>
	api.patch(`/api/rides/${rideId}/status`, { status });
export const getRideHistory = (userId) =>
	userId ? api.get(`/api/rides/history/${userId}`) : api.get('/api/rides/history');
export const getScheduledRides = (userId) =>
	userId ? api.get(`/api/rides/scheduled/${userId}`) : api.get('/api/rides/scheduled');
export const rateRide = (rideId, payload) => api.post(`/api/rides/${rideId}/rating`, payload);

export default {
	createRide,
	getRideStatus,
	updateRideStatus,
	getRideHistory,
	getScheduledRides,
	rateRide,
};
