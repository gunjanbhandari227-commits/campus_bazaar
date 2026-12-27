const express= require('express')
const Listing= require('../models/Listing')
const User= require('../models/User')
const {requireAuth} = require('../middleware/auth')

const router= express.Router()

router.post('/:listingId', requireAuth, async(req,res)=>{
    try{
        const listing = await Listing.findById(req.params.listingId)

        if(!listing){
            return res.status(404).json({message: 'Listing not found'})
        }

        const user= await User.findById(req.user._id)

        const alreadySaved= user.wishlist.some(
            (id)=> id.toString() === listing._id.toString()
        )

        if(!alreadySaved){
            user.wishlist.push(listing._id)
            await user.save()
        }

        res.json({message: 'Saved to wishlist'})
    }catch(err){
        console.error('Add wishlist error: ', err.message)
        res.status(500).json({message: 'could not saved to wishlist'})
    }
} )

router.delete('/:listingId', requireAuth, async(req,res)=>{
    try{
        const user= await User.findById(req.user._id)
        user.wishlist = user.wishlist.filter(
            (id) => id.toString() !== req.params.listingId
        )
        await user.save()
        res.json({message: 'Removed from wishlist'})

    }catch(err){
        console.error('Remove wishlist error: ', err.message)
        res.status(500).json({message:'Could not remove from wishlist'})

    }
})

router.get('/',requireAuth, async(req,res)=>{
    try{
        const user= await User.findById(req.user._id).populate({
            path: 'wishlist',
            populate:{path: 'seller', select: 'name'},
        })
        res.json({wishlist: user.wishlist})
    }catch(err){
        console.error('Get wishlist error:', err.message)
        res.status(500).json({message: 'Could not get wishlist'})
    }
})
module.exports= router;