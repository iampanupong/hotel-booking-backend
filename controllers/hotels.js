const Hotel = require('../models/Hotel')
const Appointment = require('../models/Appointment')

//@desc Get all hotels
//@route GET /api/v1/hotels
//@access Public
exports.getHotels = async (req,res)=>{
    console.log(req.query)
    const reqQuery = JSON.parse(JSON.stringify(req.query));
    const removeFields = ['select','sort','page','limit']
    removeFields.forEach(element => {
        delete reqQuery[element]
    });

    let queryStr = JSON.stringify(reqQuery)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g,match=>`$${match}`)
    let query = Hotel.find(JSON.parse(queryStr))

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
        const hotels = await query.populate('appointments')
        res.status(200).json({
            success : true,
            count : hotels.length,
            pagination,
            data : hotels
        })
    } catch(err) {
        res.status(400).json({success:false,err})
    }
}

//@desc Get single hotel
//@route GET /api/v1/hotels/:id
//@access Public
exports.getHotel = async (req,res)=>{
    try {
        const hotel = await Hotel.findById(req.params.id).populate('appointments')

        if(!hotel) {
            return res.status(400).json({success:false,msg:'hotel not found'})
        }

        res.status(200).json({success:true,data:hotel})
    } catch(err) {
        res.status(400).json({success:false,msg:'fetch error'})
    }
}

//@desc Create a hotels
//@route POST /api/v1/hotels
//@access Private
exports.createHotel = async (req,res)=>{
    try {
        const hotel = await Hotel.create(req.body)
        res.status(201).json({success:true,data:hotel})
    } catch(err) {
        res.status(400).json({success:false})
    }
}

//@desc Update single hotel
//@route PUT /api/v1/hotels/:id
//@access Private
exports.updateHotel = async (req,res)=>{
    try {
        const allowedUpdates = ['tel', 'price'];
        const filteredBody = {};
        for (let key in req.body) {
            if (allowedUpdates.includes(key)) {
                filteredBody[key] = req.body[key];
            } else {
                return res.status(400).json({success:false,msg:`${key} is not allowed`})
            }
        }
        
        //
        const hotel = await Hotel.findByIdAndUpdate(req.params.id,filteredBody,{
            new:true,
            runValidators:true
        })

        if(!hotel) {
            return res.status(404).json({success:false, msg:"can not find hotel"})
        }

        res.status(200).json({success:true,data:hotel})
    } catch(err) {
        res.status(400).json({success:false, msg:err.message})
    }
}

//@desc Delete a hotel
//@route DELETE /api/v1/hotels/:id
//@access Private
exports.deleteHotel = async (req,res)=>{
    try {
        console.log(req.params.id)
        const hotel = await Hotel.findById(req.params.id)

        if(!hotel) {
            return res.status(400).json({success:false,msg:"can't find hotel"})
        }

        await Appointment.deleteMany({hotel:hotel._id})
        await Hotel.deleteOne({_id:hotel._id})

        res.status(200).json({success:true,data:{}})
    } catch(err) {
        res.status(400).json({success:false,msg:"can't get hotel"})
    }
}

//@desc Get all hotels by price range
//@route GET /api/v1/hotels/price
//@access Public
exports.getHotelsByPriceRange = async (req, res) => {
    try {
        const min = parseFloat(req.query.min) || 0;
        const max = parseFloat(req.query.max) || Number.MAX_SAFE_INTEGER;

        const hotels = await Hotel.find({
            price: { $gte: min, $lte: max }
        });

        res.status(200).json({
            success: true,
            count: hotels.length,
            data: hotels
        });
    } catch (err) {
        console.log(err.message)
        res.status(500).json({
            success: false,
            error: "Server Error"
        });
    }
};