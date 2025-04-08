const express = require('express')
const { getUsers, updateUser, getUser } = require('../controllers/users')
const { protect, authorize } = require('../middleware/auth')
const router = express.Router()

router.route('/')
    .get(protect,authorize('admin'),getUsers)
router.route('/:id')
    .get(protect,authorize('admin'),getUser)
    .post(protect,authorize('admin','user'),updateUser)

module.exports = router