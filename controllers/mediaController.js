const fs = require('fs');
const path = require('path');
const multer = require('multer');

// Configure Multer for storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, '../public/uploads');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|gif|webp/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only images are allowed!'));
    }
}).single('media');

exports.getMediaManager = (req, res) => {
    const uploadPath = path.join(__dirname, '../public/uploads');
    
    if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
    }

    fs.readdir(uploadPath, (err, files) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error reading uploads folder');
        }

        const mediaFiles = files
            .filter(file => !file.startsWith('.')) // Filter out hidden files
            .map(file => {
                const stats = fs.statSync(path.join(uploadPath, file));
                return {
                    name: file,
                    url: `/uploads/${file}`,
                    size: (stats.size / 1024).toFixed(2) + ' KB',
                    createdAt: stats.birthtime
                };
            })
            .sort((a, b) => b.createdAt - a.createdAt);

        res.render('admin/media-manager', {
            title: 'Media Manager',
            files: mediaFiles,
            success: req.query.success,
            error: req.query.error
        });
    });
};

exports.postUploadMedia = (req, res) => {
    upload(req, res, (err) => {
        if (err) {
            return res.redirect(`/admin/media-manager?error=${encodeURIComponent(err.message)}`);
        }
        if (!req.file) {
            return res.redirect('/admin/media-manager?error=No file selected');
        }
        res.redirect('/admin/media-manager?success=uploaded');
    });
};

exports.postDeleteMedia = (req, res) => {
    const fileName = req.body.fileName;
    if (!fileName) return res.redirect('/admin/media-manager');

    const filePath = path.join(__dirname, '../public/uploads', fileName);
    
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        res.redirect('/admin/media-manager?success=deleted');
    } else {
        res.redirect('/admin/media-manager?error=File not found');
    }
};
