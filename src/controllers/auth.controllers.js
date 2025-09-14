import { User } from '../models/user.models.js';
import { ApiResponse } from '../utils/api-response.js';
import { ApiError } from '../utils/api-error.js';
import { asyncHandler } from '../utils/async-handler.js';
import { emailVarifactionMailgenContent, forgotPasswordMailgenContent, sendEmail } from '../utils/mail.js';
import { request } from 'express';
import { hash } from 'bcrypt';
import jwt from 'jsonwebtoken';

// Generate access and refresh token
const generateAccessAndRefreshToken = async (user_Id) => {
    try {
        const user = await User.findById(user_Id);
        if (!user) {
            throw new ApiError(404, "User not found!");
        }

        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });

        return { accessToken, refreshToken };
    } catch (error) {
        console.error("Error generating tokens:", error); // Log the error for debugging
        throw new ApiError(500, "Something went wrong while generating access token");
    }
};

// Register User
const registerUser = asyncHandler(async (req, res) => {
    const { email, userName, password, role } = req.body;

    const existedUser = await User.findOne({
        $or: [{ userName }, { email }]
    });

    if (existedUser) {
        throw new ApiError(409, "User with email or userName already exists!", []);
    }

    const newUser = await User.create({
        email,
        password,
        userName,
        isEmailVerified: false,
        role
    });

    const { unHasedToken, hashedToken, tokenExpiry } = newUser.generateTemporaryToken();

    newUser.emailVerificationToken = hashedToken;
    newUser.emailVerificationExpiry = tokenExpiry;
    await newUser.save({ validateBeforeSave: false });

    await sendEmail({
        email: newUser.email,
        subject: "Please verify your email!",
        mailGenContent: emailVarifactionMailgenContent(
            newUser.userName,
            `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHasedToken}`
        )
    });

    const createdUser = await User.findById(newUser._id).select(
        "-password -refreshToken -emailVerificationToken"
    );

    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while registering the user!");
    }

    return res.status(201).json(
        new ApiResponse(
            201,
            { user: createdUser },
            "User registered successfully and verification email has been sent."
        )
    );
});

// Login User
const Login = asyncHandler(async (req, res) => {
    const { email, password, userName } = req.body;

    if ((!email && !userName) || !password) {
        throw new ApiError(400, "Email or userName and password are required!");
    }

    const user = await User.findOne({ email });
    if (!user) {
        throw new ApiError(404, "User not found with this email!");
    }

    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
        throw new ApiError(401, "Password is incorrect!");
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id);
    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
    );

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production'  // Ensure secure cookies in production
    };

    return res
        .status(200)
        .cookie('accessToken', accessToken, options)  // Fixed typo here (cookie instead of coocke)
        .cookie('refreshToken', refreshToken, options)
        .json(
            new ApiResponse(
                200,
                {
                    user: loggedInUser,
                    accessToken,
                    refreshToken
                },
                "User logged in successfully!"
            )
        );
});
//logOut User
const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                refreshToken: ""
            }
        },
        {
            new: true
        }
    )
    const options = {
        httpOnly: true,
        secure: true
    };
    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new ApiResponse(200, {}, "user logged out"))
})
const getCurrentUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(
            new ApiResponse(200, req.user, "sucesss for faching user!")
        )
})
const varifyEmail = asyncHandler(async (req, res) => {
    const { verificationToken } = req.params

    if (!verificationToken) {
        throw new ApiError(400, "Email varifaction token is missing!")
    }

    let hashedToken = crypto
        .createHash("sha242")
        .update(verificationToken)
        .digest("hex")

    const user = await User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpiry: { $gt: Date.now() }
    })
    if (!user) {
        throw new ApiError(400, "Token is invalid or expired")
    }
    user.emailVerificationToken = undefined;
    user.emailVerificationExpiry = undefined;

    user.isEmailVerified = true
    await user.save({ validateBeforeSave: false })

    return res
        .status(200)
        .json(
            new ApiResponse(200, {
                isEmailVerified: true,

            },
                "Email os verified!"
            )
        )

})
const resendEmailVerification = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user?._id)
    if (!user) {
        throw ApiError(200, "user does not exist!")
    }
    if (user.isEmailVerified) {
        throw ApiError(900, "Email is already verified!")
    }

    const { unHasedToken, hashedToken, tokenExpiry } = newUser.generateTemporaryToken();

    newUser.emailVerificationToken = hashedToken;
    newUser.emailVerificationExpiry = tokenExpiry;
    await newUser.save({ validateBeforeSave: false });

    await sendEmail({
        email: newUser.email,
        subject: "Please verify your email!",
        mailGenContent: emailVarifactionMailgenContent(
            newUser.userName,
            `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHasedToken}`
        )
    });
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Mail has been send to your email id!"
            )
        )

})
const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookie.refreshToken || req.body.refreshToken

    if (!incomingRefreshToken) {
        throw new ApiError(400, "Unauthorized request! Refresh token is missing")
    }
    try {
        const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)
        const user = await User.findById(decodedToken?._id)
        if (!user) {
            throw new ApiError(401, "Invalid refresh token!")
        }
        if (incomingRefreshToken !== user?.refreshToken) {
            throw new ApiError(401, "Refresh token in expired!")
        }
        const options = {
            httpOnly: true,
            secure: true,
        }

        const { accessToken, refreshToken: newRefreshToken } = await
            generateAccessAndRefreshToken(user._id)
        user.refreshToken = newRefreshToken
        await user.save()
        return res
            .status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refreshToken", newRefreshToken, options)
            .json(
                new ApiResponse(
                    200,
                    { accessToken, refreshToken: newRefreshToken },
                    "Access token has been refreshed!"
                )
            )

    } catch (error) {
        throw new ApiError(401, "Invalid refresh token!")
    }

})
const forgotPasswordRequest = asyncHandler(async (req, res) => {
    const { email } = req.body
    const user = await User.findOne({ email })
    if (!user) {
        throw new ApiError(404, "User not found with this email!")
    }
    const { unHasedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken();

    user.forgetPasswordToken = hashedToken;
    user.forgetPasswordExpiry = tokenExpiry;
    await user.save({ validateBeforeSave: false });
    await sendEmail({
        email: newUser.email,
        subject: "password resed request!",
        mailGenContent: forgotPasswordMailgenContent(
            newUser.userName,
            `${process.env.FORGOT_PASSWORD_REDIRECT_URL}/${unHasedToken}`
        )
    });
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Mail has been send to your email id!"
            )
        )

});
const resetForgotPassword = asyncHandler(async (req, res) => {
    const { resetToken } = req.params
    const { newPassword } = req.body

    let hashedToken = crypto
        .createHash("sha242")
        .update(resetToken)
        .digest("hex")

    const user = await User.findOne({
        forgotPasswordToken: hashedToken,
        forgotPasswordExpiry: { $gt: Date.now() }
    })
    if (!user) {
        throw new ApiError(489, "Token is invalid or expired")
    };
    user.forgotPasswordExpiry = undefined;
    user.forgotPasswordToken = undefined;
    user.password = newPassword
    await user.save({ validateBeforeSave: false })
    return res
        .status(200)
        .json(
            new ApiResponse(200, {}, "Password has been reset successfully!")
        )
})
const changeCurrentPassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body
    const user = await User.findById(req.user._id).select("+password")
    const isPasswordValid = await user.isPasswordCorrect(oldPassword)
    if (!isPasswordValid) {
        throw new ApiError(401, "Old password is incorrect!")
    }
    user.password = newPassword
    await user.save()
    return res
        .status(200)
        .json(
            new ApiResponse(200, {}, "Password has been changed successfully!")
        )
})
export {
    registerUser,
    Login,
    logoutUser,
    getCurrentUser,
    varifyEmail,
    resendEmailVerification,
    refreshAccessToken,
    forgotPasswordRequest,
    resetForgotPassword,
    changeCurrentPassword
    
};
