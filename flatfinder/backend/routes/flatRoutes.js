const express = require('express');
const router = express.Router();
const {
  getAllFlats, getFlatById, createFlat, updateFlat, deleteFlat,
  createBooking, getUserBookings, getAllBookings, updateBookingStatus, getMyFlats
} = require('../controllers/flatController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/', getAllFlats);
router.get('/my-flats', protect, getMyFlats);
router.get('/bookings/my', protect, getUserBookings);
router.get('/bookings/all', protect, adminOnly, getAllBookings);
router.get('/:id', getFlatById);
router.post('/', protect, createFlat);
router.put('/:id', protect, updateFlat);
router.delete('/:id', protect, deleteFlat);
router.post('/:id/book', protect, createBooking);
router.put('/bookings/:bookingId/status', protect, adminOnly, updateBookingStatus);

module.exports = router;
