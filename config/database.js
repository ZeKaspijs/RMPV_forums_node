import mysql from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();


// Create a connection pool
const connection = mysql.createPool({
	host: process.env.DB_HOST,
	user: process.env.DB_USER,
	password: process.env.DB_PASSWORD,
	database: process.env.DB_NAME
});


// Function to create the database
function createDatabase() {
	connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`, (error) => {
		if (error) {
			console.error('Error creating database:', error);
			return;
		}
		console.log('Database created successfully');

		// Use the newly created database
		connection.query(`USE ${process.env.DB_NAME}`, (error) => {
			if (error) {
				console.error('Error reconnecting to the database:', error);
				return;
			}
			console.log('Reconnected to the newly created database');

			// Create the tables
			createTable('users', usersTable);
			createTable('categories', categoriesTable);
			createTable('posts', postsTable);
			createTable('comments', commentsTable);
			createTable('likes', likesTable);
		});
	});
}


// Function to create a table
function createTable(tableName, tableDefinition) {
	const createTableQuery = `
		CREATE TABLE IF NOT EXISTS ${tableName} (
			${tableDefinition}
		)
	`;

	connection.query(createTableQuery, (error) => {
		if (error) {
			console.error(`Error creating table ${tableName}:`, error);
			return;
		}
		console.log(`Table ${tableName} created successfully`);
	});
}


// Database tables
const usersTable = `
	id INT AUTO_INCREMENT PRIMARY KEY,
	username VARCHAR(33) NOT NULL,
	email VARCHAR(33) NOT NULL,
	password VARCHAR(155) NOT NULL,
	role VARCHAR(33) DEFAULT 'user',
	total_posts INT DEFAULT 0,
	total_comments INT DEFAULT 0,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	image VARCHAR(255) DEFAULT '/uploads/default.jpg'
`;

const categoriesTable = `
	id INT AUTO_INCREMENT PRIMARY KEY,
	title VARCHAR(33) NOT NULL,
	description VARCHAR(122) NOT NULL,
	options JSON,
	slug VARCHAR(33) NOT NULL
`;

const postsTable = `
	id INT AUTO_INCREMENT PRIMARY KEY,
	title VARCHAR(33) NOT NULL,
	content TEXT NOT NULL,
	options JSON,
	category_id INT,
	user_id INT,
	views INT DEFAULT 0,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	slug VARCHAR(33) NOT NULL,
	FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
	FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
`;

const commentsTable = `
	id INT AUTO_INCREMENT PRIMARY KEY,
	content TEXT NOT NULL,
	post_id INT,
	user_id INT,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
	FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
`;

const likesTable = `
	id INT AUTO_INCREMENT PRIMARY KEY,
	user_id INT,
	post_id INT,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
	FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
`;


// Call the createDatabase function to set up the database and tables
createDatabase();

export default connection;