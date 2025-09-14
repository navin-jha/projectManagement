import mongoose from "mongoose";
import dotenv from 'dotenv'
dotenv.config({
    path: "./.env"
})

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL)
        console.log("mongoDb connected!")
    } catch (error) {
        console.error('mongoDb connection error!', error)
        process.exit(1)
    }
}

export default connectDB;