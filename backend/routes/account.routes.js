import express from 'express';
import { getBalance } from "../controllers/account.controller.js";
import authMiddleware from '../middleware/auth.middleware.js';
import { transferMoney } from "../controllers/account.controller.js";
import { searchUser } from "../controllers/account.controller.js";
import { getTransactions } from "../controllers/account.controller.js";

const router = express.Router();

router.get("/balance", authMiddleware, getBalance);
router.post("/transfer", authMiddleware, transferMoney);
router.get("/search", authMiddleware, searchUser);
router.get("/transactions", authMiddleware, getTransactions);

export default router;