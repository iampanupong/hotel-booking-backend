const mongoose = require('mongoose')

const HotelSchema = new mongoose.Schema({
    name:{
        type:String,
        required:[true,'Please add a name'],
        unique:true,
        trim:true,
        maxlength:[50,'Name can not be more than 50 characters']
    },
    address:{
        type:String,
        required:[true,'Please add an address']
    },
    district:{
        type:String,
        required:[true,'Please add a district']
    },
    province:{
        type:String,
        required:[true,'Please add a province']
    },
    postalcode:{
        type:String,
        required:[true,'Please add a postalcode'],
        maxlength:[5,'Postal Code can not be more than 5 digits']
    },
    tel:{
        type:String
    },
    price:{
        type:Number,
        required:[true,'Please add a price'],
        min:[0,'Price can not be less than 0'],
    }
},{
    toJSON:{virtuals:true},
    toObject:{virtuals:true}
})

HotelSchema.virtual('appointments',{
    ref:'Appointment',
    localField:'_id',
    foreignField:'hotel',
    justOne:false
})

module.exports = mongoose.model('Hotel',HotelSchema)