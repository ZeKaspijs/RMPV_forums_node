import express from 'express';
import UserController from '../controllers/userController.js';
import { loggedIn, notLoggedIn } from '../middleware/users.js';
import { validateSignup } from '../middleware/signup.js';
import { validateLogin } from '../middleware/login.js';
import { validateForgotPassword, validateResetPassword } from '../middleware/forgotPassword.js';

const router = express.Router();

// Route, goes though middleware (if there is any), proceeds to controller.
router.post('/signup', validateSignup, UserController.signup);
router.post('/login', validateLogin, UserController.login);
router.get('/logout', loggedIn, UserController.logout);

router.post('/forgot-password', validateForgotPassword, UserController.forgotPassword); // Forgot Password Form Fetch Request
router.post('/reset-password', validateResetPassword, UserController.resetPassword); // Reset Password Form Fetch Request

router.get('/verify', notLoggedIn, UserController.confirmEmailVerification);

export default router;