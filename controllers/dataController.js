import bcrypt from 'bcryptjs';
import DataModel from '../models/dataModel.js';
import SettingsModel from '../models/settingsModel.js';
import MiscModel from '../models/miscModel.js';
import { slugify } from '../utils/functions.js';

class DataController {
	
	static async manageData(req, res, type, mode) {
		try {
			const table = tableTypes[type];
			if (!table) {
				return res.status(400).json({ error: 'Invalid table type' });
			}

			const data = type === 'users' ? await table.fields(req.body, req) : table.fields(req.body, req); // Deal with asynchronous because of bcrypt..

			if (table.getData && type !== 'comments') {
				if (type !== 'users') {
					var result = await table.getData(type, data.slug, data.id);

				} else {
					var result = await table.getData(data.username, data.email, data.id);
				}

				if (result) {
					return res.status(400).json({ error: `${type.charAt(0).toUpperCase() + type.slice(1)} with this name already exists!` });
				}
			}

			if (mode === 'create' || mode === 'edit') {
				await table.modifyData(data, mode);
				return res.status(200).json({ success: `${type.charAt(0).toUpperCase() + type.slice(1)} modified successfully.` });
			}

			if (mode === 'delete') {
				await table.deleteData(type, req.body.id);
				return res.status(200).json({ success: `${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully.` });
			}

		} catch (error) {
			console.error('Error:', error);
			res.status(500).json({ error: `An error occurred while submitting the ${type}.` });
		}
	}

	// Method for modifying categories
	static modifyCategory(data, mode) {
		const columns = ['title', 'description', 'options', 'slug'];
		const values = [data.title, data.description, data.options, data.slug];

		if (mode === 'create') {
			return DataModel.insertData('categories', columns, values);
			
		} else if (mode === 'edit') {
			return DataModel.editData('categories', columns, values, 'id = ?', [data.id]);
		}
	}

	// Method for modifying posts
	static modifyPost(data, mode) {
		const columns = ['title', 'content', 'options', 'user_id', 'category_id', 'slug'];
		const values = [data.title, data.content, data.options, data.userID, data.categoryID, data.slug];

		if (mode === 'create') {
			return DataModel.insertData('posts', columns, values)
				.then(() => MiscModel.incrementCount('users', 'total_posts', data.userID));

		} else if (mode === 'edit') {
			return DataModel.editData('posts', columns, values, 'id = ?', [data.id]);
		}
	}

	// Method for modifying comments
	static modifyComment(data, mode) {
		const columns = ['content', 'user_id', 'post_id'];
		const values = [data.content, data.userID, data.postID];

		if (mode === 'create') {
			return DataModel.insertData('comments', columns, values)
				.then(() => MiscModel.incrementCount('users', 'total_comments', data.userID));

		} else if (mode === 'edit') {
			return DataModel.editData('comments', columns, values, 'id = ?', [data.id]);
		}
	}

	// Method for modifying users
	static modifyUser(data, mode) {
		const columns = ['username', 'email', 'role'];
		const values = [data.username, data.email, data.role];

		if (data.hash !== undefined) {
			columns.push('password');
			values.push(data.hash);
		}

		if (mode === 'create') {
			return DataModel.insertData('users', columns, values);

		} else if (mode === 'edit') {
			return DataModel.editData('users', columns, values, 'id = ?', [data.id]);
		}
	}
}

const tableTypes = {
	categories: {
		getData: DataModel.checkDuplicate,
		modifyData: DataController.modifyCategory,
		deleteData: DataModel.deleteData,
		fields: (body) => ({
			id: body.id,
			title: body.title,
			description: body.description,
			options: JSON.stringify(body.options),
			slug: body.title ? slugify(body.title) : null
		}),
	},

	posts: {
		getData: DataModel.checkDuplicate,
		modifyData: DataController.modifyPost,
		deleteData: DataModel.deleteData,
		fields: (body, req) => ({
			id: body.id,
			title: body.title,
			content: body.content,
			options: JSON.stringify(body.options),
			userID: req.session.userID,
			categoryID: body.categoryID,
			slug: body.title ? slugify(body.title) : null
		}),
	},

	comments: {
		getData: DataModel.checkDuplicate,
		modifyData: DataController.modifyComment,
		fields: (body, req) => ({
			id: body.id,
			content: body.content,
			userID: req.session.userID,
			postID: req.postData.id,
		}),
	},

	users: {
		getData: SettingsModel.checkDuplicateUser,
		modifyData: DataController.modifyUser,
		deleteData: DataModel.deleteData,
		fields: async (body) => ({
			id: body.id,
			username: body.username,
			email: body.email,
			role: body.role,
			hash: body.password ? await bcrypt.hash(body.password, 10) : undefined // Add hash if only password is provided
		})
	}			
};

export default DataController;