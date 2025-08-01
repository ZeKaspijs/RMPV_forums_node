import bcrypt from 'bcryptjs';
import DataModel from '../models/dataModel.js';
import SettingsModel from '../models/settingsModel.js';

class SettingsController {
    
    static async updateProfile(req, res) {
        try {
            const { username, email, image } = req.body;
            const userID = req.session.userID;
    
            // Check for duplicate username or email
            const existingUser = await SettingsModel.checkDuplicateUser(username, email, userID);
            if (existingUser) {
                return res.status(400).json({ error: 'Username or email already exists.' });

            } else {
                // Update user profile
                await DataModel.editData('users', ['username', 'email', 'image'], [username, email, image], 'id = ?', [userID]);
                res.status(200).json({ success: 'Profile updated successfully.' });
            }
    
        } catch (error) {
            console.error('Error:', error);
            res.status(500).json({ error: 'An error occurred while updating the profile.' });
        }
    }

    
    static async changePassword(req, res) {
        try {
            const { oldPassword, newPassword } = req.body; // Old password from input field
            const userID = req.session.userID;

            // Get the current hashed password
            const results = await SettingsModel.getOldPassword(userID);
            
            const hashedPassword = results.password; // Old password from database
            const passwordMatch = await bcrypt.compare(oldPassword, hashedPassword); // Compares if user was right

            if (!passwordMatch) {
                return res.status(400).json({ error: 'Incorrect old password.' });
            }

            // Encrypt the new password
            const newHashedPassword = await bcrypt.hash(newPassword, 10);

            // Update the password in the database
            await DataModel.editData('users', ['password'], [newHashedPassword], 'id = ?', [userID]);
            res.status(200).json({ success: 'Password updated successfully.' });

        } catch (error) {
            console.error('Error:', error);
            res.status(500).json({ error: 'An error occurred while changing the password.' });
        }
    }


    static async deleteProfile(req, res) {
        try {
            await DataModel.deleteData('users', req.session.userID);
            res.status(200).json({ success: 'Profile deleted successfully.' });

        } catch (error) {
            console.error('Error:', error);
            res.status(500).json({ error: 'An error occurred while deleting the profile.' });
        }
    }
}

export default SettingsController;