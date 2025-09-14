import { body } from 'express-validator';


const userRegisterValidator = () => {
    return [
        body('email').isEmail().withMessage('Must be a valid email'),
        body('userName').trim().notEmpty().withMessage('Name cannot be empty'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')]
}
const userLoginValidator = () => {
    return [
        body('email')
            .optional()
            .isEmail()
            .withMessage('Must be a valid email'),
        body('password')
            .notEmpty()
            .isLength({ min: 6 })
            .withMessage('Password must be at least 6 characters long')]
}
const userChangeCurrentPasswordValidator = () => {
    return [
        body('oldPassword')
            .notEmpty()
            .withMessage('Old password is required'),
        body('newPassword')
            .notEmpty()
            .isLength({ min: 6 })
            .withMessage('New password must be at least 6 characters long')]
}
const userForgotPasswordValidator = () => {
    return [
        body('email')
            .isEmail()
            .withMessage('Email is required and must be a valid email')
            .isEmpty()
            .withMessage('Email is invalid')
    ]
}
const userResetPasswordValidator = () => {
    return [
        body('newPassword')
            .notEmpty()
            .isLength({ min: 6 })
            .withMessage('Password is required and must be at least 6 characters long')]
}

export {
    userRegisterValidator,
    userLoginValidator,
    userChangeCurrentPasswordValidator,
    userForgotPasswordValidator,
    userResetPasswordValidator
};