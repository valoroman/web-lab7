const db = require('../db');

function addUpdateRoute(router, formatItem,
    validId, validName) {

    router.patch('/api/items/:id', async (req, res) => {
        const { id } = req.params;
        const { name, description } = req.body || {};

        if (!validId(id)) {
            return res.status(400).json({
                error: 'Invalid ID'
            });
        }

        if ((name === undefined && description === undefined)
            || (name !== undefined && !validName(name))
            || (description !== undefined
                && typeof description !== 'string')) {
            return res.status(400).json({
                error: 'Invalid update data'
            });
        }

        const item = await db.oneOrNone(
            `UPDATE items
             SET name = COALESCE($1, name),
                 description = COALESCE($2, description)
             WHERE id = $3
             RETURNING *`,
            [
                name === undefined ? null : name.trim(),
                description ?? null,
                id
            ]
        );

        if (!item) {
            return res.status(404).json({
                error: 'Item not found'
            });
        }

        res.json(formatItem(item));
    });
}

module.exports = addUpdateRoute;
