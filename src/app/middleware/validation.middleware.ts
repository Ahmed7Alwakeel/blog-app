import { body, validationResult } from "express-validator"
import { catchAsync } from "../../utils/catchAsync"
import { NextFunction, Response } from "express"
import { StatusCode, StatusMessage } from "../constants/statusConstants"

class ValidationMiddleware {
	static loginUserValidation = [
		body("email").isEmail().withMessage("Email must be valid"),
		body("password")
			.isLength({ min: 8 })
			.withMessage("Password must be at least 8 characters")
			.matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{3,}$/)
			.withMessage("Password must contain numbers and letters"),
	]

	static registerUserValidation = [
		...this.loginUserValidation,
		body("confirmPassword").custom((value, { req }) => {
			if (value !== req.body.password) {
				throw new Error("Passwords are not the same!")
			}
			return true
		}),
	]
	static validate = catchAsync(
		async (req: Request, res: Response, next: NextFunction) => {
			const errors = validationResult(req)
			if (errors.isEmpty()) {
				next()
				return
			}

			return res.status(400).json({
				status: StatusMessage.FAIL,
				errors: errors.array().map((err) => ({
					message: err.msg,
				})),
				statusCode: StatusCode.BAD_REQUEST,
			})
		}
	)
}
export default ValidationMiddleware
