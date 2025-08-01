import multer from 'multer';
import path from 'path';

// Set storage engine
const storage = multer.diskStorage({
	destination: 'public/uploads',
	filename: function(req, file, cb) {
		cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
	}
});


// Initialize upload for profile images
const profileUpload = multer({
	storage: storage,
	limits: { fileSize: 2000000 },
	fileFilter: function(req, file, cb) {
		checkFileType(file, cb);
	}
}).single('profileImage');


// Initialize upload for ckEditor
const uploadImages = multer({
	storage: storage,
	limits: { fileSize: 2000000 },
	fileFilter: function(req, file, cb) {
		checkFileType(file, cb);
	}
}).single('upload');


// Check file type
function checkFileType(file, cb) {
	// Allowed extensions
	const fileTypes = /jpeg|jpg|png|gif/;

	// Check extension
	const extname = fileTypes.test(path.extname(file.originalname).toLowerCase());

	// Check mimetype
	const mimetype = fileTypes.test(file.mimetype);

	if (mimetype && extname) {
		return cb(null, true);

	} else {
		cb(`Allowed Images: ${fileTypes}`);
	}
}

export { profileUpload, uploadImages };