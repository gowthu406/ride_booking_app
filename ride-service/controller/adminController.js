const Ride = require('../models/rideModel');

exports.getAllRides = async (req, res) => {
  try {
    const { status, userId, limit = 50, skip = 0, startDate, endDate } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (userId) {
      query.userId = userId;
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }

    const rides = await Ride.find(query)
      .limit(Number(limit))
      .skip(Number(skip))
      .sort({ createdAt: -1 });

    const totalCount = await Ride.countDocuments(query);

    res.json({
      success: true,
      rides,
      totalCount,
      limit: Number(limit),
      skip: Number(skip)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getRideById = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    
    if (!ride) {
      return res.status(404).json({ success: false, message: 'Ride not found' });
    }

    res.json({ success: true, ride });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.cancelRide = async (req, res) => {
  try {
    const { reason } = req.body;

    const ride = await Ride.findByIdAndUpdate(
      req.params.id,
      { 
        status: 'cancelled',
        cancelReason: reason || 'Admin cancelled',
        cancelledAt: new Date()
      },
      { new: true }
    );

    if (!ride) {
      return res.status(404).json({ success: false, message: 'Ride not found' });
    }

    res.json({ success: true, ride, message: 'Ride cancelled successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getRideStats = async (req, res) => {
  try {
    const totalRides = await Ride.countDocuments();
    const completedRides = await Ride.countDocuments({ status: 'completed' });
    const cancelledRides = await Ride.countDocuments({ status: 'cancelled' });
    const activeRides = await Ride.countDocuments({ 
      status: { $in: ['requested', 'driver_assigned', 'driver_arrived', 'in_progress'] }
    });

    // Calculate total revenue
    const revenueData = await Ride.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, totalRevenue: { $sum: '$fare' } } }
    ]);

    const totalRevenue = revenueData[0]?.totalRevenue || 0;

    res.json({
      success: true,
      stats: {
        totalRides,
        completedRides,
        cancelledRides,
        activeRides,
        totalRevenue
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getRidesByStatus = async (req, res) => {
  try {
    const statusCounts = await Ride.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      statusCounts
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
