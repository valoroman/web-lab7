const fs = require('node:fs');
const yaml = require('js-yaml');

const paths = {};

function add(path, method, summary, success, errors,
             content, properties, required = []) {
    const op = {
        summary,
        responses: {}
    };

    if (path.includes('{id}')) {
        op.parameters = [{
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' }
        }];
    }

    if (content) {
        op.requestBody = {
            required: true,
            content: {
                [content]: {
                    schema: {
                        type: 'object',
                        properties,
                        required
                    }
                }
            }
        };
    }

    const descriptions = {
        200: 'OK',
        201: 'Created',
        204: 'No Content',
        400: 'Bad Request',
        404: 'Not Found',
        405: 'Method Not Allowed',
        500: 'Internal Server Error'
    };

    for (const code of [success, ...errors]) {
        const response = {
            description: descriptions[code]
        };

        if (code >= 400) {
            response.content = {
                'application/json': {
                    schema: {
                        $ref: '#/components/schemas/Error'
                    }
                }
            };
        } else if (code !== 204) {
            if (method === 'get' && path.endsWith('/photo')) {
                response.content = {};
                for (const mime of ['image/jpeg', 'image/png', 'image/webp']) {
                    response.content[mime] = {
                        schema: { type: 'string', format: 'binary' }
                    };
                }
            } else if (method === 'get' &&
                ['/register', '/search-form'].includes(path)) {
                response.content = {
                    'text/html': {
                        schema: { type: 'string' }
                    }
                };
            } else {
                response.content = {
                    'application/json': {
                        schema: path === '/api/items'
                            ? {
                                type: 'array',
                                items: { $ref: '#/components/schemas/Item' }
                            }
                            : { $ref: '#/components/schemas/Item' }
                    }
                };
            }
        }

        if (code === 201 || code === 405) {
            response.headers = {
                [code === 201 ? 'Location' : 'Allow']: {
                    schema: { type: 'string' }
                }
            };
        }

        op.responses[code] = response;
    }

    paths[path] ||= {};
    paths[path][method] = op;
}

const text = { type: 'string' };
const photo = { type: 'string', format: 'binary' };

add('/register', 'get', 'Registration form', 200, [500]);
add('/register', 'post', 'Register item', 201, [400,500],
    'multipart/form-data', {
        inventory_name: { type: 'string', maxLength: 255 },
        description: text,
        photo
    }, ['inventory_name']);

add('/api/items', 'get', 'List items', 200, [500]);
add('/api/items/{id}', 'get', 'Get item', 200, [400,404,500]);
add('/api/items/{id}', 'patch', 'Update item', 200, [400,404,500],
    'application/json', { name: text, description: text });
add('/api/items/{id}', 'delete', 'Delete item', 204, [400,404,500]);
add('/api/items/{id}/photo', 'get', 'Get photo', 200, [400,404,500]);
add('/api/items/{id}/photo', 'put', 'Replace photo', 204, [400,404,500],
    'multipart/form-data', { photo }, ['photo']);
add('/search-form', 'get', 'Search form', 200, [500]);
add('/search', 'post', 'Search item', 200, [400,404,500],
    'application/x-www-form-urlencoded', {
        id: { type: 'integer' },
        includePhoto: { type: 'string', enum: ['on'] }
    }, ['id']);

const spec = {
    openapi: '3.0.3',
    info: {
        title: 'Inventory Service',
        version: '1.0.0',
        description: 'Lab 7. Unsupported methods return 405 with Allow header.'
    },
    servers: [{ url: '/' }],
    paths,
    components: {
        schemas: {
            Item: {
                type: 'object',
                required: ['id', 'name', 'description', 'created_at'],
                properties: {
                    id: { type: 'integer' },
                    name: text,
                    description: text,
                    created_at: { type: 'string', format: 'date-time' },
                    photo_url: { type: 'string', nullable: true }
                }
            },
            Error: {
                type: 'object',
                properties: { error: text }
            }
        }
    }
};

fs.writeFileSync('openapi.yaml', yaml.dump(spec));
console.log('OpenAPI generated successfully');
