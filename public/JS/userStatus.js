const socket = io();

// Handle the initial list of online users
socket.on('onlineUsers', (onlineUsers) => {
    onlineUsers.forEach(userID => {
        // Check if the element exists before modifying it
        document.querySelectorAll(`#status-${userID}`).forEach(statusElement => {
            if (statusElement) { // Checks if the small green dot exists in the page
                statusElement.classList.add('online');
            }
        });
    });
});

// Handle individual user status updates
socket.on('userStatus', (data) => {
    const { userID, status } = data;
    // Check if the element exists before modifying it
    const statusElement = document.querySelector(`#status-${userID}`);
    if (statusElement) {
        statusElement.classList.toggle('online', status === 'online');
    }
});