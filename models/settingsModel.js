import connection from '../config/database.js';

class SettingsModel {

    // Check if a user that is not himself exists with the same username or email
    static checkDuplicateUser(username, email, userID) {
        return new Promise((resolve, reject) => {
            const query = 'SELECT * FROM users WHERE (username = ? OR email = ?) AND id != ?';
            connection.query(query, [username, email, userID], (error, results) => {
                if (error) {
                    reject(error);
                    
                } else {
                    resolve(results[0]);
                }
            });
        });
    }

    // Get users password
    static getOldPassword(userID) {
        return new Promise((resolve, reject) => {
            const query = 'SELECT password FROM users WHERE id = ?';
            connection.query(query, [userID], (error, results) => {
                if(error) {
                    reject(error)

                } else {
                    resolve(results[0]);
                }
            })
        })
    }
}

export default SettingsModel;