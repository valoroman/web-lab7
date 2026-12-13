const express = require('express');
const { Command } = require('commander');
const fs = require('node:fs');

const program = new Command();

program
    .requiredOption('--host <address>', 'Server address')
    .requiredOption('--port <number>', 'Server port')
    .requiredOption('--photos <directory>', 'Photo directory');

program.parse();

const options = program.opts();
const port = Number(options.port);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    program.error('Invalid port number');
}

fs.mkdirSync(options.photos, { recursive: true });

const db = require('./db');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

const { createRouter } = require('./routes/items');

const swaggerUi = require("swagger-ui-express");
const yaml = require("js-yaml");
const spec = yaml.load(fs.readFileSync("openapi.yaml", "utf8"));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(spec));

app.use(createRouter(options.photos));

app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
    console.error(err.message);

    const status =
        err.status === 400 ||
        err.name === 'MulterError'
            ? 400 : 500;

    res.status(status).json({
        error: status === 400
            ? err.message
            : 'Internal server error'
    });
});

async function start() {
    await db.one('SELECT 1 AS status');
    console.log('PostgreSQL connected');

    app.listen(port, options.host, () => {
        console.log(`Server started on port ${port}`);
        console.log(`Photo directory: ${options.photos}`);
    });
}

start().catch(error => {
    console.error('Startup error:', error.message);
    process.exit(1);
});
// Nodemon restart verification
