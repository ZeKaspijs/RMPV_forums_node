document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('forgot-password-form');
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

        let errorMessages = [];

        const formData = {
            email: form.elements.email.value.trim()
        }

        fetch('/auth/forgot-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                errorMessages.push(data.error);
                errorMessageElement.innerHTML = '';

                errorMessages.forEach(message => {
                    let errorLine = document.createElement('li');
                    errorLine.textContent = message;
                    errorMessageElement.appendChild(errorLine);
                });

                errorMessageElement.classList.add('alert', 'alert-danger', 'slide-in');
                
            } else {
                showModal('infoModal', 'Forgot Password', 'Please check your email for a link to change your password!');
                form.elements.email.value = ''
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