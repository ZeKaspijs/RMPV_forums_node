import express from 'express';
import PageController from '../controllers/pageController.js';
import { loggedIn, notLoggedIn } from '../middleware/users.js';
import { checkUserStatus } from '../middleware/users.js';
import { validateParams } from '../middleware/validation.js';

const router = express.Router();

router.use(checkUserStatus);

router.get('/', (req, res) => PageController.loadPage(req, res, 'categories'));
router.get('/signup', notLoggedIn, (req, res) => PageController.loadPage(req, res, 'signup'));
router.get('/login', notLoggedIn,  (req, res) => PageController.loadPage(req, res, 'login'));
router.get('/settings', loggedIn, (req, res) => PageController.loadPage(req, res, 'settings'));
router.get('/forgot-password', notLoggedIn, (req, res) => PageController.loadPage(req, res, 'forgotPassword'));
router.get('/reset-password', notLoggedIn, (req, res) => PageController.loadPage(req, res, 'resetPassword'));
router.get('/user/:username', validateParams, (req, res) => PageController.loadPage(req, res, 'userContent'));

export default router;