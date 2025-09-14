import { ApiResponse } from '../utils/api-response.js'
import { asyncHandler } from '../utils/async-handler.js';

const HealthCheck = asyncHandler(async (req, res) => {
    res.status(200).json(new ApiResponse(200, 
        { message: "server is runing to test healthchak" }))

})

export { HealthCheck };