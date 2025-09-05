import { Router } from "express";
import {registerUser , loginUser} from "../controllers/usercontroller"

const router = Router();
router.post("/register" , registerUser)
router.post("/login" , loginUser)


export default router;