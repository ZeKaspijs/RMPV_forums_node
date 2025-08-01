document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('login-form');
    const errorMessageElement = document.getElementById('error');

    form.addEventListener('submit', function(event) {
        event.preventDefault(); // Prevent form submission

        const button = document.getElementById('submit');
        const buttonText = document.getElementById('buttonText');
		const loadingSpinner = document.getElementById('loadingSpinner');

		// Hide the text and show the loading spinner
		buttonText.style.display = 'none';
		loadingSpinner.style.display = 'inline-block';
        button.disabled = true;

        const { email, password } = form.elements;
        const formData = {
            email: email.value.trim(),
            password: password.value.trim()
        }

        fetch('/auth/login', {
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
				window.location.href = '/';
			}
		})
        .finally(() => {
            // Hide the loading spinner and show text again
			buttonText.style.display = 'inline-block';
			loadingSpinner.style.display = 'none';
            button.disabled = false;
        })
        .catch(error => {
            console.error('Error:', error);
        });
    });
});

// Show password function in login form
function showPassword() {
    var passwordField = document.getElementById('password');

    passwordField.type === 'password' ? passwordField.type = 'text' : passwordField.type = 'password';
}