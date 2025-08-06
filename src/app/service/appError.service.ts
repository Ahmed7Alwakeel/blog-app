import { StatusCode, StatusMessage } from "../constants/statusConstants"

export default class AppError extends Error {
	message: string
	statusCode: number
	status: string
	errors?: any[] | undefined
	constructor(
		message: string,
		status: string = StatusMessage.FAIL,
		statusCode: number = StatusCode.BAD_REQUEST,
		errors: any[] | undefined = undefined
	) {
		super()
		this.message = message
		this.status = status
		this.statusCode = statusCode
		this.errors = errors
	}
}
