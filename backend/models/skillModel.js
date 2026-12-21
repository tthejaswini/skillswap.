const mongoose = require('mongoose')

const skillSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    category: {
        type: String,
        default: 'Other'
    }
}, {timestamps: true})

const Skill = mongoose.model('Skill', skillSchema)
module.exports = Skill