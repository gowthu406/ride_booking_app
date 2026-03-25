const emailService = require('../services/emailService');

exports.sendEmail = async (req, res) => {
  const result = await emailService.sendMail(req.body);
  res.json({ success: true, result });
};
