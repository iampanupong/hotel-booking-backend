const mongoose = require('mongoose')

const AppointmentSchema = new mongoose.Schema({
    checkIn:{
        type: Date,
        required: [true, 'Please provide check-in date']
    },checkOut: {
        type: Date,
        required: [true, 'Please provide check-out date'],
        validate: {
          validator: function (val) {
            if (!this.checkIn) return false; // ถ้ายังไม่มี checkIn → ไม่ validate
            const diffTime = val - this.checkIn;
            const diffDays = diffTime / (1000 * 60 * 60 * 24);
            return diffDays > 0 && diffDays <= 3;
          },
          message: 'You can book up to 3 nights only'
        }
    },
    user:{
        type:mongoose.Schema.ObjectId,
        ref:'User',
        require:true
    },
    hotel:{
        type:mongoose.Schema.ObjectId,
        ref:'Hotel',
        require:true,
    },
    createdAt:{
        type:Date,
        default:Date.now()
    }
})

module.exports = mongoose.model('Appointment',AppointmentSchema)