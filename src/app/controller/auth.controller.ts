import { Request, Response } from "express"
import { catchAsync } from "../../utils/catchAsync"
import AuthService from "../service/auth.service"
import jwt, { JwtPayload } from "jsonwebtoken"
import AppError from "../service/appError.service"
import { StatusCode, StatusMessage } from "../constants/statusConstants"

class AuthController {
	private static createToken = (
		id: string,
		tokenVersion: number,
		res: Response
	) => {
		const token = jwt.sign(
			{ id, tokenVersion },
			process.env.JWT_SECRET as string,
			{
				expiresIn: "1d",
			}
		)
		res.cookie("auth_token", token, {
			httpOnly: true,
			maxAge: 86400000,
		})
	}

	static login = catchAsync(async (req: Request, res: Response) => {
		const { email, password } = req.body
		if (!email || !password)
			throw new AppError(
				"Please provide email and password",
				StatusMessage.FAIL,
				StatusCode.BAD_REQUEST
			)
		const user = await AuthService.login({ email, password })
		if (user) this.createToken(user?.id, user?.tokenVersion, res)
		return res.status(StatusCode.OK).json({ data: user })
	})

	static signup = catchAsync(async (req: Request, res: Response) => {
		const { name, email, password } = req.body
		const user = await AuthService.signup({
			name,
			email,
			password,
			tokenVersion: 1,
		})
		if (user) this.createToken(user?.id, user?.tokenVersion, res)
		return res.status(StatusCode.CREATED).json({ data: user })
	})

	static logout = catchAsync(async (req: Request, res: Response) => {
		await AuthService.logout(res, req?.currentUser?.id)
		return res.status(StatusCode.OK).json({ message: StatusMessage.SUCCESS })
	})
}
export default AuthController
