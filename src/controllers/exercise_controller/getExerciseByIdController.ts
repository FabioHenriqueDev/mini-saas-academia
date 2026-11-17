import type { RequestHandler } from "express";
import { ExercisesErrors } from "../../errors/exerciseErrors";
import * as ExerciseService from '../../services/exercise_services/getExerciseByIdService'
import { AuthorizationError } from "../../errors/authorizationError";


export const getExerciseByID: RequestHandler = async (req, res) => {
    const { id } = req.params as { id: string};
    const  idNumber = Number(id);
    const idUser = req.user.id;
    
    console.log(idUser)
    try{
        const exercise = await ExerciseService.getExerciseById(idNumber, idUser)
        return res.status(200).json({sucess: true, exercise});
    } catch(error) {
        if(error instanceof ExercisesErrors || error instanceof AuthorizationError ){
            console.log(error);
            return res.status(error.statusCode).json({ error: error.message });
        } else {
            res.status(500).json({ error });
            console.log(error);
        };
        
    };
}