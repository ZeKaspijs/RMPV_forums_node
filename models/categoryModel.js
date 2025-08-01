import connection from '../config/database.js';

class CategoryModel {

	// Display categories for index page
	static displayCategories() {
		return new Promise((resolve, reject) => {
			const query = `
				WITH latest_posts AS (
					SELECT 
						category_id,
						id AS post_id,
						title,
						created_at,
						slug,
						user_id,
						ROW_NUMBER() OVER (PARTITION BY category_id ORDER BY created_at DESC) AS rn
					FROM 
						posts
				)

				SELECT 
					c.*,
					COUNT(p.id) AS post_count,
					lp.title AS latest_post_title,
					lp.created_at AS latest_post_created_at,
					lp.slug AS latest_post_slug,
					lpu.id AS latest_post_user_id,
					lpu.username AS latest_post_username,
					lpu.image AS latest_post_image
				FROM 
					categories c
				LEFT JOIN 
					posts p ON c.id = p.category_id
				LEFT JOIN 
					latest_posts lp ON c.id = lp.category_id AND lp.rn = 1
				LEFT JOIN
					users lpu ON lp.user_id = lpu.id
				GROUP BY 
					c.id, lp.title, lp.created_at, lp.slug, lpu.id, lpu.username, lpu.image
				ORDER BY
					c.id
			`;

			connection.query(query, (error, results) => {
				if (error) {
					reject(error);
				} else {
					resolve(results);
				}
			});
		});
	}

	// Check if category exists with the given slug
	static getCategory(categorySlug) {
		return new Promise((resolve, reject) => {
			const query = `SELECT * FROM categories WHERE slug = ?`;

			connection.query(query, [categorySlug], (error, results) => {
				if (error) {
					reject(error);
				} else {
					resolve(results[0]);
				}
			});
		});
	}
}

export default CategoryModel;