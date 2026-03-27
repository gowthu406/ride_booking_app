module.exports = {
  services: {
    user: process.env.USER_SERVICE_URL || 'http://user-service:4001',
    ride: process.env.RIDE_SERVICE_URL || 'http://ride-service:4002',
    location: process.env.LOCATION_SERVICE_URL || 'http://location-service:4003',
    payment: process.env.PAYMENT_SERVICE_URL || 'http://payment-service:4004',
    notification: process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:4005'
  }
};
