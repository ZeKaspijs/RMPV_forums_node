import express from 'express';
import UploadController from '../controllers/uploadController.js';
import MiscController from '../controllers/miscController.js';

const router = express.Router();

router.post('/editor/upload-images', UploadController.uploadEditorImages);
router.post('/toggleLike', MiscController.toggleLike);

export default router;