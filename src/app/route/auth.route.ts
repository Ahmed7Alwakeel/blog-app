import express from "express"
import AuthController from "../controller/auth.controller"
import AuthMiddleware from "../middleware/auth.middleware"
import ValidationMiddleware from "../middleware/validation.middleware"

const authRouter = express.Router()

authRouter
	.route("/signup")
	.post(
		ValidationMiddleware.registerUserValidation,
		ValidationMiddleware.validate,
		AuthController.signup
	)
authRouter
	.route("/login")
	.post(
		ValidationMiddleware.loginUserValidation,
		ValidationMiddleware.validate,
		AuthController.login
	)
authRouter.route("/logout").post(AuthMiddleware.protect, AuthController.logout)

export default authRouter
