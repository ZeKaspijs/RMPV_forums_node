import express from 'express';
import dotenv from 'dotenv';
import expressEjsLayouts from 'express-ejs-layouts';
import { join } from 'path';
import { createServer } from 'http';
import { expressSession } from './middleware/sessions.js';
import { Server as SocketIOServer } from 'socket.io';

// Import routes
import PageRoutes from './routes/pageRoutes.js';
import MiscRoutes from './routes/miscRoutes.js';
import UserRoutes from './routes/userRoutes.js';
import SettingsRoutes from './routes/settingsRoutes.js';
import CategoryAndPostRoutes from './routes/categoryAndPostRoutes.js';
import AdminRoutes from './routes/adminRoutes.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000; // Default to port 3000 if not specified

// Create an HTTP server using the Express app, attach Socket.io to the server.
const server = createServer(app);
const io = new SocketIOServer(server);

// Serve static files from the 'public' directory
app.use(express.static(join(process.cwd(), 'public')));

// Middleware to parse JSON and URL-encoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use(expressSession);

app.set('view engine', 'ejs');
app.set('views', join(process.cwd(), 'views')); // Rendering templates in views directory (.ejs)

app.use(expressEjsLayouts);
app.set('layout', 'index'); // Use index.ejs for rendering all layouts

// Use routes
app.use('/', PageRoutes);
app.use('/', MiscRoutes);
app.use('/auth', UserRoutes);
app.use('/settings', SettingsRoutes);
app.use('/category', CategoryAndPostRoutes);
app.use('/admin', AdminRoutes);

// Make session available to Socket.io
io.use((socket, next) => {
	expressSession(socket.request, {}, next);
});

// Track online users
let onlineUsers = {};

// Handle Socket.io connections
io.on('connection', (socket) => {
	console.log('New socket connection established');
	const session = socket.request.session;
	
	if (!session || !session.userID) {
        console.log('User connected without a valid session or userID. Ignoring...');

		// Send the list of online users to the newly connected user even if they don't have a userID
		socket.emit('onlineUsers', Object.keys(onlineUsers));
        return;
    }

	const userID = session.userID;
	console.log(`User connected with session userID: ${userID}`);

	onlineUsers[userID] = true;

	// Send the list of online users to the newly connected user
	socket.emit('onlineUsers', Object.keys(onlineUsers));

	// Broadcast to others that the user is online
	socket.broadcast.emit('userStatus', { userID, status: 'online' });

	// Handle disconnect event
	socket.on('disconnect', () => {
		console.log(`User with session userID: ${userID} disconnected`);
		
		// Remove user from online users list
		delete onlineUsers[userID];

		// Notify others that the user is offline
		io.emit('userStatus', { userID, status: 'offline' });
	});
});

server.listen(port, () => {
	console.log(`Server is running on http://localhost:${port}`);
});