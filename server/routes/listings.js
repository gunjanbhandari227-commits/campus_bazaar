const express= require('express')
const Listing= require('../models/Listing')
const  {requireAuth} = require('../middleware/auth')

const router = express.Router()

router.post('/', requireAuth , async(req,res) => {
    try{
        const { title, description, price, category, condition, ageInYears, image } = req.body
        if(!title || !description || price=== undefined || !category || !condition ){
            return res.status(400).json({message: 'All fields are required'})
        }
        const listing = await Listing.create({
            title,description,price,category,condition,ageInYears,image,seller: req.user._id,
        })
        res.status(201).json({listing})

    }catch(err){
        console.error('Create listing error : ', err.message)
        res.status(500).json({message: 'Could not create listing'})    
    }
})

router.get('/', async (req, res) => {
  try {
    const listings = await Listing.find()
      .populate('seller', 'name')
      .sort({ createdAt: -1 })

    res.json({ listings })
  } catch (err) {
    console.error('Get listings error:', err.message)
    res.status(500).json({ message: 'Could not get listings' })
  }
})
module.exports = router