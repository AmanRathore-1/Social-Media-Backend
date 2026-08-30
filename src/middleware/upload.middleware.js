import multer from "multer";

const storage = multer.diskStorage({});

const allowedMimeTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif"
];

const allowedExtensions = /\.(jpe?g|png|webp|gif)$/i;

const fileFilter = (req, file, cb) => {
    const mimetypeOk = allowedMimeTypes.includes(file.mimetype);
    const extOk = allowedExtensions.test(file.originalname);

    if (mimetypeOk || extOk) {
        cb(null, true);
    } else {
        const err = new Error("Only image files are allowed");
        err.statusCode = 400; // <-- important, so it's not treated as a 500
        cb(err, false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

export default upload;