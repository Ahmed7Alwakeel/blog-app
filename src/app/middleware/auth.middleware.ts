import { NextFunction, Response, Request } from "express"
import { catchAsync } from "../../utils/catchAsync"
import AppError from "../service/appError.service"
import AuthService from "../service/auth.service"
import { validationResult } from "express-validator"
import { StatusCode, StatusMessage } from "../constants/statusConstants"

class AuthMiddleware {
	static protect = catchAsync(
		async (req: Request, res: Response, next: NextFunction) => {
			const token = req.cookies["auth_token"]
			if (!token) next(new AppError("Unauthenticated", StatusMessage.FAIL, StatusCode.UNAUTHORIZED))
			const user = await AuthService.verifyToken(token)
			req.currentUser = user
			next()
		}
	)
}
export default AuthMiddleware
