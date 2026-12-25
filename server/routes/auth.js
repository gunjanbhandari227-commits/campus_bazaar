const express= require('express')
const bcrypt= require('bcryptjs')
const jwt= require('jsonwebtoken')
const User= require('../models/User')
const {requireAuth}= require('../middleware/auth')
const router= express.Router()

router.post('/signup' , async(req,res)=>{
    try{
        const{name, email,password}= req.body

        if(!name || !email || !password){
            return res.status(400).json({message: 'All fields are required'})
        }

        if(password.length<6){
            return res.status(400).json({message: 'Password must be at least 6 characters'})
        }

        const normalizeEmail= email.trim().toLowerCase()

        const existingUser = await User.findOne({email: normalizeEmail})
        if(existingUser){
            return res.status(409).json({message: 'User already exists'})
        }
        const hashedPassword = await bcrypt.hash(password,10)

        const user= await User.create({
            name: name.trim(),
            email: normalizeEmail,
            password: hashedPassword, 
        })

        const token= jwt.sign({userId: user._id}, process.env.JWT_SECRET,{
            expiresIn: '7d',
        })

        res.cookie('token', token,{
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV=== 'production' ,
            maxAge: 7*24*60*60*1000,
        })

        return res.status(201).json({
            user:{
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        })
    }catch(error){
        console.error('Signup error: ', error.message)
        return res.status(500).json({message: 'signup failed'})
    }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const normalizeEmail = email.trim().toLowerCase()

    const user = await User.findOne({ email: normalizeEmail }).select('+password')
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password)
    if (!isPasswordCorrect) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    })

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    return res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Login error:', error.message)
    return res.status(500).json({ message: 'Login failed' })
  }
})

router.get('/me', requireAuth ,(req,res)=>{
    return res.status(200).json({
        user:{
            id : req.user._id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role,
        },
    })
})

router.post('/logout', (req,res)=>{
    res.clearCookie('token', {
        httpOnly : true,
        sameSite : 'lax',
        secure: process.env.NODE_ENV=== 'production',   
    })
    return res.status(200).json({message: 'logged out'})
})
module.exports= router