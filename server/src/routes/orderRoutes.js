import { Router } from "express";
import {
  createOrder,
  myOrders,
  getOrder,
  listAllOrders,
  updateOrderStatus,
  updateOrderAddress,
} from "../controllers/orderController.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.post("/", requireAuth, asyncHandler(createOrder));
router.get("/mine", requireAuth, asyncHandler(myOrders));
router.get("/all", requireAuth, requireAdmin, asyncHandler(listAllOrders));
router.get("/:id", requireAuth, asyncHandler(getOrder));
router.put("/:id/status", requireAuth, requireAdmin, asyncHandler(updateOrderStatus));
router.put("/:id/address", requireAuth, asyncHandler(updateOrderAddress));

export default router;
