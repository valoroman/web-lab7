const db = require('../db');
const path = require('node:path');

const {
    upload,
    savePhoto,
    removePhoto
} = require('../photos');

function addPhotoRoutes(router, validId, photoDir) {

    router.get('/api/items/:id/photo', async (req, res) => {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                error: 'Invalid ID'
            });
        }

        const item = await db.oneOrNone(
            'SELECT * FROM items WHERE id = $1',
            [id]
        );

        if (!item || !item.photo_filename) {
            return res.status(404).json({
                error: 'Photo not found'
            });
        }

        res.set('X-Content-Type-Options', 'nosniff');
        res.set('Cache-Control', 'no-store');
        res.type(item.photo_mime);

        res.sendFile(
            path.resolve(photoDir, item.photo_filename)
        );
    });

    router.put('/api/items/:id/photo',
        upload.single('photo'),
        async (req, res) => {
            const { id } = req.params;

            if (!validId(id) || !req.file) {
                return res.status(400).json({
                    error: 'Invalid ID or missing photo'
                });
            }

            const photo = await savePhoto(req.file, photoDir);
            let item;

            try {
                item = await db.tx(async t => {
                    const old = await t.oneOrNone(
                        'SELECT * FROM items WHERE id = $1 FOR UPDATE',
                        [id]
                    );

                    if (!old) return null;

                    await t.none(
                        `UPDATE items
                         SET photo_filename = $1,
                             photo_mime = $2
                         WHERE id = $3`,
                        [photo.filename, photo.mime, id]
                    );

                    return old;
                });
            } catch (error) {
                await removePhoto(photoDir, photo.filename);
                throw error;
            }

            if (!item) {
                await removePhoto(photoDir, photo.filename);

                return res.status(404).json({
                    error: 'Item not found'
                });
            }

            await removePhoto(
                photoDir, item.photo_filename
            );

            res.status(204).end();
        }
    );
}

module.exports = addPhotoRoutes;
