const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const multer = require('multer');

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }
});

async function savePhoto(file, directory) {
    if (!file) return null;

    const { fileTypeFromBuffer } = await import('file-type');
    const type = await fileTypeFromBuffer(file.buffer);

    const allowed = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (!type || !allowed.includes(type.mime)) {
        const error = new Error('Invalid image format');
        error.status = 400;
        throw error;
    }

    const filename = crypto.randomUUID() + '.' + type.ext;

    await fs.writeFile(
        path.join(directory, filename),
        file.buffer
    );

    return {
        filename: filename,
        mime: type.mime
    };
}

async function removePhoto(directory, filename) {
    if (!filename) return;

    await fs.rm(path.join(directory, filename), {
        force: true
    });
}

module.exports = {
    upload,
    savePhoto,
    removePhoto
};
