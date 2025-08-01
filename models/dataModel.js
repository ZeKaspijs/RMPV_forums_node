import connection from '../config/database.js';

class ContentModel {

	// General method for inserting data into any table
	static insertData(table, columns, values) {
		return new Promise((resolve, reject) => {
			const query = `INSERT INTO ?? (${columns.join(', ')}) VALUES (${values.map(() => '?').join(', ')})`;
			connection.query(query, [table, ...values], (error) => {
				if (error) {
					reject(error);
				} else {
					resolve();
				}
			});
		});
	}

	// General method for editing data in any table
	static editData(table, columns, values, whereClause, whereValues) {
		return new Promise((resolve, reject) => {
			const setClause = columns.map(col => `${col} = ?`).join(', ');
			const query = `UPDATE ?? SET ${setClause} WHERE ${whereClause}`;
			connection.query(query, [table, ...values, ...whereValues], (error) => {
				if (error) {
					reject(error);
				} else {
					resolve();
				}
			});
		});
	}

	// General method for deleting data from any table
	static deleteData(table, id) {
		return new Promise((resolve, reject) => {
			let query = '';

			if (table === 'categories') {
				// Deleting a category: delete posts in the category and comments in those posts
				query = `
					DELETE comments, posts, categories
					FROM categories
					LEFT JOIN posts ON posts.category_id = categories.id
					LEFT JOIN comments ON comments.post_id = posts.id
					WHERE categories.id = ?`;

			} else if (table === 'posts') {
				// Deleting a post: delete post and comments in the post
				query = `
					DELETE comments, posts
					FROM posts
					LEFT JOIN comments ON comments.post_id = posts.id
					WHERE posts.id = ?`;
				console.log(table, id);

			} else if (table === 'users') {
				// Deleting a user: delete users posts and comments
				query = `
					DELETE comments, posts, users
					FROM users
					LEFT JOIN posts ON posts.user_id = users.id
					LEFT JOIN comments ON comments.post_id = posts.id
					WHERE users.id = ?`;
			}

			connection.query(query, [id], (error) => {
				if (error) {
					reject(error);
				} else {
					resolve();
				}
			});
		});
	}

	static checkDuplicate(table, slug, categoryID) {
		return new Promise((resolve, reject) => {
			const query = 'SELECT id FROM ?? WHERE slug = ? AND id != ?';
			connection.query(query, [table, slug, categoryID], (error) => {
				if (error) {
					reject(error);

				} else {
					resolve()
				}
			});
		});
	}

	// Get all table results, if searchQuery is set, get all results matching the search query
	static getAll(table, searchQuery) {
		return new Promise((resolve, reject) => {
			const allowedTables = ['categories', 'posts', 'users'];

			if (!allowedTables.includes(table)) {
				return reject(new Error('Invalid table name'));
			}
	
			const params = [];
			let query;
	
			// Define queries based on table
			if (table === 'categories') {
				query = `SELECT * FROM categories`;
	
			} else if (table === 'posts') {
				query = `
					SELECT posts.*, categories.slug AS categorySlug, users.username AS username
					FROM posts
					LEFT JOIN categories ON posts.category_id = categories.id
					LEFT JOIN users ON posts.user_id = users.id
				`;
	
			} else if (table === 'users') {
				query = `SELECT id, username, email, role, image FROM users`; // Explicitly exclude password for safety
			}
	
			// Add search condition if provided
			if (searchQuery) {
				if (table === 'categories' || table === 'posts') {
					query += ` WHERE ${table}.title LIKE ?`;

				} else if (table === 'users') {
					query += ` WHERE username LIKE ?`;
				}

				params.push(`%${searchQuery}%`);
			}
	
			connection.query(query, params, (error, result) => {
				if (error) return reject(error);
				resolve(result);
			});
		});
	}
}

export default ContentModel;