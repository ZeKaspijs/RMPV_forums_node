import express from 'express';
import DataController from '../controllers/dataController.js';
import PageController from '../controllers/pageController.js';
import { validateParams, userCanPost } from '../middleware/validation.js';
import { checkUserStatus, loggedIn } from '../middleware/users.js';
import { validatePost } from '../middleware/posts.js';

const router = express.Router();

router.use(checkUserStatus);

router.get('/:categorySlug', validateParams, (req, res) => PageController.loadPage(req, res, 'posts'));
router.get('/:categorySlug/post/:postSlug', validateParams, (req, res) => PageController.loadPage(req, res, 'postContent'));
router.get('/:categorySlug/new-post', loggedIn, validateParams, userCanPost, (req, res) => PageController.loadPage(req, res, 'newPost'));

router.post('/:categorySlug/create-post', loggedIn, validateParams, validatePost, (req, res) => DataController.manageData(req, res, 'posts', 'create'));
router.post('/:categorySlug/post/:postSlug/create-comment', loggedIn, validateParams, (req, res) => DataController.manageData(req, res, 'comments', 'create'));

export default router;