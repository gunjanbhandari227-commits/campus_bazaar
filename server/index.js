require('dotenv').config()
const mongoose= require('mongoose')
const express= require('express')
const cors= require('cors')
const cookieParser = require('cookie-parser')
const authRoutes= require('./routes/auth')
const listingRoutes = require('./routes/listings')
const wishlistRoutes = require('./routes/wishlist')
const ratingRoutes = require('./routes/ratings')
const chatRoutes = require('./routes/chat')

const app= express()
app.use(express.json())
app.use(cookieParser())
app.use(cors({
    origin: 'http://localhost:5173',
    credentials:true
}))

mongoose.connect(process.env.MONGODB_URI).then(()=>{
    console.log('mongodb connected')
    }).catch((error)=>{
    console.log('mongodb connection failed :', error.message)})

app.use('/auth', authRoutes)
app.use('/listings' , listingRoutes)
app.use('/wishlist', wishlistRoutes)
app.use('/ratings', ratingRoutes)
app.use('/chat', chatRoutes)

app.get('/',(req,res)=>{
    res.json({message:'Backend is running'})
})

const PORT= process.env.PORT || 5001
app.listen(PORT,()=>{
    console.log(`server running on http://localhost:${PORT}` )
})
