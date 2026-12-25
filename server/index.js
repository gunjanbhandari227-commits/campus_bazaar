const express= require('express')
const cors= require('cors')
const cookieParser = require('cookie-parser')

const app= express()
app.use(express.json())
app.use(cookieParser())
app.use(cors({
    origin: 'http://localhost:5173',
    credentials:true
}))

app.get('/',(req,res)=>{
    res.json({message:'Backend is running'})
})

app.listen(5001,()=>{
    console.log('server running on http://localhost:5001' )
})
