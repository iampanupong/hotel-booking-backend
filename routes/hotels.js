const express = require('express');
const { getHotels, createHotel, getHotel, updateHotel, deleteHotel, getHotelsByPriceRange } = require('../controllers/hotels');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router()
const appointmentRouter = require('./appointments');

router.use('/:hotelId/appointments',appointmentRouter)

router.route('/')
    .get(getHotels)
    .post(protect,authorize('admin'),createHotel)

router.route('/price')
    .get(getHotelsByPriceRange)

router.route('/:id')
    .get(getHotel)
    .put(protect,authorize('admin'),updateHotel)
    .delete(protect,authorize('admin'),deleteHotel)


module.exports = router;