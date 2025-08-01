document.addEventListener('DOMContentLoaded', () => {

    const form = document.getElementById('new-user-form');
    const errorMessageElement = document.getElementById('error');

    form.addEventListener('submit', function(event) {
        event.preventDefault();

        const button = document.getElementById('submit');
        const buttonText = document.getElementById('buttonText');
        const loadingSpinner = document.getElementById('loadingSpinner');

        // Hide the text and show the loading spinner
        buttonText.style.display = 'none';
        loadingSpinner.style.display = 'inline-block';
        button.disabled = true;

        const { username, email, password, role } = form.elements;
        const formData = {
            username: username.value.trim(),
            email: email.value.trim(),
            password: password.value.trim(),
            role: role.value
        }

        console.log(formData);

        fetch(`/admin/users/create-user`, {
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
                showModal('infoModal', 'New User', 'New user has been submitted successfully!');
            }
        })
        .finally(() => {
            // Hide the loading spinner and show text again
            buttonText.style.display = 'inline-block';
            loadingSpinner.style.display = 'none';
            button.disabled = false;
        })
        .catch(error => {
            showModal('infoModal', 'New User', error.message);
        });
    });

    document.getElementById('infoModal').addEventListener('hidden.bs.modal', function () {
		window.location.replace('/admin/users');
	})
});