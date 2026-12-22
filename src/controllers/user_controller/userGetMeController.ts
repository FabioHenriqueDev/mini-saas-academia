import type { RequestHandler } from "express";
import * as UserService from '../../services/user_service/userGetMe';
import { UserErrors } from "../../errors/userErrors";


export const me: RequestHandler = async (req, res) => {
    try {
        const user = await UserService.getMe(req.user!.id)
        res.status(200).json({ success: true, user })
    } catch (error) {
        if (error instanceof UserErrors) {
            res.status(error.statusCode).json({ error: error.message })
        } else {
            res.status(500).json({ error: 'Internal server error.' })
        }
    }
}