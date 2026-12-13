const path = require('node:path');
const db = require('../db');

function addFormRoutes(router, formatItem, validId) {

    router.get('/register', (req, res) => {
        res.sendFile(path.resolve(
            __dirname, '../forms/RegisterForm.html'
        ));
    });

    router.get('/search-form', (req, res) => {
        res.sendFile(path.resolve(
            __dirname, '../forms/SearchForm.html'
        ));
    });

    router.post('/search', async (req, res) => {
        const { id, includePhoto } = req.body || {};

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

        const result = formatItem(item);

        if (includePhoto !== 'on') {
            delete result.photo_url;
        }

        res.json(result);
    });
}

module.exports = addFormRoutes;
