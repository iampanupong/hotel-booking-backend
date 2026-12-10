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

    const telRegex = /^\s*(?:\+?(\d{1,3}))?[-. (]*(\d{3})[-. )]*(\d{3})[-. ]*(\d{4})(?: *x(\d+))?\s*$/;
    const emailRegex = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

    if(!req.body.name || !req.body.tel || !req.body.email || !req.body.password) {
        res.status(400).json({
            success:false,
            msg:'Please provide all required fields'
        })
        return
    } 

    if (!telRegex.test(req.body.tel)) {
        return res.status(400).json({
            success: false,
            msg: 'Please provide a valid telephone number',
        });
    }

    if (!emailRegex.test(req.body.email)) {
        return res.status(400).json({
            success: false,
            msg: 'Please provide a valid email',
        });
    }

    if (req.body.password.length < 6) {
        return res.status(400).json({
            success: false,
            msg: 'Password must be at least 6 characters long',
        });
    }
    
    try {
        // Public sign-up always creates a regular user; never trust role from the body
        const { name, tel, email, password } = req.body
        const user = await User.create({ name, tel, email, password })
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