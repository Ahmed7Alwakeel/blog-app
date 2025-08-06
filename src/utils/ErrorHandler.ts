import express from "express"
import AppError from "../app/service/appError.service"
import { StatusCode, StatusMessage } from "../app/constants/statusConstants"

class ErrorHandler {
	//like invalid object id mongo format
	private handleCastErrorDB = (err: any) => {
		const message = `Invalid ${err.path} value.`
		return new AppError(message, StatusMessage.FAIL, StatusCode.BAD_REQUEST)
	}

	//like unique inputs value
	private handleDuplicateFieldsDB = (err: any) => {
		const keyName = Object.keys(err.keyPattern)[0]
		const message = `${keyName} already exits!`
		return new AppError(message, StatusMessage.FAIL, StatusCode.BAD_REQUEST)
	}

	//like required inputs
	private handleValidationErrorDB = (err: any) => {
		const errors = Object.values(err.errors).map((el: any) => ({
			[`${el.path}`]: el.message,
		}))
		const message = Object.values(err.errors)
			.map((el: any) => el.message)
			?.join(", ")
		return new AppError(
			message,
			StatusMessage.FAIL,
			StatusCode.UNPROCESSABLE_ENTITY,
			errors
		)
	}

	private handleGeneralError = (
		message: string,
		code: number = StatusCode.UNAUTHORIZED
	) => {
		return new AppError(message, StatusMessage.FAIL, code)
	}

	private sendError = (error: any, res: express.Response) => {
		res.status(error?.statusCode || StatusCode.INTERNAL_SERVER_ERROR).json({
			status: error?.status || StatusMessage.FAIL,
			status_code: error?.statusCode || StatusCode.INTERNAL_SERVER_ERROR,
			errors: error.errors || null,
			message: error.message,
		})
	}

	globalError = (
		err: any,
		req: express.Request,
		res: express.Response,
		next: express.NextFunction
	) => {
		let error = { ...err }
		if (err.name === "CastError") error = this.handleCastErrorDB(error)
		if (error.code === 11000) error = this.handleDuplicateFieldsDB(error)
		if (
			error.name === "ValidationError" ||
			(error.errors != null &&
				Object.values(error.errors).map((el: any) => el.message))
		)
			error = this.handleValidationErrorDB(error)
		if (error.name === "JsonWebTokenError")
			error = this.handleGeneralError("Invalid token.!")
		if (error.name === "TokenExpiredError")
			error = this.handleGeneralError("Token expired! Please log in again.")
		this.sendError(error, res)
	}
}
export default new ErrorHandler()
