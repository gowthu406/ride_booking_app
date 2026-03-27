const Payment = require('../models/paymentModel');

exports.getAllPayments = async (req, res) => {
  try {
    const { limit = 50, skip = 0, userId, status } = req.query;

    let query = {};
    if (userId) query.userId = userId;
    if (status) query.status = status;

    const payments = await Payment.find(query)
      .limit(Number(limit))
      .skip(Number(skip))
      .sort({ createdAt: -1 });

    const totalCount = await Payment.countDocuments(query);

    res.json({
      success: true,
      payments,
      totalCount,
      limit: Number(limit),
      skip: Number(skip),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.refundPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    if (payment.status !== 'completed') {
      return res.status(400).json({ success: false, message: 'Only completed payments can be refunded' });
    }

    // Simulate refund logic
    payment.status = 'refunded';
    await payment.save();

    res.json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};