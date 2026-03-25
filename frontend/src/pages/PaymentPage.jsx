import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CreditCard,
  MapPin,
  Navigation,
  Zap,
  Lock,
  Wallet,
  Landmark,
  Smartphone,
  CheckCircle2,
  Loader2,
  Clock3
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Button, Card } from '../components/UI';
import paymentService from '../services/paymentService';
import rideService from '../services/rideService';

const PAYMENT_METHODS = [
  {
    id: 'upi',
    label: 'UPI',
    subtitle: 'Google Pay, PhonePe, Paytm',
    icon: Smartphone
  },
  {
    id: 'card',
    label: 'Credit/Debit Card',
    subtitle: 'Visa, Mastercard, RuPay',
    icon: CreditCard
  },
  {
    id: 'cash',
    label: 'Cash',
    subtitle: 'Pay driver at pickup',
    icon: Wallet
  }
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const PaymentPage = () => {
  const navigate = useNavigate();

  const pendingRide = useMemo(() => {
    const raw = localStorage.getItem('pending_ride');
    if (!raw) return null;

    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }, []);

  const fareDetails = useMemo(() => {
    const baseFare = Number(pendingRide?.fareBreakdown?.baseFare || 0);
    const distanceFare = Number(pendingRide?.fareBreakdown?.distanceFare || 0);
    const surgeMultiplier = Number(pendingRide?.fareBreakdown?.surgeMultiplier || 1);
    const subtotal = baseFare + distanceFare;
    const surgeAmount = Math.max(0, Math.round(subtotal * Math.max(0, surgeMultiplier - 1)));
    const totalFare = Number(pendingRide?.fareEstimate || pendingRide?.fare || subtotal + surgeAmount || 0);

    return {
      baseFare,
      distanceFare,
      surgeMultiplier,
      surgeAmount,
      totalFare
    };
  }, [pendingRide]);

  const estimatedArrival = useMemo(() => {
    const etaMinutes = Math.max(8, Math.round((pendingRide?.distance || 0) * 2.5));
    const etaTime = new Date(Date.now() + etaMinutes * 60 * 1000);

    return {
      etaMinutes,
      etaLabel: etaTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  }, [pendingRide]);

  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleConfirmPay = async () => {
    if (!pendingRide) {
      toast.error('Ride details are missing. Please book again.');
      navigate('/book-ride');
      return;
    }

    setIsProcessing(true);
    setPaymentError('');
    setSuccessMessage('');

    try {
      const response = await paymentService.createPaymentOrder({
        amount: fareDetails.totalFare,
        currency: 'INR',
        paymentMethod: selectedMethod
      });

      const orderData = response.data?.order || response.data;

      // Keep a realistic processing delay for better UX.
      await wait(2400);

      const verification = await paymentService.verifyPayment({
        orderId: orderData.id,
        paymentId: `pay_${Date.now()}`,
        signature: 'mock_signature',
        paymentMethod: selectedMethod
      });

      const paymentData = verification.data?.payment || verification.data;
      if (!paymentData || paymentData.status !== 'paid') {
        throw new Error('Payment verification failed');
      }

      const ridePayload = {
        ...pendingRide,
        paymentMethod: selectedMethod,
        paymentStatus: 'paid',
        paymentId: paymentData.paymentId || orderData.id || `pay_${Date.now()}`,
        status: 'requested'
      };

      const createRideResponse = await rideService.createRide(ridePayload);
      const ride = createRideResponse.data?.ride || createRideResponse.data;

      localStorage.setItem('active_ride', JSON.stringify(ride));
      localStorage.removeItem('pending_ride');

      setSuccessMessage('Payment successful. Driver search started. Redirecting to live status...');
      toast.success('Ride booked successfully');

      setTimeout(() => {
        navigate('/ride-status');
      }, 1200);
    } catch (error) {
      const statusCode = error?.response?.status;
      const requestUrl = error?.config?.url || '';
      let message = error?.response?.data?.message || error?.message || 'Payment failed. Please retry.';

      if (statusCode === 504 && requestUrl.includes('/api/payments')) {
        message = 'Payment service is temporarily unavailable. Please try again in a moment.';
      }

      if (statusCode === 504 && requestUrl.includes('/api/rides')) {
        message = 'Ride service is temporarily unavailable. Payment may be successful. Please retry status check in a moment.';
      }

      if (statusCode === 401 && requestUrl.includes('/api/rides')) {
        message = 'Your session expired. Please log in again before confirming payment.';
      }

      setPaymentError(message);
      toast.error(message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!pendingRide) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Card className="text-center py-12 max-w-sm">
          <CreditCard className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">No Pending Payment</h2>
          <p className="text-slate-600 mb-4">Book a ride first to continue to payment.</p>
          <Button onClick={() => navigate('/book-ride')}>Book Ride</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-emerald-50/30 to-slate-100 px-4 py-8 sm:py-12">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.2em] text-emerald-700 font-semibold mb-2">Secure Checkout</p>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-2">Pay & Confirm Ride</h1>
            <p className="text-slate-600">Your ride will be created only after payment succeeds.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <Card className="lg:col-span-3 p-5 sm:p-6 shadow-xl border border-slate-100 bg-white/90 backdrop-blur">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg text-slate-900">Ride Summary</h3>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 capitalize">
                  {pendingRide.vehicleType || 'mini'}
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <MapPin className="text-emerald-500 flex-shrink-0 mt-0.5" size={20} />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Pickup</p>
                    <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">{pendingRide.pickup}</p>
                  </div>
                </div>

                <div className="flex gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <Navigation className="text-blue-500 flex-shrink-0 mt-0.5" size={20} />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Drop</p>
                    <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">{pendingRide.drop}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <Zap className="text-orange-500 flex-shrink-0 mt-0.5" size={20} />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Distance</p>
                      <p className="text-sm font-semibold text-slate-900">{pendingRide.distance || 0} km</p>
                    </div>
                  </div>

                  <div className="flex gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <Clock3 className="text-violet-500 flex-shrink-0 mt-0.5" size={20} />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Estimated Arrival</p>
                      <p className="text-sm font-semibold text-slate-900">~{estimatedArrival.etaMinutes} min ({estimatedArrival.etaLabel})</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-sm font-semibold text-slate-900 mb-3">Fare Breakdown</p>
                <div className="space-y-2 text-sm text-slate-700">
                  <div className="flex items-center justify-between">
                    <span>Base fare</span>
                    <span>INR {fareDetails.baseFare}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Distance fare</span>
                    <span>INR {fareDetails.distanceFare}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Surge {fareDetails.surgeMultiplier > 1 ? `(x${fareDetails.surgeMultiplier})` : ''}</span>
                    <span>{fareDetails.surgeAmount > 0 ? `INR ${fareDetails.surgeAmount}` : 'INR 0'}</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-dashed border-slate-300 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800">Total Fare</span>
                  <span className="text-2xl font-extrabold text-emerald-600">INR {fareDetails.totalFare}</span>
                </div>
              </div>
            </Card>

            <Card className="lg:col-span-2 p-5 sm:p-6 shadow-xl border border-slate-100 bg-white/95 backdrop-blur h-fit">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-bold text-lg text-slate-900">Payment Method</h3>
                  <p className="text-sm text-slate-500">Choose how you want to pay</p>
                </div>
                <Landmark className="text-emerald-600" size={20} />
              </div>

              <div className="space-y-3 mb-5">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = method.icon;
                  const isSelected = selectedMethod === method.id;
                  return (
                    <motion.label
                      key={method.id}
                      whileHover={{ y: -1 }}
                      className={`block rounded-xl border-2 p-3 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50 shadow-md'
                          : 'border-slate-200 bg-white hover:border-emerald-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={isSelected}
                        onChange={() => setSelectedMethod(method.id)}
                        className="sr-only"
                      />
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${isSelected ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                          <Icon size={18} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900">{method.label}</p>
                          <p className="text-xs text-slate-500 truncate">{method.subtitle}</p>
                        </div>
                      </div>
                    </motion.label>
                  );
                })}
              </div>

              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 mb-4 flex items-start gap-2">
                <Lock size={16} className="text-emerald-700 mt-0.5" />
                <p className="text-xs text-emerald-800 font-medium">Payment is secured. Ride is created only after successful payment confirmation.</p>
              </div>

              {paymentError ? (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 mb-3">
                  <p className="text-sm text-red-700 font-medium">{paymentError}</p>
                </div>
              ) : null}

              {successMessage ? (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 mb-3 flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-700" />
                  <p className="text-sm text-emerald-700 font-medium">{successMessage}</p>
                </div>
              ) : null}

              <Button className="w-full" disabled={isProcessing} isLoading={false} onClick={handleConfirmPay}>
                {isProcessing ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <CreditCard size={18} />
                    Confirm & Pay INR {fareDetails.totalFare}
                  </>
                )}
              </Button>

              {isProcessing ? (
                <p className="text-xs text-slate-500 text-center mt-3">Please wait 2-3 seconds while we verify and confirm your payment...</p>
              ) : null}
            </Card>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Smartphone size={14} />
            <span>UPI</span>
            <span>•</span>
            <CreditCard size={14} />
            <span>Card</span>
            <span>•</span>
            <Wallet size={14} />
            <span>Cash</span>
          </div>

          <div className="mt-3 text-center text-[11px] text-slate-400">
            RideBooking Secure Payments · PCI-ready flow (mock verification in development)
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PaymentPage;
