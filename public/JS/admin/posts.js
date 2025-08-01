document.addEventListener('DOMContentLoaded', () => {
	const searchBar = document.getElementById('searchBar');
	const deletePost = document.querySelector('#confirmModal .btn-primary');
	const postsTableBody = document.querySelector('table tbody');

	searchBar.addEventListener('input', () => {
		const query = searchBar.value.trim();

		fetch(`/admin/posts?q=${encodeURIComponent(query)}`, { // Fetch new data using custom query
			method: 'GET',
			headers: {
				'Accept': 'application/json'
			}
		})
		.then(response => response.json())
		.then(data => {
			postsTableBody.innerHTML = ''; // Clear existing data

			data.results.forEach(post => {
				const row = document.createElement('tr');
				row.innerHTML = `
					<td>${post.title}</td>
					<td><a href="/category/${post.categorySlug}/post/${post.slug}" class="text-decoration-none" target="_blank">View Post</a></td>
					<td>${post.categorySlug}</td>
                    <td>${post.username}</td>
					<td>
						${Object.entries(post.options).map(([key, value]) => `
							<p><strong>${key}:</strong> ${value}</p>
						`).join('')}
					</td>
					<td>
						<a href="/admin/category/${post.categorySlug}/post/${post.slug}/edit-post" class="btn btn-primary">
							<span class="material-icons align-middle">edit</span>
						</a>
						<button class="btn btn-danger" id="delete-post" data-id="${post.id}">
							<span class="material-icons align-middle">delete</span>
						</button>
					</td>
				`;

				postsTableBody.appendChild(row);
			});
		})
		.catch(error => {
			console.error('Error:', error);
		});
	});


	postsTableBody.addEventListener('click', (event) => {
		const deleteButton = event.target.closest('#delete-post');
		if (deleteButton) {
			deletePost.dataset.id = deleteButton.dataset.id; // Get closest delete button id="delete-post", that means clicked buttons row, set models buttons id dataset to id so we can transfer the id further.
			showModal('confirmModal', 'Delete Post', 'Are you sure you want to delete this post?');
		}
	});


	deletePost.addEventListener('click', () => {

		fetch(`/admin/posts/delete-post`, {
			method: 'DELETE',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ id: deletePost.dataset.id })
		})
		.then(response => response.json())
		.then(() => {
			showModal('infoModal', 'Delete Post', 'Post has been deleted successfully!');
		})
		.catch(error => {
			showModal('infoModal', 'Delete Post', error.message);
		});
	});

	document.getElementById('infoModal').addEventListener('hidden.bs.modal', function () {
		window.location.replace('/admin/posts');
	});
});