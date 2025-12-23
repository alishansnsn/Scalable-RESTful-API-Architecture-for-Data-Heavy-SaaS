
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require("socket.io");
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// --- ARCHITECTURE SIMULATION LAYER ---
// In a real production env, these would be separate services/connections.
// For this demo, we use sophisticated in-memory classes to visually demonstrate the architecture.

class MockRedis {
    constructor() {
        this.store = new Map();
        this.hits = 0;
        this.misses = 0;
    }

    async get(key) {
        if (this.store.has(key)) {
            this.hits++;
            return this.store.get(key);
        }
        this.misses++;
        return null;
    }

    async set(key, value, ttlSeconds = 60) {
        this.store.set(key, value);
        setTimeout(() => this.store.delete(key), ttlSeconds * 1000);
    }

    getStats() {
        return { hits: this.hits, misses: this.misses, size: this.store.size };
    }
}

class MockQueue {
    constructor(name, processor) {
        this.name = name;
        this.processor = processor;
        this.jobs = [];
        this.processing = false;
        this.processedCount = 0;
    }

    async add(data, opts = {}) {
        const job = { id: uuidv4(), data, status: 'queued', timestamp: Date.now() };
        this.jobs.push(job);
        this.process(); // Trigger processing
        return job;
    }

    async process() {
        if (this.processing || this.jobs.length === 0) return;
        this.processing = true;

        while (this.jobs.length > 0) {
            const job = this.jobs.shift();
            job.status = 'processing';
            io.emit('job_status', job);

            // Simulate async processing (LLM generation)
            try {
                await this.processor(job);
                job.status = 'completed';
                this.processedCount++;
            } catch (err) {
                job.status = 'failed';
            }
            io.emit('job_status', job);
            // Artificial delay to show "Queueing" visually
            await new Promise(r => setTimeout(r, 800));
        }
        this.processing = false;
    }
}

class MockDB {
    constructor() {
        this.queryCount = 0;
    }

    async query(sql) {
        this.queryCount++;
        // Simulate DB Latency
        // If "optimized" in SQL (demo flag), fast. Else slow.
        const delay = sql.includes("--optimized") ? 50 : 300;
        await new Promise(r => setTimeout(r, delay));
        return { rows: [] };
    }
}

// --- INITIALIZE SERVICES ---
const redisCache = new MockRedis();
const db = new MockDB();

// Simulated "AI Worker" Service
const aiJobQueue = new MockQueue('ai_generation', async (job) => {
    // Simulate complex LLM task
    await new Promise(resolve => setTimeout(resolve, 1500));
    return { result: "Generated Content for " + job.data.prompt };
});

// --- API ROUTES ---

// 1. Heavy Data Endpoint (SEO Analysis)
app.post('/api/seo-analyze', async (req, res) => {
    const { url, forceRefresh } = req.body;
    const cacheKey = `seo:${url}`;
    const startTime = Date.now();

    // 1. Check Cache
    if (!forceRefresh) {
        const cached = await redisCache.get(cacheKey);
        if (cached) {
            io.emit('log', { type: 'CACHE_HIT', msg: `Served ${url} from Redis`, latency: Date.now() - startTime });
            return res.json({ ...cached, source: 'cache' });
        }
    }

    io.emit('log', { type: 'CACHE_MISS', msg: `Processing ${url} (DB Query)`, latency: 0 });

    // 2. Database Query (Simulated Optimized)
    await db.query(`SELECT * FROM seo_data WHERE url = '${url}' --optimized`);

    // 3. Process
    const result = { url, score: Math.floor(Math.random() * 100), checkedAt: new Date() };

    // 4. Cache Result
    await redisCache.set(cacheKey, result);

    io.emit('log', { type: 'DB_SUCCESS', msg: `Computed & Cached ${url}`, latency: Date.now() - startTime });
    res.json({ ...result, source: 'database' });
});

// 2. Async AI Generation Endpoint
app.post('/api/generate-ai', async (req, res) => {
    const { prompt } = req.body;

    // Offload to Queue immediately
    const job = await aiJobQueue.add({ prompt });

    io.emit('log', { type: 'QUEUE_ADD', msg: `Job ${job.id.slice(0, 8)} added to connection pool`, latency: 5 });

    // Return "Accepted" immediately
    res.status(202).json({ jobId: job.id, status: 'queued', message: 'Processing started' });
});

// Broadcast System Stats every second
setInterval(() => {
    io.emit('stats', {
        uptime: process.uptime(),
        cacheStats: redisCache.getStats(),
        jobsProcessed: aiJobQueue.processedCount,
        dbQueries: db.queryCount,
        activeRequests: Math.floor(Math.random() * 5) // Simulate fluctuating load
    });
}, 1000);

const PORT = 3001;
server.listen(PORT, () => {
    console.log(`Simulated Scalable API running on port ${PORT}`);
});
