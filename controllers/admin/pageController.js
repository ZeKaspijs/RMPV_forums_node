import DataModel from '../../models/dataModel.js';
import { capitalizeFirstLetter } from '../../utils/functions.js';

class AdminPageController {
	static async renderPage(req, res, page, additionalData = {}) {
		try {

			const data = {
				loggedIn: req.isLoggedIn,
				admin: req.isAdmin,
				layout: 'admin/index',
				...additionalData
			}

			res.render(page, data);
		} catch (error) {
			this.handleError(res, error, 'An error occurred while accessing the page.');
		}
	}

	static handleError(res, error, message) {
		console.error('Error:', error);
		res.status(500).send(message);
	}

	static async loadPage(req, res, page) {
		try {
			const searchQuery = req.query.q;
			const results = await DataModel.getAll(page, searchQuery);

			// If we request JSON data, we return it back to client-side and update with new fetched data. This is used for search.
			if (req.headers.accept && req.headers.accept.includes('application/json')) {
                res.json({ results });
				
            } else { // If user loads the page for the first time, render it.
				await this.renderPage(req, res, `admin/layouts/${page}`, { results });
			}

		} catch (error) {
			this.handleError(res, error, `An error occurred while accessing the ${page} page.`);
		}
	}

	static async loadCreatePage(req, res, page) {
		try {
			if (page === 'newPost') {
				var results = await DataModel.getAll('categories'); // Get all categories, so you can choose in which category post your post.
			}

			await this.renderPage(req, res, `admin/layouts/${page}`, { results: results || undefined });

		} catch (error) {
			this.handleError(res, error, 'An error occured while accessing the create page.');
		}
	}

	static async loadEditPage(req, res, page, data) {
		try {
			if (page === 'editPost') {
				var results = await DataModel.getAll('categories'); // Same as in loadCreatePage.
			}

			await this.renderPage(req, res, `admin/layouts/${page}`, { results: results || undefined, data });

		} catch (error) {
			this.handleError(res, error, 'An error occured while accessing the edit page.');
		}
	}
}

export default AdminPageController;