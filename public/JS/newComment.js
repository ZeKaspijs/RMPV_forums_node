import { initializeEditor } from '/ckeditor5/main.js';

document.addEventListener('DOMContentLoaded', () => {

    initializeEditor('#commentEditor') // Wait for ckeditor5 to load before proceeding
        .then(editor => {

            const form = document.getElementById('new-comment-form');
            const categorySlug = form.dataset.slugCategory;
            const postSlug = form.dataset.slugPost;
            const button = document.getElementById('submit');

            button.disabled = true;

            // Monitor editor changes and toggle the button accordingly
            editor.model.document.on('change:data', () => {
                const message = editor.getData();
                button.disabled = message.trim() === '';
            });

            form.addEventListener('submit', function(event) {
                event.preventDefault();

                const buttonText = document.getElementById('buttonText');
                const loadingSpinner = document.getElementById('loadingSpinner');

                // Hide the text and show the loading spinner
                buttonText.style.display = 'none';
                loadingSpinner.style.display = 'inline-block';
                button.disabled = true;

                const formData = {
                    id: form.dataset.id,
                    content: editor.getData()
                }

                fetch(`/category/${categorySlug}/post/${postSlug}/create-comment`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                })
                .then(response => response.json())
                .then(() => {
                    window.location.reload();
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
        })
        .catch(error => {
            console.error('Error initializing editor:', error);
        });
});