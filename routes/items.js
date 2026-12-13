const express = require('express');
const db = require('../db');

const {
    upload,
    savePhoto,
    removePhoto
} = require('../photos');

function formatItem(item) {
    return {
        id: item.id,
        name: item.name,
        description: item.description,
        created_at: item.created_at,
        photo_url: item.photo_filename
            ? `/api/items/${item.id}/photo`
            : null
    };
}

function validName(name) {
    return typeof name === 'string'
        && name.trim().length > 0
        && name.trim().length <= 255;
}

function validId(id) {
    return /^[1-9]\d*$/.test(String(id))
        && Number(id) <= 2147483647;
}

function createRouter(photoDir) {
    const router = express.Router();

    router.post('/register',
        upload.single('photo'),
        async (req, res) => {
            const { inventory_name, description = '' }
                = req.body || {};

            if (!validName(inventory_name)
                || typeof description !== 'string') {
                return res.status(400).json({
                    error: 'Invalid name or description'
                });
            }

            const photo = await savePhoto(
                req.file, photoDir
            );

            let item;

            try {
                item = await db.one(
                    `INSERT INTO items
                    (name, description,
                     photo_filename, photo_mime)
                    VALUES ($1, $2, $3, $4)
                    RETURNING *`,
                    [
                        inventory_name.trim(),
                        description,
                        photo?.filename || null,
                        photo?.mime || null
                    ]
                );
            } catch (error) {
                await removePhoto(
                    photoDir, photo?.filename
                );
                throw error;
            }

            res.location(`/api/items/${item.id}`)
                .status(201)
                .json(formatItem(item));
        }
    );

    require("./crud")(router, formatItem, validId, validName, photoDir, removePhoto);
    require("./update")(router, formatItem, validId, validName);
    require("./delete")(router, validId, photoDir, removePhoto);
    require("./photo")(router, validId, photoDir);
    require("./forms")(router, formatItem, validId);
    require("./methods")(router);
    return router;
}

module.exports = {
    createRouter,
    formatItem,
    validId,
    validName
};
