const mongoose= require('mongoose')

const listingSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            required: true,
            trim: true
        },
        price: {
            type: Number,
            required: true,
            min: 0 
        },
        category:{
            type: String,
            required: true,
            trim: true,
        },
        condition: {
            type: String,
            required: true,
            trim: true,
        },
        ageInYears: {
            type: Number,
            default: 0,
        },
        image: {
        type: String,
        default: '',
        },
        status:{
            type: String,
            enum : ['available' , 'reserved' , 'sold'],
            default: 'available',
        },
        seller : {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    {timestamps: true}
)
module.exports = mongoose.model('Listing', listingSchema)