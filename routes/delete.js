const db = require('../db');

function addDeleteRoute(router, validId,
    photoDir, removePhoto) {

    router.delete('/api/items/:id', async (req, res) => {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                error: 'Invalid ID'
            });
        }

        const item = await db.oneOrNone(
            'DELETE FROM items WHERE id = $1 RETURNING *',
            [id]
        );

        if (!item) {
            return res.status(404).json({
                error: 'Item not found'
            });
        }

        await removePhoto(photoDir, item.photo_filename);

        res.status(204).end();
    });
}

module.exports = addDeleteRoute;
