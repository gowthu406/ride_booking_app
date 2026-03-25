const razorpayService = require('../services/razorpayService');

exports.createOrder = async (req, res) => {
  try {
    const order = await razorpayService.createOrder(req.body.amount || 0, req.body.currency || 'INR');
    res.status(201).json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const result = await razorpayService.verifyPayment(req.body || {});
    if (!result.success) {
      return res.status(400).json({ success: false, message: result.message || 'Payment verification failed' });
    }

    return res.json({ success: true, payment: result });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Unable to verify payment' });
  }
};
