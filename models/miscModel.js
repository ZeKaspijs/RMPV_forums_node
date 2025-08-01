import connection from '../config/database.js';

class MiscModel {

	// Get total count of table columns (used for post count, etc.)
	static getTotalCount(table, key, value) {
		return new Promise((resolve, reject) => {
			const query = `SELECT COUNT(id) AS count FROM ?? WHERE ?? = ?`;

			connection.query(query, [table, key, value], (error, results) => {
				if (error) return reject(error);
				resolve(results[0].count);
			});
		});
	}

	// Increase count for specific column (post views, total posts)
	static incrementCount(table, column, id) {
		return new Promise((resolve, reject) => {
			const query = `UPDATE ?? SET ?? = ?? + 1 WHERE id = ?`;

			connection.query(query, [table, column, column, id], (error) => {
				if (error) {
					reject(error);
				} else {
					resolve();
				}
			});
		});
	}

	// Get users latest posts, comments, etc.
	static getLatestActivity(table, key, value) {
		return new Promise((resolve, reject) => {
			const query = `SELECT * FROM ?? WHERE ?? = ? ORDER BY created_at DESC LIMIT 5`;

			connection.query(query, [table, key, value], (error, results) => {
				if (error) return reject(error);
				resolve(results);
			});
		});
	}

	// Check if user has liked the specific post or comment.
	static hasLiked(userID, column, columnID) {
		return new Promise((resolve, reject) => {
			const query = `SELECT 1 FROM likes WHERE user_id = ? AND ?? = ?`;

			connection.query(query, [userID, column, columnID], (error, result) => {
				if(error) {
					reject(error);

				} else if(result.length === 0) {
					const insertQuery = `INSERT INTO likes (??, user_id) VALUES (?, ?)`;

					connection.query(insertQuery, [column, columnID, userID], (error) => {
						if(error) {
							reject(error);
						} else {
							resolve('Like added!');
						}
					})

				} else {
					const deleteQuery = `DELETE FROM likes WHERE user_id = ? AND ?? = ?`;

					connection.query(deleteQuery, [userID, column, columnID], (error) => {
						if(error) {
							reject(error);
						} else {
							resolve('Like removed!');
						}
					})
				}
			})
		})
	}
}

export default MiscModel;