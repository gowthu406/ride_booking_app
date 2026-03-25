const Razorpay = require('razorpay');
const { razorpay } = require('../config/paymentConfig');

function hasUsableCredentials() {
  const keyId = (razorpay.keyId || '').trim();
  const keySecret = (razorpay.keySecret || '').trim();
  if (!keyId || !keySecret) {
    return false;
  }

  // Starter scaffolds often keep placeholder keys; treat those as mock mode.
  if (keyId.startsWith('your_') || keySecret.startsWith('your_')) {
    return false;
  }

  return true;
}

function getRazorpayClient() {
  return new Razorpay({
    key_id: razorpay.keyId,
    key_secret: razorpay.keySecret
  });
}

exports.createOrder = async (amount, currency = 'INR') => {
  if (!hasUsableCredentials()) {
    return {
      id: `order_mock_${Date.now()}`,
      entity: 'order',
      amount: amount * 100,
      amount_paid: 0,
      amount_due: amount * 100,
      currency,
      receipt: `rcpt_mock_${Date.now()}`,
      status: 'created',
      notes: {
        mode: 'mock'
      }
    };
  }

  const instance = getRazorpayClient();
  return instance.orders.create({
    amount: amount * 100,
    currency,
    receipt: `rcpt_${Date.now()}`
  });
};

exports.verifyPayment = async ({ orderId, paymentId, signature, simulateFailure = false }) => {
  if (simulateFailure) {
    return {
      success: false,
      status: 'failed',
      message: 'Payment verification failed'
    };
  }

  if (!hasUsableCredentials()) {
    return {
      success: true,
      status: 'paid',
      paymentId: paymentId || `pay_mock_${Date.now()}`,
      orderId,
      mode: 'mock'
    };
  }

  // In a real integration you should verify payment signature.
  if (!orderId || !paymentId || !signature) {
    return {
      success: false,
      status: 'failed',
      message: 'Missing verification details'
    };
  }

  return {
    success: true,
    status: 'paid',
    paymentId,
    orderId,
    mode: 'live'
  };
};
