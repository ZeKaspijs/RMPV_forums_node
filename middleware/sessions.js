import session from 'express-session';
import memorystore from 'memorystore';

// Prevent memory leak (forget to delete used space when no longer used)
const MemoryStore = memorystore(session);

export const expressSession = session({
    secret: 'bayek-AC-Origins',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }, // Set to true if using HTTPS
    store: new MemoryStore({
        checkPeriod: 86400000 // prune expired entries every 24h
    })
});