document.addEventListener('DOMContentLoaded', () => {
	// Account settings tab
	const accountSettingsForm = document.getElementById('account-settings-form');
	const previewImage = document.getElementById('preview-image');
	const overlay = document.querySelector('.overlay');
	const fileInput = document.getElementById('file-input');
	const resetChanges = document.getElementById('reset-changes');

	// Security tab
	const securityForm = document.getElementById('security-form');
	const deleteAccount = document.querySelector('#confirmModal .btn-primary');

	// Click to upload overlay
	overlay.addEventListener('click', function() {
		fileInput.click();
	})

	// Picture preview
	fileInput.addEventListener('change', function(event) {
		if (event.target.files[0]) {
			var reader = new FileReader();
			reader.onload = function(e) {
				previewImage.src = e.target.result;
			}
			reader.readAsDataURL(event.target.files[0]);
		}
	});

	// Save changes, including the uploaded image
	accountSettingsForm.addEventListener('submit', function(event) {
		event.preventDefault();

		if (fileInput.files && fileInput.files[0]) {
			
			const formData = new FormData();
			formData.append('profileImage', fileInput.files[0]);

			fetch('/settings/upload-image', {
				method: 'POST',
				body: formData
			  })
			.then(async response => {
				// Check if response from server is okay before we continue to upload.
				if (!response.ok) {
					const data = await response.json();
					throw new Error(data.error || `Upload failed with status: ${response.status}`);
				}
				return response.json();
			})
			.then(data => {
				
				var imagePath = data.fileUrl; // Save the uploaded image URL
				submitForm(imagePath);
			})
			.catch(error => {
				console.error('Error:', error);
				showModal('infoModal', 'Image Upload Failed', error.message);
			});
			
		} else {
			// If no new image is selected, use the current image path
			var imagePath = previewImage.src;
			submitForm(imagePath);
		}
	});

	// Submit changes form
	function submitForm(imagePath) {

		const { username, email } = accountSettingsForm.elements;
		const formData = {
			username: username.value.trim(),
			email: email.value.trim(),
			image: imagePath
		};

		fetch('/settings/update-profile', {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify(formData)
		})
		.then(response => response.json())
		.then(data => {
			if (data.error) {
				const errorMessages = Array.isArray(data.error) ? data.error : [data.error];
				const errorMessagesHTML = errorMessages.join('<br>');
				showModal('infoModal', 'Update Profile', errorMessagesHTML);
			} else {
            	showModal('infoModal', 'Update Profile', 'Your profile has been updated successfully!');
			}
		})
		.catch(error => {
			console.error('Error:', error);
		});
	}

	resetChanges.addEventListener('click', function() {
		fileInput.value = ''; // Reset upload file
		previewImage.src = accountSettingsForm.dataset.image; // Reset preview image
	})


	// Change password submittion
	securityForm.addEventListener('submit', (event) => {
		event.preventDefault();

		const { oldPassword, newPassword } = securityForm.elements;
		const formData = {
			oldPassword: oldPassword.value.trim(),
			newPassword: newPassword.value.trim()
		}

		// Send the form data to the server using fetch
		fetch('/settings/change-password', {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify(formData)
		})
		.then(response => response.json())
		.then(data => {
			if (data.error) {
				const errorMessages = Array.isArray(data.error) ? data.error : [data.error];
				const errorMessagesHTML = errorMessages.join('<br>');
				showModal('infoModal', 'Change Password', errorMessagesHTML);

			} else {
				showModal('infoModal', 'Change Password', 'Your password has been changed successfully!');
				oldPassword.value = newPassword.value = '';
			};
		})
		.catch(error => {
			console.error('Error:', error);
			showModal('infoModal', 'Change Password', error.message);
		});
	});


	// Delete account after confirmation modal
	deleteAccount.addEventListener('click', function() {

		fetch('/settings/delete-account', {
			method: 'DELETE',
			headers: {
				'Content-Type': 'application/json'
			}
		})
		.then(response => response.json())
		.then(data => {
			if (data.error) {
				throw new Error(data.error || 'Account Deletion Failed');
				
			} else {
				alert('Your account has been deleted! You will be logged out now..');
				window.location.replace('/auth/logout');
			}
		})
		.catch(error => {
			showModal('infoModal', 'Account Deletion', error.message);
		});
	});
});