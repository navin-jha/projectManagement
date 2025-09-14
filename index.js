import dotenv from 'dotenv'
import app from './app.js'
import connectDB from './src/db/index.js';

dotenv.config({
    path: './.env',
});
const port = process.env.PORT || 3000
connectDB()
    .then((() => {
        app.listen(port, (error) => {
            if (error) {
                console.error("listen port error!")
            }
            console.log(`listen port: http://localhost:${port}`)
        })
    }))
    .catch((err) => {
        console.error("mongodb connection error", err)
        process.exit(1)
    })