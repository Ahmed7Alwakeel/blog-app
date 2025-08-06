import { Response, Request } from "express"
import BlogService from "../service/blog.service"
import { catchAsync } from "../../utils/catchAsync"
import { IBlog } from "../interface/blog.interface"
import { StatusCode } from "../constants/statusConstants"

class Blog {
	getAll = catchAsync(async (req: Request, res: Response) => {
		const data = await BlogService.findAll(req.query)
		res.status(StatusCode.OK).json({ data })
	})

	getOne = catchAsync(async (req: Request, res: Response) => {
		const data = await BlogService.findOne(req.params.id)
		res.status(StatusCode.OK).json({ data })
	})

	createOne = catchAsync(async (req: Request, res: Response) => {
		const data = await BlogService.createOne(
			{
				title: req.body.title,
				content: req.body.content,
			} as IBlog,
			req.currentUser.id
		)
		res.status(StatusCode.CREATED).json({ data })
	})

	updateOne = catchAsync(async (req: Request, res: Response) => {
		const data = await BlogService.updateOne(req.params.id, {
			title: req.body.title,
			content: req.body.content,
		} as IBlog)
		res.status(StatusCode.OK).json({ data })
	})

	deleteOne = catchAsync(async (req: Request, res: Response) => {
		const data = await BlogService.deleteOne(req.params.id)
		res.status(StatusCode.OK).json({ message: "success" })
	})
}

export default new Blog()
