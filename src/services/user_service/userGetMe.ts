import { UserErrors } from '../../errors/userErrors'
import { IUserRepository } from '../../repository/userRepository'
import { UserRepository } from "../../repository/userRepository";

export const getMe = async (id: number) => {
    const user = await UserRepository.findUserById(id)
    if (!user) throw new UserErrors('UserNotFound', 'User not found.', 404)

    return user
}