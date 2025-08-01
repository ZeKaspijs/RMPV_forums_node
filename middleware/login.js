export const validateLogin = (req, res, next) => {
    
    const email = req.body.email;
    const password = req.body.password;
    const errorMessages = [];

    if (!email || !password) {
        errorMessages.push('Please fill out all required fields!');
    }

    // If there are errors, return with all the error messages.
    if (errorMessages.length > 0) {
        return res.status(400).json({ error: errorMessages });
    }

    next();
}