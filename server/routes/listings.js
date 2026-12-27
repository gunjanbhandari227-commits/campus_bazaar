const express= require('express')
const Listing= require('../models/Listing')
const  {requireAuth} = require('../middleware/auth')

const router = express.Router()

const multer= require('multer')
const cloudinary= require('../cloudinary')

const upload = multer({storage: multer.memoryStorage()})

router.post('/', requireAuth , upload.single('image'),async(req,res) => {
    try{
        const { title, description, price, category, condition, ageInYears, image } = req.body
        if(!title || !description || price=== undefined || !category || !condition ){
            return res.status(400).json({message: 'All fields are required'})
        }

        let imageUrl=''

        if(req.file){
            const result = await new Promise((resolve,reject)=>{
                const stream = cloudinary.uploader.upload_stream(
                    {folder: 'campus-bazaar'},
                    (error, result)=>{
                        if(error) reject(error)
                        else resolve(result)
                    }
                )
                stream.end(req.file.buffer)
            })
            imageUrl= result.secure_url
        }
        const listing = await Listing.create({
            title,description,price,category,condition,ageInYears,image:imageUrl,seller: req.user._id,
        })
        res.status(201).json({listing})

    }catch(err){
        console.error('Create listing error : ', err.message)
        res.status(500).json({message: 'Could not create listing'})    
    }
})

router.get('/', async (req, res) => {
  try {
    const filter = {}

    if (req.query.category) {
      filter.category = req.query.category
    }

    if (req.query.search) {
      filter.title = { $regex: req.query.search, $options: 'i' }
    }

    if (req.query.maxPrice) {
      filter.price = { $lte: Number(req.query.maxPrice) }
    }

    const page = Number(req.query.page)|| 1
    const limit=6
    const skip = (page-1)*limit

    const total= await Listing.countDocuments(filter)
    const totalPages= Math.ceil(total/limit)

    const listings = await Listing.find(filter)
      .populate('seller', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    res.json({ listings ,page,totalPages})
  } catch (err) {
    console.error('Get listings error:', err.message)
    res.status(500).json({ message: 'Could not get listings' })
  }
})

router.delete('/:id',requireAuth, async(req,res)=>{
    try{
        const listing= await Listing.findById(req.params.id)
        if(!listing){
            return res.status(404).json({message: 'Listing not found'})
        }
        if(listing.seller.toString()!== req.user._id.toString()){
            return res.status(403).json({message: 'You can delete only your own listing'})
        }
        await listing.deleteOne()
        res.json({message: 'Listing deleted'})
    }catch(err){
        console.error("Delete listing error:", err.message)
        res.status(500).json({message: 'Could not delete listing'})
    }
})

router.patch('/:id/status', requireAuth, async(req,res)=>{
    try{
        const {status}= req.body
        if(!['available','reserved', 'sold'].includes(status)){
            return res.status(400).json({message: 'Invalid status'})
        }
        const listing= await Listing.findById(req.params.id)
        if(!listing){
            return res.status(404).json({message: 'Listing not found'})

        }if(listing.seller.toString()!== req.user._id.toString()){
            return res.status(403).json({message: "You can change only your own listing"})
        }
        listing.status= status
        await listing.save()
        res.json({listing})

    }catch(err){
        console.error('Update status error: ', err.message)
        res.status(500).json({message: 'Could not update status'})

    }
})
module.exports = router