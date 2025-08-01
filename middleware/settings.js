import { emailPattern } from '../config/variables.js';

export const validateUpdateProfile = (req, res, next) => {

    const username = req.body.username;
    const email = req.body.email;
    const errorMessages = [];
    
    // Check username length
    if (username.length < 4 || username.length > 12) {
        errorMessages.push('Username must be at least 4-12 characters long!');
    }
    
    // Validate email format
    if (!emailPattern.test(email)) {
        errorMessages.push('Please enter a valid email address!');
    }

    // If there are errors, return with all the error messages.
    if (errorMessages.length > 0) {
        return res.status(400).json({ error: errorMessages });
    }

    next();
}

export const validateChangePassword = (req, res, next) => {

    const oldPassword = req.body.oldPassword;
    const newPassword = req.body.newPassword;
    const errorMessages = [];
    
    // Check password length
    if (oldPassword.length < 8 || oldPassword.length > 16) {
        errorMessages.push('Old password must be at least 8-16 characters long!');
    }

    if (newPassword.length < 8 || newPassword.length > 16) {
        errorMessages.push('New password must be at least 8-16 characters long!');
    }

    // If there are errors, return with all the error messages.
    if (errorMessages.length > 0) {
        return res.status(400).json({ error: errorMessages });
    }

    next();
}