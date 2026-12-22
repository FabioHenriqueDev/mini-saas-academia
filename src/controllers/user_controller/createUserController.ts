import type { RequestHandler } from "express";
import * as UserService from '../../services/user_service/createUserService'
import { UserRepository } from "../../repository/userRepository";
import { UserErrors } from "../../errors/userErrors";


export const createUser: RequestHandler = async (req, res) => {
    let { name, email, password, cpf } = req.body;

    try{
        let user = await UserService.createUser(name, email, password, cpf, UserRepository);
        res.status(201).json({success: true, user});
    } catch(error) {
        if(error instanceof UserErrors ){
            res.status(error.statusCode).json({ success: false, error: error.message });
        } else {
            res.status(500).json({success: false, error});
            console.log(error);
        }
        
    }
}