import UserModel from '../models/userModel.js';
import { emailPattern } from '../config/variables.js';

// Checks if user is logged in, if he is, checks if he is admin. (This is used for each pages header!)
export async function checkUserStatus(req, res, next) {
	try {
		if (req.session.userID) {
			req.isLoggedIn = true;
			const isAdmin = await UserModel.isAdmin(req.session.userID);
			req.isAdmin = isAdmin;
		} else {
			req.isLoggedIn = false;
			req.isAdmin = false;
		}
		next();

	} catch (error) {
		console.error('Error checking admin status:', error);
		res.status(500).send('Internal server error');
	}
}

// Checks if user is logged in. (These two functions are used to control where user can or cant go!)
export function loggedIn(req, res, next) {
    if (req.session.userID) {
        next();
    } else {
        res.redirect('/login');
    }
}

// Checks if user is not logged in.
export function notLoggedIn(req, res, next) {
    if (!req.session.userID) {
        next();
    } else {
        res.redirect('/');
    }
}

// Checks if user is admin (To access unauthorized pages!)
export function hasPermission(req, res, next) {
	if (req.isAdmin) {
		next();
	} else {
		res.redirect('/');
	}
}

// Validate new user in admin panel (Shall be changed)
export const validateUser = (req, res, next) => {
    const username = req.body.username;
    const email = req.body.email;
    const password = req.body.password; // This may be undefined
    const errorMessages = [];

    // Check username length
    if (username.length < 4 || username.length > 12) {
        errorMessages.push('Username must be at least 4-12 characters long!');
    }

    // Validate email format
    if (!emailPattern.test(email)) {
        errorMessages.push('Please enter a valid email address!');
    }

    // Check password length only if it exists
    if (password !== undefined) {
        if (password.length < 8 || password.length > 16) {
            errorMessages.push('Password must be at least 8-16 characters long!');
        }
    }

    // If there are errors, return with all the error messages.
    if (errorMessages.length > 0) {
        return res.status(400).json({ error: errorMessages });
    }

    next();
};