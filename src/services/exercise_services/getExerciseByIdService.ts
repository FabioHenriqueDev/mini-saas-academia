import { AuthorizationError } from "../../errors/authorizationError";
import { ExercisesErrors } from "../../errors/exerciseErrors";
import { ExerciseRepository } from "../../repository/exerciseRepository";
import { UserRepository } from "../../repository/userRepository";


export const getExerciseById = async (id: number, idUser: number) => {
    let exerciseExists = await ExerciseRepository.findExerciseById(id);
    let isPersonal = await UserRepository.findUserById(idUser)
    if (!exerciseExists) throw new ExercisesErrors('ExerciseNotFoundExeption', 'Exercise not found', 404);

    if (exerciseExists.id_user !== idUser && !isPersonal?.personal) throw new AuthorizationError('AuthorizationExeption', 'You do not have permission to retrieve this exercise.', 403)
    
    return exerciseExists
}