import express from 'express';
import AdminPageController from '../controllers/admin/pageController.js';
import DataController from '../controllers/dataController.js';
import { checkUserStatus, loggedIn, hasPermission, validateUser } from '../middleware/users.js';
import { validateParams } from '../middleware/validation.js';
import { validateCategory } from '../middleware/categories.js';
import { validatePost } from '../middleware/posts.js';

const router = express.Router();

router.use(loggedIn, checkUserStatus, hasPermission);

// Route, goes though middleware (if there is any), proceeds to controller.
router.get('/categories', (req, res) => AdminPageController.loadPage(req, res, 'categories'));
router.get('/posts', (req, res) => AdminPageController.loadPage(req, res, 'posts'));
router.get('/users', (req, res) => AdminPageController.loadPage(req, res, 'users'));

router.get('/categories/new-category', (req, res) => AdminPageController.loadCreatePage(req, res, 'newCategory'));
router.get('/posts/new-post',  (req, res) => AdminPageController.loadCreatePage(req, res, 'newPost'));
router.get('/users/new-user',  (req, res) => AdminPageController.loadCreatePage(req, res, 'newUser'));

router.get('/category/:categorySlug/edit-category', validateParams, (req, res) => AdminPageController.loadEditPage(req, res, 'editCategory', req.categoryData));
router.get('/category/:categorySlug/post/:postSlug/edit-post', validateParams, (req, res) => {
    const data = {
        categoryData: req.categoryData,
        postData: req.postData
    };
    AdminPageController.loadEditPage(req, res, 'editPost', data);
});
router.get('/user/:username/edit-user', validateParams, (req, res) => AdminPageController.loadEditPage(req, res, 'editUser', req.userData));

router.post('/categories/create-category', validateCategory, (req, res) => DataController.manageData(req, res, 'categories', 'create'));
router.put('/category/:categorySlug/edit-category', validateCategory, validateParams, (req, res) => DataController.manageData(req, res, 'categories', 'edit'));
router.delete('/categories/delete-category', (req, res) => DataController.manageData(req, res, 'categories', 'delete'));

router.post('/posts/create-post', validatePost, (req, res) => DataController.manageData(req, res, 'posts', 'create'));
router.put('/category/:categorySlug/post/:postSlug/edit-post', validatePost, validateParams, (req, res) => DataController.manageData(req, res, 'posts', 'edit'));
router.delete('/posts/delete-post', (req, res) => DataController.manageData(req, res, 'posts', 'delete'));

router.post('/users/create-user', validateUser, (req, res) => DataController.manageData(req, res, 'users', 'create'));
router.put('/user/:username/edit-user', validateUser, validateParams, (req, res) => DataController.manageData(req, res, 'users', 'edit'));
router.delete('/users/delete-user', (req, res) => DataController.manageData(req, res, 'users', 'delete'));

export default router;