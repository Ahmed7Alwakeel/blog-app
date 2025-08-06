declare global {
	namespace Express {
		interface Request {
			currentUser: IUser
		}
	}
}

export interface ILogin {
	email: string
	password: string
}

export interface ISignup extends ILogin {
	name: string
	tokenVersion: number
}
export interface IUser extends ISignup {
	id: string
	confirmPassword?: string
	comparePassword(p1: string): Promise<string>
}
