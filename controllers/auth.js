const User = require('../models/User')

const sendTokenResponse = (user,statusCode,res)=>{
    const token = user.getSignedJwtToken()

    const options = {
        expires:new Date(Date.now()+process.env.JWT_COOKIE_EXPIRE*24*60*60*1000),
        httpOnly:true
    }

    if(process.env.NODE_ENV=='production') { options.secure = true }

    res.status(statusCode).cookie('token',token,options).json({
        success: true,
        _id: user._id,
        name: user.name,
        tel: user.tel,
        email: user.email,
        token
    })
}

exports.register = async (req,res,next)=>{
    console.log(req.body)
    try {
        const user = await User.create(req.body)
        sendTokenResponse(user,200,res)
    } catch (error) {
        res.status(400).json({success:false})
        console.log(error)
    }
}

exports.login = async (req,res,next)=>{
    console.log(req.body)

    try {
        const {email,password} = req.body

        if(!email || !password) {
            return res.status(400).json({
                success:false,
                msg:'Please provide an email and password'
            })
        }

        const user = await User.findOne({email}).select('+password')

        const allUser = await User.findOne({email})
        console.log(allUser)


        if(!user) {
            return res.status(400).json({
                success:false,
                msg:'Invalid credentials'
            })
        }

        const isMatch = await user.matchPassword(password)

        if(!isMatch) {
            return res.status(400).json({
                success:false,
                msg:'Password not match'
            })
        }

        sendTokenResponse(user,200,res)
    } catch (err) {
        return res.status(401).json({
            success:false,
            msg:'Cannot convert email or password to string',
        })
    }
}

exports.getMe = async (req,res,next)=>{
    const user = await User.findById(req.user.id)
    res.status(200).json({
        success:true,
        data:user
    })
}

exports.logout = async (req,res,next)=>{

    res.cookie('token','none',{
        expires: new Date(Date.now() + 10*1000),
        httpOnly: true,
    })

    res.status(200).json({
        success: true,
        data: {},
    })
}