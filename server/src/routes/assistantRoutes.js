import { Router } from "express";
import { chat } from "../controllers/assistantController.js";
import { attachUserIfPresent } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.post("/chat", attachUserIfPresent, asyncHandler(chat));

export default router;
