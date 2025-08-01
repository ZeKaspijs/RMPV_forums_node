import express from 'express';
import SettingsController from '../controllers/settingsController.js';
import UploadController from '../controllers/uploadController.js';
import { validateUpdateProfile, validateChangePassword } from '../middleware/settings.js';
import { checkUserStatus, loggedIn } from '../middleware/users.js';

const router = express.Router();

router.use(loggedIn, checkUserStatus);

router.put('/update-profile', validateUpdateProfile, SettingsController.updateProfile);
router.put('/change-password', validateChangePassword, SettingsController.changePassword);
router.delete('/delete-account', SettingsController.deleteProfile);
router.post('/upload-image', UploadController.uploadProfileImage);

export default router;