import { ILogin, ISignup, IUser } from "../interface/user.interface"
import { UserModal } from "../model/user.model"
import AppError from "./appError.service"
import jwt, { JwtPayload } from "jsonwebtoken"
import { Response } from "express"
import { StatusCode, StatusMessage } from "../constants/statusConstants"

class AuthService {
	static createToken = (id: string, tokenVersion: number, res: Response) => {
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

	static signup = async (body: ISignup) => {
		const { name, email, password, tokenVersion } = body
		const data = await UserModal.create(body)
		const user = await UserModal.findOne({ email: data.email }).select(
			"-password"
		)
		return user
	}

	static login = async (loginData: ILogin) => {
		const { email, password } = loginData
		if (!email || !password)
			throw new AppError("Please provide email and password", StatusMessage.FAIL, StatusCode.BAD_REQUEST)
		let user = await UserModal.findOne({ email })
		if (!user || !(await user?.comparePassword(password)))
			throw new AppError("Invalid credentials", StatusMessage.FAIL, StatusCode.UNPROCESSABLE_ENTITY)
		user.tokenVersion = user.tokenVersion + 1
		user.save({ validateBeforeSave: false })
		user = await UserModal.findOne({ email }).select("-password")
		return user
	}

	static logout = async (res: Response, id: string) => {
		const user = await UserModal.findById(id)
		if (!user) throw new AppError("Invalid credentials", StatusMessage.FAIL, StatusCode.UNPROCESSABLE_ENTITY)
		user.tokenVersion = 0
		user.save({ validateBeforeSave: false })
		res.cookie("auth_token", "", {
			expires: new Date(0),
		})
	}

	static verifyToken = async (token: string) => {
		const error = new AppError("Unauthenticated", StatusMessage.FAIL, StatusCode.UNAUTHORIZED)
		const decoded: JwtPayload | null = jwt.decode(token, { json: true })
		if (!decoded) {
			throw error
		}
		const userId = (decoded as { id: string }).id
		const tokenV = (decoded as { tokenVersion: number }).tokenVersion

		const user = await UserModal.findById(userId, {
			password: 0,
		})
		if (!user) {
			throw error
		}

		if (tokenV !== user.tokenVersion) {
			throw new AppError("Token expired", StatusMessage.FAIL, StatusCode.UNAUTHORIZED)
		}

		return user
	}
}

export default AuthService
