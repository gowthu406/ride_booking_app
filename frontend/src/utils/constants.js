export const API_GATEWAY_URL = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:4000';
export const USER_SERVICE_URL = import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:4001';
export const RIDE_SOCKET_URL = import.meta.env.VITE_RIDE_SOCKET_URL || 'http://localhost:4002';

export const APP_NAME = 'Ride Booking App';

export const RIDE_STATUS_ORDER = [
	'scheduled',
	'requested',
	'driver_assigned',
	'driver_arrived',
	'in_progress',
	'completed'
];

export const STATUS_LABELS = {
	scheduled: 'Scheduled',
	requested: 'Requested',
	driver_assigned: 'Driver Assigned',
	driver_arrived: 'Driver Arrived',
	in_progress: 'On Trip',
	completed: 'Completed'
};
