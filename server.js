const express = require('express')
const dotenv = require('dotenv')
const connectDB = require('./config/db')
const cookieParser = require('cookie-parser')
const cors = require('cors')
const mongoSanitize = require('express-mongo-sanitize')
const helmet = require('helmet')
const { xss } = require('express-xss-sanitizer')
const rateLimit = require('express-rate-limit')
const hpp = require('hpp')
const swaggerJsDoc = require('swagger-jsdoc')
const swaggerUI = require('swagger-ui-express')

//load env bar
dotenv.config({path:'./config/config.env'})

//connect DB here
connectDB()

const app = express()

//Enable CORS
app.use(cors())

//body parser
app.use(express.json())

//Sanitize data
app.use(mongoSanitize())

//cookie parser
app.use(cookieParser())

//Set security headers
app.use(helmet())

//Rate limiting
const limiter = rateLimit({
    windowsMs: 10*60*1000, //10mins
    max: 100,
})
app.use(limiter)

//Prevent XSS attacks
app.use(xss())

//Prevent http param pollutions
app.use(hpp())

//Swagger
const swaggerOptions = {
    swaggerDefinition: {
        openapi: '3.0.0',
        info: {
            title: 'Hotel Booking API',
            version: require('./package.json').version,
            description: 'Register, log in, browse hotels and book stays (up to 3 nights, max 3 bookings per user).',
        },
        servers: [
            {
                url: '/api/v1'
            }
        ]
    },
    apis: ['./routes/*.js', './docs/swagger.yaml'],
}
const swaggerDocs = swaggerJsDoc(swaggerOptions)
app.use('/api-docs',swaggerUI.serve,swaggerUI.setup(swaggerDocs))


const hotels = require('./routes/hotels')
const auth = require('./routes/auth')
const appointments = require('./routes/appointments')
const users = require('./routes/users')

app.use('/api/v1/hotels',hotels)
app.use('/api/v1/auth',auth)
app.use('/api/v1/appointments',appointments)
app.use('/api/v1/users',users)

const PORT=process.env.PORT || 5004

const server = app.listen(PORT,console.log('Server running in',process.env.NODE_ENV,'mode on port',PORT))

process.on('unhandledRejection',(err,promise)=>{
    console.log('Error :',err.message)
    server.close(()=>process.exit(1))
})


console.log("hello hello")
console.log("12345")