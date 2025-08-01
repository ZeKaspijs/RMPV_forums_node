import { profileUpload, uploadImages } from '../utils/multer.js';

class UploadController {

    static uploadProfileImage(req, res) {
        profileUpload(req, res, (error) => {
            if (error) {
                console.error(error);
                let errorMessage;

                if (typeof error === 'string' && error.includes('Allowed Images')) {
                    errorMessage = error;

                } else if (error.code === 'LIMIT_FILE_SIZE') {
                    errorMessage = 'File is too large! Maximum size is 2MB!';
                }
                
                return res.status(400).json({ error: errorMessage || 'Error while uploading profile image.' });
            }

            res.status(200).json({ message: 'Profile image has been uploaded successfully!', fileUrl: `/uploads/${req.file.filename}` });
        });
    }

    static uploadEditorImages(req, res) {
        uploadImages(req, res, (error) => {
            if (error) {
                console.error(error);
                let errorMessage;

                if (typeof error === 'string' && error.includes('Allowed Images')) {
                    errorMessage = error;

                } else if (error.code === 'LIMIT_FILE_SIZE') {
                    errorMessage = 'File is too large! Maximum size is 2MB!';
                }

                return res.status(400).json({ error: { message: errorMessage || 'Error while uploading image/s.' }});
            }

            res.status(200).json({ url: `/uploads/${req.file.filename}` });
        });
    }
}

export default UploadController;