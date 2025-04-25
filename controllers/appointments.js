const Appointment = require('../models/Appointment')
const Hotel = require('../models/Hotel')

//@desc     Get all appointment
//@route    GET /api/v1/appointment
//@access   Public
exports.getAppointments = async (req,res,next)=>{
    let query = Appointment.find().populate({
        path:'hotel',
        select:'name province tel'
    })
    if(req.user.role !== 'admin') query = query.find({user:req.user.id})
    if(req.params.hotelId) query = query.find({hotel:req.params.hotelId})

    try {
        const appointments = await query

        res.status(200).json({
            success:true,
            count: appointments.length,
            data:appointments
        })
    } catch(err) {
        res.status(400).json({
            success:false,
            message:"Cannot find Appointment",
            err
        })
    }
}

exports.getAppointment = async (req,res,next)=>{
    try {
        const appointment = await Appointment.findById(req.params.id).populate({
            path:'hotel',
            select:'name description tel'
        })

        if(!appointment) {
            return res.status(404).json({
                success:false,
                msg:`No appointment with the id of ${req.params.id}`
            })
        }

        res.status(200).json({
            success:true,
            data:appointment
        })
    } catch(error) {
        console.log(error)
        return res.status(500).json({
            success:false,
            msg:'Error: Cannot find appointment'
        })
    }
}

//@desc Add appointment
//@route POST /api/v1/hotels/:hotelId/appointment
//@access Private
exports.addAppointment = async (req,res,next) => {
    try {
        if(!req.body.user) req.body.user = req.user.id
        else if(req.body.user !== req.user.id && req.user.role!=='admin') {
            return res.status(400).json({
                success:false,
                message:`The user with role ${req.user.role} not have authorize to make appointment for other`
            })
        }

        const existedAppointments = await Appointment.find({user:req.body.user})

        if(existedAppointments.length>=3 && req.user.role!=='admin') {
            return res.status(400).json({
                success:false,
                msg:`The user with ID ${req.body.user} have already made 3 appointments`
            })
        }

        const checkIn = new Date(req.body.checkIn);
        const checkOut = new Date(req.body.checkOut);
    
        const nights = (checkOut - checkIn) / (1000 * 60 * 60 * 24);
        
        if (isNaN(nights)) {
            return res.status(400).json({
              success: false,
              msg: 'Invalid date. Please fill check-in date and check-out.'
            });
        }

        if (nights <= 0) {
            return res.status(400).json({
              success: false,
              msg: 'Invalid date. Please make sure that check-in date is before check-out date.'
            });
        }

        if (isNaN(nights) || nights <= 0 || nights > 3) {
          return res.status(400).json({
            success: false,
            msg: 'Invalid date range. You can book up to 3 nights only.'
          });
        }

        req.body.hotel = req.params.hotelId
        const hotel = await Hotel.findById(req.params.hotelId)

        if(!hotel) {
            return res.status(404).json({
                success:false,
                msg:`No Hotel with the id of ${req.params.hotelId}`
            })
        }

        let appointment = await Appointment.create(req.body)

        appointment = await Appointment.findById(appointment._id).populate({
            path:'hotel',
            select:'name province tel'
        })

        return res.status(200).json({
            success:true,
            data:appointment
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({success:false,msg:'Cannot create Appointment'})
    }
}

//@desc Update appointment
//@route PUT /api/v1/appointment/:id
//@access Private
exports.updateAppointment = async (req, res, next) => {
    try {
      let appointment = await Appointment.findById(req.params.id);
  
      if (!appointment) {
        return res.status(404).json({
          success: false,
          msg: `No appointment with the ID of ${req.params.id}`
        });
      }
  
      if (appointment.user.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(401).json({
          success: false,
          msg: `User ${req.user.id} is not authorized to update this appointment`
        });
      }
  
      // 👇 ใช้ .set() แล้ว save() เพื่อให้ schema validator ทำงานได้เต็มที่
      appointment.set(req.body);
      await appointment.save();
  
      return res.status(200).json({
        success: true,
        data: appointment
      });
    } catch (err) {
      console.error('[ERROR] updateAppointment:', err.message);
      return res.status(500).json({
        success: false,
        msg: err.message || 'Cannot update appointment'
      });
    }
  };
  

//@desc Delete appointment
//@route DELETE /api/v1/appointment/:id
//@access Private
exports.deleteAppointment = async (req,res,next) => {
    try{
        let appointment = await Appointment.findById(req.params.id)

        if(!appointment) {
            return res.status(404).json({
                success:false,
                msg:`No appointment with id ${req.params.id}`
            })
        }

        if(appointment.user.toString()!==req.user.id && req.user.role!=='admin') {
            return res.status(401).json({
                success:false,
                msg:`User ${req.user.id} is not authorized to delete this appointment`
            })
        }

        await appointment.deleteOne()

        return res.status(200).json({
            success:true,
            data:{}
        })
    } catch (err) {
        console.log(err)
        return res.status(500).json({
            success:false,
            msg:'Cannot delete appointment'
        })
    }
}