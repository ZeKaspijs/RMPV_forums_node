import { emailPattern } from '../config/variables.js';

export const validateSignup = (req, res, next) => {

    const username = req.body.username;
    const email = req.body.email;
    const password = req.body.password;
    const terms = req.body.terms;
    const errorMessages = [];
    
    // Check username length
    if (username.length < 4 || username.length > 12) {
        errorMessages.push('Username must be at least 4-12 characters long!');
    }
    
    // Validate email format
    if (!emailPattern.test(email)) {
        errorMessages.push('Please enter a valid email address!');
    }
    
    // Check password length
    if (password.length < 8 || password.length > 16) {
        errorMessages.push('Password must be at least 8-16 characters long!');
    }

    // Check if user agreed to terms and services
    if (!terms) {
        errorMessages.push('Please read our Terms and Services!');
    }

    // If there are errors, return with all the error messages.
    if (errorMessages.length > 0) {
        return res.status(400).json({ error: errorMessages });
    }

    next();
}