module.exports = {
  services: {
    user: process.env.USER_SERVICE_URL || 'http://localhost:4001',
    ride: process.env.RIDE_SERVICE_URL || 'http://localhost:4002',
    location: process.env.LOCATION_SERVICE_URL || 'http://localhost:4003',
    payment: process.env.PAYMENT_SERVICE_URL || 'http://localhost:4004',
    notification: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:4005'
  }
};
