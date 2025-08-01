import jwt from 'jsonwebtoken';
import moment from 'moment';
import UserModel from '../models/userModel.js';
import CategoryModel from '../models/categoryModel.js';
import PostsModel from '../models/postsModel.js';
import MiscModel from '../models/miscModel.js';
import { roleBadge } from '../utils/functions.js';

class PageController {
	static async renderPage(req, res, page, pageData = {}) {
		try {
			const data = {
				loggedIn: req.isLoggedIn,
				admin: req.isAdmin,
				moment,
				...pageData
			};

			res.render(`layouts/${page}`, data);
		} catch (error) {
			PageController.handleError(res, error, 'An error occurred while accessing the page.');
		}
	}


	static handleError(res, error, message) {
		console.error('Error:', error);
		res.status(500).send(message);
	}


	static async loadPage(req, res, page) {
		try {
			let pageData = {};

			switch (page) {
				case 'categories':
					const categories = await CategoryModel.displayCategories();
					pageData = { categories };
					break;

				case 'posts':
				case 'newPost':
					var categoryData = req.categoryData;
					pageData = { categoryData };

					if (page === 'posts') {
						const posts = await PostsModel.displayPosts(categoryData.id);
						pageData.posts = posts;
					}
					break;

				case 'settings':
					var userData = await UserModel.getUser(req.session.userID, null, null);
					pageData = { userData };
					break;

				case 'resetPassword':
					const token = req.query.token;
					// Verify the JWT token. If invalid, this will throw an error and be caught by the catch block.
					jwt.verify(token, process.env.JWT_SECRET);
					pageData = { token };
					break;

				case 'postContent':
					var categoryData = req.categoryData;
					const postID = req.postData.id;

					const totalCount = await MiscModel.getTotalCount('comments', 'post_id', postID); // Get total count of comments in the post to calculate pages
					const pagination = this.calculatePagination(req, totalCount);

					const postData = await PostsModel.displayPostContent(postID, req.session.userID);
					const postComments = await PostsModel.displayPostComments(postID, pagination.pageSize, pagination.offset);
					MiscModel.incrementCount('posts', 'views', postID);

					pageData = { 
						categoryData, 
						postData,
						postComments, 
						pagination
					};
					break;
				
				case 'userContent':
					var userData = req.userData;
					const latestPosts = await MiscModel.getLatestActivity('posts', 'user_id', userData.id);
					userData.role = roleBadge(userData.role);
					pageData = { userData, latestPosts };
			}

			await PageController.renderPage(req, res, page, pageData);

		} catch (error) {
			PageController.handleError(res, error, `An error occurred while accessing the ${page} page.`);
		}
	}


	static calculatePagination(req, totalCount) {
		const pageSize = 5;
		const currentPage = Math.max(1, parseInt(req.query.page, 10) || 1);
		const offset = (currentPage - 1) * pageSize;
		const totalPages = Math.ceil(totalCount / pageSize);

		const startPage = Math.max(1, currentPage - 2);
		const endPage = Math.min(totalPages, currentPage + 2);

		const pagination = { pageSize, startPage, page: currentPage, endPage, offset };
		return pagination;
	}
}

export default PageController;