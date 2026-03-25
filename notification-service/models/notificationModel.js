const notificationSchema = {
  userId: 'string',
  type: 'email',
  payload: 'object',
  status: 'queued'
};

module.exports = notificationSchema;
