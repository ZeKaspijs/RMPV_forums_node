export const validateCategory = (req, res, next) => {
    
    const title = req.body.title;
    const description = req.body.description;
    const errorMessages = [];

    if (!title || !description) {
        errorMessages.push('Please fill out all required fields!');
    }

    // Check title length
    if (title.length < 4 || title.length > 33) {
        errorMessages.push('Title must be at least 4-33 characters long!');
    }

    // If there are errors, return with all the error messages.
    if (errorMessages.length > 0) {
        return res.status(400).json({ error: errorMessages });
    }

    next();
}