import { Router } from "express";
import { handleSignIn, handleMe, handleRegister, handleSignout } from "../controller/auth.js";
import { authenticate } from "../middleware/auth.middleware.js";
const router = Router();
router.post("/register", handleRegister);
router.post("/signin", handleSignIn);
router.post("/signout", authenticate, handleSignout);
router.get("/me", authenticate, handleMe);
export default router;
//# sourceMappingURL=auth.routes.js.map