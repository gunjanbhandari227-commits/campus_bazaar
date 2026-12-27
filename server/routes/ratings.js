const express = require('express')
const Rating = require('../models/Rating')
const User= require('../models/User')
const {requireAuth}= require('../middleware/auth')

const router= express.Router()

router.post('/:sellerId', requireAuth, async(req,res)=>{
    try{
        const {stars} = req.body
        const sellerId= req.params.sellerId

        if(!stars|| stars<1 || stars>5){
            return res.status(400).json({message: 'Stars must be between 1 and 5'})
        }

        if(sellerId === req.user._id.toString()){
            return res.status(400).json({message: 'You can not rate yourself'})
        }

        const seller= await User.findById(sellerId)

        if(!seller){
            return res.status(404).json({message: 'seller not found'})
        }

        const rating = await Rating.findOneAndUpdate(
            {buyer: req.user._id, seller: sellerId},
            {stars},
            {upsert: true, new: true}
        )

        res.json({message: 'Rating saved', rating })
    }catch(err){
        console.error('Rate seller error: ',err.message)
        res.status(500).json({message: 'Could not save rating'})
    }
})

router.get('/:sellerId', async(req,res)=>{
    try{
        const ratings = await Rating.find({seller: req.params.sellerId})

        if(ratings.length === 0){
            return res.json({average: 0 , count:0})
        }

        const total = ratings.reduce((sum,rating)=> (sum+ rating.stars || 0),0)
        const average = total/ratings.length

        res.json({average,count: ratings.length})
    }catch(err){
        console.error('Get rating error:',err.message)
        res.status(500).json({message: 'Could not get ratings'})
    }
})

module.exports = router