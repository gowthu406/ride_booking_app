import api from './api';

export const createPaymentOrder = (payload) => api.post('/api/payments/create-order', payload);
export const verifyPayment = (payload) => api.post('/api/payments/verify', payload);

export default {
	createPaymentOrder,
	verifyPayment,
};
