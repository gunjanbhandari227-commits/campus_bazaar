const express = require('express')
const Message = require('../models/Message')
const Listing = require('../models/Listing')
const {requireAuth}= require('../middleware/auth')

const router = express.Router()

router.post('/:listingId', requireAuth, async(req,res)=>{
    try{
        const {text, receiverId}= req.body
        if(!text || !text.trim()){
            return response(400).json({message: 'Message connot be empty'})

        }
        const listing = await Listing.findById(req.params.listingId)

        if(!listing){
            return res.status(404).json({message: 'Listing not found'})
        }

        const message = await Message.create({
            listing: listing._id,
            sender: req.user._id,
            receiver : receiverId,
            text: text.trim(),
        })

        res.status(201).json({message})

    }catch(err){
        console.error('Send message error: ',err.message)
        res.status(500).json({message: 'Could not send message'})
    }
})

router.get('/:listingId/:otherUserId', requireAuth , async(req,res)=>{
    try{
        const {listingId, otherUserId}= req.params

        const messages= await Message.find({
            listing: listingId,

            $or :[
                {sender : req.user._id, receiver: otherUserId},
                {sender: otherUserId , receiver : req.user._id},
            ],
        })
        .populate('sender','name')
        .sort({createdAt: 1})
    res.json({messages})
    }catch(err){
        console.error('Get messages error :', err.message)
        res.status(500).json({message : 'Could not get messages'})
    }
    
})

module.exports = router