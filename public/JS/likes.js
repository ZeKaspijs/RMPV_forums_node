document.addEventListener('DOMContentLoaded', () => {
	const likeButton = document.getElementById('likeButton');
	const likeCount = document.getElementById('likeCount');
	const postID = likeButton.dataset.postId;

	likeButton.addEventListener('click', async function () {
		const currentCount = parseInt(likeCount.innerText);

		try {
			const response = await fetch('/toggleLike', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ postID })
			});
	
			const result = await response.json();
	
			if (response.ok) {
				// Update the UI based on whether like was added or removed
	
				if (result.message === 'Like added!') {
					likeButton.innerText = 'favorite';
					likeCount.innerText = currentCount + 1;
	
				} else if (result.message === 'Like removed!') {
					likeButton.innerText = 'favorite_border';
					likeCount.innerText = currentCount - 1;
				}
			} else {
				console.error(result.error);
			}
			
		} catch (error) {
			console.error('Error:', error);
		}
	});
});
