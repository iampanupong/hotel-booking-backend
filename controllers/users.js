const User = require('../models/User')

//@desc Get all users
//@route GET /api/v1/users
//@access Private
exports.getUsers = async (req,res)=>{
    try {
        const users = await User.find();
        res.status(200).json({
            success : true,
            count : users.length,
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

        // Only admins may change roles
        if (req.body.role !== undefined && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                msg: "Only admins can change a user's role",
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