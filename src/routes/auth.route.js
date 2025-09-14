import { Router } from "express";
import { Login, registerUser, logoutUser, refreshAccessToken } from '../controllers/auth.controllers.js'
import { userChangeCurrentPasswordValidator, userForgotPasswordValidator, userLoginValidator, userRegisterValidator } from '../validators/index.js'
import { validate } from '../middlewares/validator.middlewares.js'
import { changeCurrentPassword, forgotPasswordRequest, resendEmailVerification, varifyEmail } from '../controllers/auth.controllers.js'
import { verifyJwt } from '../middlewares/auth.middlewar.js'
import { getCurrentUser } from '../controllers/auth.controllers.js'

//unsecured route
const router = Router()
router.route("/register").post(userRegisterValidator(), validate, registerUser)
router.route("/login").post(userLoginValidator(), validate, Login);
router.route("/verify-email/:verificationToken").get(varifyEmail);
router.route("/refresh-Token/").post(refreshAccessToken);
router.route("/forgot-password").post(userForgotPasswordValidator(), validate, forgotPasswordRequest);
router
    .route("/resend-password/:reset/token").post(resendEmailVerification)
    .post(userForgotPasswordValidator(), validate, forgotPasswordRequest);


//secured route
router.route("/logout").post(verifyJwt, logoutUser)
router.route("/currrent-user").post(verifyJwt, getCurrentUser);
router.route("/change-password")
    .post(userChangeCurrentPasswordValidator(), validate, changeCurrentPassword);

router.route("/reset-email-varification").post( verifyJwt,resendEmailVerification);
export default router;