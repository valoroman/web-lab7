const db = require('../db');

function addCrudRoutes(router, formatItem, validId,
    validName, photoDir, removePhoto) {

    router.get('/api/items', async (req, res) => {
        const items = await db.any(
            'SELECT * FROM items ORDER BY id'
        );

        res.json(items.map(formatItem));
    });

    router.get('/api/items/:id', async (req, res) => {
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

        if (!item) {
            return res.status(404).json({
                error: 'Item not found'
            });
        }

        res.json(formatItem(item));
    });
}

module.exports = addCrudRoutes;
