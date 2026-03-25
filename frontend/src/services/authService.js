import api from './api';
import axios from 'axios';
import { USER_SERVICE_URL } from '../utils/constants';

const shouldFallbackToUserService = (error) => !error?.response;

const directUserServiceRequest = (method, path, data) => {
	const token = localStorage.getItem('rb_token');
	return axios({
		method,
		url: `${USER_SERVICE_URL}${path}`,
		data,
		headers: token ? { Authorization: `Bearer ${token}` } : undefined,
		timeout: 10000
	});
};

export const loginUser = async (payload) => {
	try {
		return await api.post('/api/users/login', payload);
	} catch (error) {
		if (!shouldFallbackToUserService(error)) throw error;
		return directUserServiceRequest('post', '/api/users/login', payload);
	}
};

export const registerUser = async (payload) => {
	try {
		return await api.post('/api/users/register', payload);
	} catch (error) {
		if (!shouldFallbackToUserService(error)) throw error;
		return directUserServiceRequest('post', '/api/users/register', payload);
	}
};

export const getUserProfile = async (id) => {
	const path = id ? `/api/users/profile/${id}` : '/api/users/profile';
	try {
		return await api.get(path);
	} catch (error) {
		if (!shouldFallbackToUserService(error)) throw error;
		return directUserServiceRequest('get', path);
	}
};

export const updateUserProfile = async (payload) => {
	try {
		return await api.patch('/api/users/profile', payload);
	} catch (error) {
		if (!shouldFallbackToUserService(error)) throw error;
		return directUserServiceRequest('patch', '/api/users/profile', payload);
	}
};

export default {
	loginUser,
	registerUser,
	getUserProfile,
	updateUserProfile,
};
