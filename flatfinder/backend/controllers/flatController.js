const Flat = require('../models/Flat');
const Booking = require('../models/Booking');

const getAllFlats = async (req, res) => {
  try {
    const { city, minPrice, maxPrice, bedrooms, type, available } = req.query;
    const filter = {};

    if (city) filter.city = { $regex: city, $options: 'i' };
    if (bedrooms) filter.bedrooms = Number(bedrooms);
    if (type) filter.type = type;
    if (available !== undefined) filter.available = available === 'true';
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const flats = await Flat.find(filter)
      .populate('owner', 'name email phone')
      .sort('-createdAt');
    res.json(flats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getFlatById = async (req, res) => {
  try {
    const flat = await Flat.findById(req.params.id).populate('owner', 'name email phone');
    if (!flat) return res.status(404).json({ message: 'Flat not found' });
    res.json(flat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createFlat = async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      location,
      city,
      bedrooms,
      bathrooms,
      area,
      amenities,
      images,
      type,
      available
    } = req.body;

    if (!title || !description || !price || !location || !city || !bedrooms || !bathrooms || !area) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const flat = await Flat.create({
      title, description, price, location, city, bedrooms, bathrooms, area,
      amenities: amenities || [],
      images: images || [],
      type: type || 'apartment',
      available: available !== undefined ? Boolean(available) : true,
      owner: req.user._id
    });

    res.status(201).json(flat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateFlat = async (req, res) => {
  try {
    const flat = await Flat.findById(req.params.id);
    if (!flat) return res.status(404).json({ message: 'Flat not found' });

    if (flat.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this flat' });
    }

    const updated = await Flat.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteFlat = async (req, res) => {
  try {
    const flat = await Flat.findById(req.params.id);
    if (!flat) return res.status(404).json({ message: 'Flat not found' });

    if (flat.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this flat' });
    }

    await flat.deleteOne();
    res.json({ message: 'Flat deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createBooking = async (req, res) => {
  try {
    const { startDate, endDate, message } = req.body;
    const flat = await Flat.findById(req.params.id);

    if (!flat) return res.status(404).json({ message: 'Flat not found' });
    if (!flat.available) return res.status(400).json({ message: 'Flat is not available' });

    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    if (days <= 0) return res.status(400).json({ message: 'Invalid dates' });

    const totalPrice = flat.price * days;

    const booking = await Booking.create({
      flat: flat._id,
      user: req.user._id,
      startDate: start,
      endDate: end,
      totalPrice,
      message
    });

    await booking.populate('flat', 'title location price');
    await booking.populate('user', 'name email');
    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('flat', 'title location price city images')
      .sort('-createdAt');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('flat', 'title location price')
      .populate('user', 'name email')
      .sort('-createdAt');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    booking.status = req.body.status || booking.status;
    const updated = await booking.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyFlats = async (req, res) => {
  try {
    const flats = await Flat.find({ owner: req.user._id }).sort('-createdAt');
    res.json(flats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllFlats, getFlatById, createFlat, updateFlat, deleteFlat,
  createBooking, getUserBookings, getAllBookings, updateBookingStatus, getMyFlats
};
