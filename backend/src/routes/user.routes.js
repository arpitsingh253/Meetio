import { Router } from "express";
import { addToHistory, getUserHistory, login, register } from "../controllers/user.controller.js";
import { isRoomActive } from "../controllers/socketmanager.js";

const router = Router();

router.route("/login").post(login);
router.route("/register").post(register);
router.route("/add_to_activity").post(addToHistory)
router.route("/get_all_activity").get(getUserHistory)
router.route("/check_meeting/:code").get((req,res)=>{
    res.listenerCount({exists: isRoomActive(req.params.code)})
});

export default router;