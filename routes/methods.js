function addMethodHandlers(router) {
    const paths = [
        ['/register', 'GET, HEAD, POST'],
        ['/api/items', 'GET, HEAD'],
        ['/api/items/:id', 'GET, HEAD, PATCH, DELETE'],
        ['/api/items/:id/photo', 'GET, HEAD, PUT'],
        ['/search-form', 'GET, HEAD'],
        ['/search', 'POST']
    ];

    for (const [path, methods] of paths) {
        router.all(path, (req, res) => {
            res.set('Allow', methods);

            res.status(405).json({
                error: 'Method not allowed'
            });
        });
    }
}

module.exports = addMethodHandlers;
