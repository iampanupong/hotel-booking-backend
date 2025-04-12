const User = require('../models/User')

//@desc Get all users
//@route GET /api/v1/userss
//@access Private
exports.getUsers = async (req,res)=>{
    console.log(req.query)
    const reqQuery = JSON.parse(JSON.stringify(req.query));
    const removeFields = ['select','sort','page','limit']
    removeFields.forEach(element => {
        delete reqQuery[element]
    });

    let queryStr = JSON.stringify(reqQuery)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g,match=>`$${match}`)
    let query = User.find(JSON.parse(queryStr))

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
        const users = await query
        res.status(200).json({
            success : true,
            count : users.length,
            pagination,
            data : users
        })
    } catch(err) {
        res.status(400).json({success:false,err})
    }
}

//@desc Get single user
//@route GET /api/v1/users/:id
//@access PRivate
exports.getUser = async (req,res)=>{
    try {
        const user = await User.findById(req.params.id)

        if(!user) {
            return res.status(400).json({success:false,msg:'user not found'})
        }

        if(user._id.toString()!==req.user.id && req.user.role!=='admin') {
            return res.status(401).json({
                success:false,
                msg:`User ${req.user.id} is not authorized to update this user`
            })
        }

        res.status(200).json({success:true,data:user})
    } catch(err) {
        res.status(400).json({success:false,msg:'fetch error'})
        console.log(err)
    }
}

//@desc Update user
//@route PUT /api/v1/user/:id
//@access Private
exports.updateUser = async (req,res,next) => {
    console.log(req.user.id)
    try{
        let user = await User.findById(req.params.id)
        console.log(user._id)

        if(!user) {
            return res.status(404).json({
                success:false,
                msg:`No user with the id of ${req.params.id}`
            })
        }

        if(user._id.toString()!==req.user.id && req.user.role!=='admin') {
            return res.status(401).json({
                success:false,
                msg:`User ${req.user.id} is not authorized to update this user`
            })
        }

        if (req.body.email && req.body.email !== user.email) {
            return res.status(400).json({
                success: false,
                msg: "Email cannot be updated",
            });
        }

        user = await User.findByIdAndUpdate(req.params.id,req.body,{
            new:true,
            runValidators:true
        })

        return res.status(200).json({
            success:true,
            data:user
        })
    } catch (err) {
        console.log(err)
        return res.status(500).json({
            success:false,
            msg:'Cannot update user'
        })
    }
}