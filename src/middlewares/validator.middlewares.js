import pkg from 'express-validator';
const { validationResult } = pkg;
import { ApiError } from '../utils/api-error.js';

export const validate =(req, res, next) =>{
    const errors = validationResult(req);

    if(!errors.isEmpty()){
        const errorMessages = errors.array().map((err) => err.msg);
        const message = errorMessages.join('. ');

        return next(new ApiError(message, 400));
    }
    next();
}