import connection from '../config/database.js';

class UserModel {

	static getUser(userID = null, username = null, email = null) {
		return new Promise((resolve, reject) => {
			let query = 'SELECT * FROM users WHERE ';
			const conditions = [];
			const params = [];
	
			if (userID) {
				conditions.push('id = ?');
				params.push(userID);
			}
		
			if (username) {
				conditions.push('username = ?');
				params.push(username);
			}
		
			if (email) {
				conditions.push('email = ?');
				params.push(email);
			}
	
			// If no valid conditions, reject early
			if (conditions.length === 0) {
				return reject(new Error("At least one search parameter (userID, username, or email) must be provided."));
			}
	
			// Join conditions with AND
			query += conditions.join(' OR ') + ' LIMIT 1';
		
			connection.query(query, params, (error, results) => {
				if (error) {
					reject(error);
				} else {
					resolve(results[0]); // Return null if no result found
				}
			});
		});
	}        

	// Check if a user is an admin
	static isAdmin(userID) {
		return new Promise((resolve, reject) => {
			// If user is not logged in
			if (!userID) {
				return resolve(false);
			}

			const query = 'SELECT role FROM users WHERE id = ?';
			connection.query(query, [userID], (error, results) => {
				if (error) {
					reject(error);

				} else {
					if (results.length > 0 && results[0].role === 'admin') {
						resolve(true);

					} else {
						resolve(false);
					}
				}
			});
		});
	}
}

export default UserModel;