
const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const {isguest, checkUser} = require("../middleware/authMiddleware");


router.get('/RegisterPage',isguest, authController.RegisterPage);
router.get('/loginPage',isguest, authController.loginPage);
router.get("/logout", checkUser, authController.logout);
router.post("/auth/verify-otp", authController.verifyOtp);

router.post('/login',authController.login);
router.post('/register',authController.register);

module.exports = router;