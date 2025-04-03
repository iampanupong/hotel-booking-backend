const Hospital = require('../models/Hospital')
const Appointment = require('../models/Appointment')

//@desc Get all hospitals
//@route GET /api/v1/hospitals
//@access Public
exports.getHospitals = async (req,res)=>{
    console.log(req.query)
    const reqQuery = JSON.parse(JSON.stringify(req.query));
    const removeFields = ['select','sort','page','limit']
    removeFields.forEach(element => {
        delete reqQuery[element]
    });

    let queryStr = JSON.stringify(reqQuery)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g,match=>`$${match}`)
    let query = Hospital.find(JSON.parse(queryStr))

    if(req.query.select) {
        const fields = req.query.select.split(',').join(' ')
        query = query.select(fields)
    }

    if(req.query.sort) {
        const sortBy = req.query.sort.split(',').join(' ')
        query = query.sort(sortBy)
    } else query = query.sort('-createdAt')

    const page = parseInt(req.query.page,10)||1
    let limit = parseInt(req.query.limit)||25

    let cnt
    try{
        cnt = await query.clone().countDocuments()
    } catch(err) {
        res.status(400).json(err)
    }

    let pagination = {maxPage:Math.ceil(cnt/limit),limit}
    if(page>1) pagination.prev = page-1

    const startIdx = (page-1)*limit
    const endIdx = page*limit
    if (endIdx < cnt) pagination.next = page + 1;

    query = query.skip(startIdx).limit(limit)
    console.log(pagination)

    try {
        const hospitals = await query.populate('appointments')
        res.status(200).json({
            success : true,
            count : hospitals.length,
            pagination,
            data : hospitals
        })
    } catch(err) {
        res.status(400).json({success:false,err})
    }
}

//@desc Get single hospital
//@route GET /api/v1/hospitals/:id
//@access Public
exports.getHospital = async (req,res)=>{
    try {
        const hospital = await Hospital.findById(req.params.id).populate('appointments')

        if(!hospital) {
            return res.status(400).json({success:false,msg:'hospital not found'})
        }

        res.status(200).json({success:true,data:hospital})
    } catch(err) {
        res.status(400).json({success:false,msg:'fetch error'})
    }
}

//@desc Create a hospitals
//@route POST /api/v1/hospitals
//@access Private
exports.createHospital = async (req,res)=>{
    try {
        const hospital = await Hospital.create(req.body)
        res.status(201).json({success:true,data:hospital})
    } catch(err) {
        res.status(400).json({success:false})
    }
}

//@desc Update single hospital
//@route PUT /api/v1/hospitals/:id
//@access Private
exports.updateHospital = async (req,res)=>{
    try {
        const hospital = await Hospital.findByIdAndUpdate(req.params.id,req.body,{
            new:true,
            runValidators:true
        })

        if(!hospital) {
            return res.status(400).json({success:false})
        }

        res.status(200).json({success:true,data:hospital})
    } catch(err) {
        res.status(400).json({success:false})
    }
}

//@desc Delete a hospital
//@route DELETE /api/v1/hospitals/:id
//@access Private
exports.deleteHospital = async (req,res)=>{
    try {
        console.log(req.params.id)
        const hospital = await Hospital.findById(req.params.id)

        if(!hospital) {
            return res.status(400).json({success:false,msg:"can't find hospital"})
        }

        await Appointment.deleteMany({hospital:hospital._id})
        await Hospital.deleteOne({_id:hospital._id})

        res.status(200).json({success:true,data:{}})
    } catch(err) {
        res.status(400).json({success:false,msg:"can't get hospital"})
    }
}