const mongoose = require('mongoose')

// Connection string comes from the environment; defaults to a local MongoDB.
const DB_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/SkillSwapDB'

const connectDB = async () => {
    try {
        await mongoose.connect(DB_URI)
        console.log('MongoDB connected')
    } catch (err) {
        console.error(`MongoDB connection error: ${err}`)
        process.exit(1)
    }
}

module.exports = connectDB
