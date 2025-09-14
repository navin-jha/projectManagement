import { ApiResponse } from '../utils/api-response.js'
import { asyncHandler } from '../utils/async-handler.js';

const Test = asyncHandler(async (req, res) => {
    res
    .status(200)
    .json(new ApiResponse(200,
        { message: "This is a test endpoint" }))

})

export {Test};