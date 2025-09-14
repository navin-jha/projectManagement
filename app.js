import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
const app = express()

//basic configration
app.use(express.json({ limit: "16kb" }))
app.use(express.urlencoded({ extended: true, limit: "16kb" }))
app.use(express.static("public"))
app.use(cookieParser())

//cors configration
app.use(
    cors({
        origin: process.env.CORS_ORIGIN?.split(',') || ["http://localhost:5173"],
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    })
);

// import the routes
import HealthCheckrouter from './src/routes/healthcheck.routes.js'
import AuthRouter from './src/routes/auth.route.js'
import { cookie } from 'express-validator'

app.use('/api/v1/healthcheck', HealthCheckrouter); 
app.use('/api/v1/auth', AuthRouter);
app.get('/', (req, res) => {
    res.send("home page!")

})



export default app