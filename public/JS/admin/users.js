document.addEventListener('DOMContentLoaded', () => {
	const searchBar = document.getElementById('searchBar');
	const deleteUser = document.querySelector('#confirmModal .btn-primary');
	const usersTableBody = document.querySelector('table tbody');

	searchBar.addEventListener('input', () => {
		const query = searchBar.value.trim();

		fetch(`/admin/users?q=${encodeURIComponent(query)}`, { // Fetch new data using custom query
			method: 'GET',
			headers: {
				'Accept': 'application/json'
			}
		})
		.then(response => response.json())
		.then(data => {
			usersTableBody.innerHTML = ''; // Clear existing data

			data.results.forEach(user => {
				const row = document.createElement('tr');
				row.innerHTML = `
					<td>${user.username}</td>
					<td>${user.email}</td>
                    <td>${user.role}</td>
					<td><img width="50" height="50" src="${user.image}"></a></td>
					<td><a href="/user/${user.username}" class="text-decoration-none">View Profile</a></td>
					<td>
						<a href="/admin/user/${user.username}/edit-user" class="btn btn-primary">
							<span class="material-icons align-middle">edit</span>
						</a>
						<button class="btn btn-danger" id="delete-user" data-id="${user.id}">
							<span class="material-icons align-middle">delete</span>
						</button>
					</td>
				`;

				usersTableBody.appendChild(row);
			});
		})
		.catch(error => {
			console.error('Error:', error);
		});
	});


	usersTableBody.addEventListener('click', (event) => {
		const deleteButton = event.target.closest('#delete-user');
		if (deleteButton) {
			deleteUser.dataset.id = deleteButton.dataset.id; // Get closest delete button id="delete-user", that means clicked buttons row, set models buttons id dataset to id so we can transfer the id further.
			showModal('confirmModal', 'Delete User', 'Are you sure you want to delete this user?');
		}
	});


	deleteUser.addEventListener('click', () => {

		fetch(`/admin/users/delete-user`, {
			method: 'DELETE',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ id: deleteUser.dataset.id })
		})
		.then(response => response.json())
		.then(() => {
			showModal('infoModal', 'Delete User', 'User has been deleted successfully!');
		})
		.catch(error => {
			showModal('infoModal', 'Delete User', error.message);
		});
	});

	document.getElementById('infoModal').addEventListener('hidden.bs.modal', function () {
		window.location.replace('/admin/users');
	});
});