import CategoryModel from '../models/categoryModel.js';
import PostsModel from '../models/postsModel.js';
import UserModel from '../models/userModel.js';

export async function validateParams(req, res, next) {
	try {
		const { categorySlug, postSlug, username } = req.params;

		// Check if category slug is present
		if (categorySlug) {
			const categoryResults = await CategoryModel.getCategory(categorySlug);

			if (categoryResults) {
				req.categoryData = categoryResults;
			} else {
				return res.status(400).send('This category doesn\'t exist!');
			}
		}

		// Check if post slug is present
		if (postSlug) {
			const postResults = await PostsModel.getPost(postSlug, categorySlug);

			if (postResults) {
				req.postData = postResults;
			} else {
				return res.status(400).send('This post doesn\'t exist!');
			}
		}

		// Check if username is present
		if (username) {
			const userResults = await UserModel.getUser(null, username, null);

			if (userResults) {
				req.userData = userResults;
			} else {
				return res.status(400).send('This user doesn\'t exist!');
			}
		}
		next();

	} catch (error) {
		console.error('Error:', error);
		res.status(500).send('Error while validating data.');
	}
}


export async function userCanPost(req, res, next) {
	try {
		if (req.categoryData.options.disablePosts && !req.isAdmin) {
			return res.status(401).send('Unauthorized access.');
		}
		next();

	} catch (error) {
		console.error('Error:', error);
		res.status(500).send('Error while validating data.');
	}
}