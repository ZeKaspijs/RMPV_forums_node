document.addEventListener('DOMContentLoaded', () => {
    const searchBar = document.getElementById('searchBar');
    const deleteCategory = document.querySelector('#confirmModal .btn-primary');
    const categoriesTableBody = document.querySelector('table tbody');

    searchBar.addEventListener('input', () => {
        const query = searchBar.value.trim();

        fetch(`/admin/categories?q=${encodeURIComponent(query)}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        })
        .then(response => response.json())
        .then(data => {
            categoriesTableBody.innerHTML = ''; // Clear existing data

            data.results.forEach(category => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${category.title}</td>
                    <td>${category.description}</td>
                    <td>
						${Object.entries(category.options).map(([key, value]) => `
							<p><strong>${key}:</strong> ${value}</p>
						`).join('')}
					</td>
                    <td>
                        <a href="/admin/category/${category.slug}/edit-category" class="btn btn-primary">
                            <span class="material-icons align-middle">edit</span>
                        </a>
                        <button class="btn btn-danger" id="delete-category" data-id="${category.id}">
                            <span class="material-icons align-middle">delete</span>
                        </button>
                    </td>
                `;
                categoriesTableBody.appendChild(row);
            });
        })
        .catch(error => {
            console.error('Error:', error);
        });
    });


    categoriesTableBody.addEventListener('click', (event) => {
        const deleteButton = event.target.closest('#delete-category');
        if (deleteButton) {
            deleteCategory.dataset.id = deleteButton.dataset.id; // Get closest delete button id="delete-category", that means clicked buttons row, set models buttons id dataset to id so we can transfer the id further.
            showModal('confirmModal', 'Delete Category', 'Are you sure you want to delete this category?');
        }
    });


    deleteCategory.addEventListener('click', () => {
        const formData = { id: deleteCategory.dataset.id }; // Retrieve the category id from form data-* attribute.

        fetch(`/admin/categories/delete-category`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        })
        .then(response => response.json())
        .then(() => {
            showModal('infoModal', 'Delete Category', 'Category has been deleted successfully!');
        })
        .catch(error => {
            showModal('infoModal', 'Delete Category', error.message);
        });
    });

    document.getElementById('infoModal').addEventListener('hidden.bs.modal', function () {
        window.location.replace('/admin/categories');
    });
});