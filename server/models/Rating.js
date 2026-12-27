const mongoose = require('mongoose')

const ratingSchema= new mongoose.Schema(
    {
        buyer:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        seller:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        stars:{
            type:Number,
            required: true,
            min: 1,
            max: 5,

        },

    },
    {timestamps: true}

)

ratingSchema.index({buyer:1, seller:1},{unique: true})
module.exports = mongoose.model('Rating', ratingSchema) 