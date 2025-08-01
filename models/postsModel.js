import connection from '../config/database.js';

class PostsModel {

	// Display posts for specific category
	static displayPosts(categoryID) {
		return new Promise((resolve, reject) => {
			const query = `
				WITH latest_comments AS (
					SELECT 
						post_id,
						id AS comment_id,
						user_id AS comment_user_id,
						created_at AS comment_created_at,
						ROW_NUMBER() OVER (PARTITION BY post_id ORDER BY created_at DESC) AS rn
					FROM 
						comments
				)

				SELECT 
					p.*, 
					c.title AS category_title,
					c.description AS category_description,
					u.username AS author,
					lc.comment_user_id AS latest_comment_user_id,
					lcu.username AS latest_comment_username,
					lcu.image AS latest_comment_image,
					lc.comment_created_at AS latest_comment_created_at
				FROM 
					posts p 
				LEFT JOIN 
					categories c ON p.category_id = c.id
				LEFT JOIN
					users u ON p.user_id = u.id
				LEFT JOIN
					latest_comments lc ON p.id = lc.post_id AND lc.rn = 1
				LEFT JOIN
					users lcu ON lc.comment_user_id = lcu.id
				WHERE 
					p.category_id = ?
				ORDER BY
					p.created_at DESC
				`;

			connection.query(query, [categoryID], (error, results) => {
				if (error) {
					reject(error);
				} else {
					resolve(results);
				}
			});
		});
	}

	// Check if post exists in the specific category
	static getPost(postSlug, categorySlug) {
		return new Promise((resolve, reject) => {
			const query = `
				SELECT
					p.* 
				FROM
					posts p
				LEFT JOIN
					categories c ON p.category_id = c.id
				WHERE
					p.slug = ?
						AND
					c.slug = ?
			`;

			connection.query(query, [postSlug, categorySlug], (error, results) => {
				if (error) {
					reject(error);
				} else {
					resolve(results[0]);
				}
			})
		});
	}

	// Display post content
	static displayPostContent(postID, userID) {
		return new Promise((resolve, reject) => {
			const query = `
				WITH user_likes AS (
					SELECT COUNT(*) AS like_count
					FROM likes
					WHERE post_id = ?
				),
				user_like_status AS (
					SELECT EXISTS (
						SELECT 1 
						FROM likes 
						WHERE post_id = ? AND user_id = ?
					) AS has_liked
				)

				SELECT
					p.*,
					u.username AS author,
					ul.like_count AS likes,
					uls.has_liked AS user_liked
				FROM
					posts p
				LEFT JOIN
					users u ON p.user_id = u.id
				LEFT JOIN
					user_likes ul ON 1 = 1
				LEFT JOIN
					user_like_status uls ON 1 = 1
				WHERE
					p.id = ?
			`;

			connection.query(query, [postID, postID, userID, postID], (error, results) => {
				if (error) {
					reject(error);
				} else {
					resolve(results[0]);
				}
			});
		});
	}

	// Display comments for the specific post
	static displayPostComments(postID, pageSize, offset) {
		return new Promise((resolve, reject) => {
			const query = `
				SELECT
					c.*,
					u.image as user_image,
					u.username as user_name
				FROM
					comments c
				LEFT JOIN
					posts p ON c.post_id = p.id
				LEFT JOIN
					users u ON c.user_id = u.id
				WHERE
					p.id = ?
				ORDER BY
					created_at DESC
				LIMIT ? OFFSET ?
			`;

			connection.query(query, [postID, pageSize, offset], (error, results) => {
				if (error) {
					reject(error);
				} else {
					resolve(results);
				}
			})
		});
	}
}

export default PostsModel;