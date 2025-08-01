export const validateForgotPassword = (req, res, next) => {
    const email = req.body.email;
    const errorMessages = [];

    if (!email) {
        errorMessages.push('Please enter your email!');
    }

    // If there are errors, return with all the error messages.
    if (errorMessages.length > 0) {
        return res.status(400).json({ error: errorMessages });
    }

    next();
}

export const validateResetPassword = (req, res, next) => {
    const newPassword = req.body.password;
    const confirmPassword = req.body.confirmPassword;
    const errorMessages = [];

    if (!newPassword || !confirmPassword) {
        errorMessages.push('Please fill out all required fields!');
    }

    // Check password length
    if (newPassword.length < 8 || newPassword.length > 16) {
        errorMessages.push('Password must be at least 8-16 characters long!');
    }

    if ((newPassword && confirmPassword) && (newPassword !== confirmPassword)) {
        errorMessages.push('Passwords don\'t match!');
    }

    if (errorMessages.length > 0) {
        return res.status(400).json({ error: errorMessages });
    }

    next();
}

