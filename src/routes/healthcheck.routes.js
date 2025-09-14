import { Router } from "express"
import { Test } from "../testing/test.js"   
import { HealthCheck } from '../controllers/healthcheck.controller.js'
const router = Router()
router.route("/").get(HealthCheck) 
router.route("/test").get(Test)

export default router;  