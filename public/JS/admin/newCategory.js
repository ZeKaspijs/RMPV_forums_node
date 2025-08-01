document.addEventListener('DOMContentLoaded', () => {

        const form = document.getElementById('new-category-form');
        const errorMessageElement = document.getElementById('error');
        const disablePosts = document.getElementById('disablePosts');

        form.addEventListener('submit', function(event) {
            event.preventDefault();

            const button = document.getElementById('submit');
            const buttonText = document.getElementById('buttonText');
            const loadingSpinner = document.getElementById('loadingSpinner');

            // Hide the text and show the loading spinner
            buttonText.style.display = 'none';
            loadingSpinner.style.display = 'inline-block';
            button.disabled = true;

            const formData = {
                title: form.elements.title.value.trim(),
                description: form.elements.description.value.trim(),
                options: { 
                    "disablePosts": disablePosts.checked
                }
            }

            fetch(`/admin/categories/create-category`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            })
            .then(response => response.json())
            .then(data => {
                if (data.error) {
                    // Display server-side validation errors
                    errorMessageElement.innerHTML = ''; // Clear the error message
                    const errorMessages = Array.isArray(data.error) ? data.error : [data.error];

                    errorMessages.forEach(message => {
                        let errorLine = document.createElement('li');
                        errorLine.textContent = message;
                        errorMessageElement.appendChild(errorLine);
                    });

                    errorMessageElement.classList.add('alert', 'alert-danger', 'slide-in');

                } else {
                    showModal('infoModal', 'New Category', 'Category has been submitted successfully!');
                }
            })
            .finally(() => {
                // Hide the loading spinner and show text again
                buttonText.style.display = 'inline-block';
                loadingSpinner.style.display = 'none';
                button.disabled = false;
            })
            .catch(error => {
                showModal('infoModal', 'New Category', error.message);
            });
        });

    document.getElementById('infoModal').addEventListener('hidden.bs.modal', function () {
		window.location.replace('/admin/categories');
	})
});