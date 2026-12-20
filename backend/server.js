require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http');
const initSocket = require('./socket');
const authRoutes = require('./routes/authRoutes');
const boardRoutes = require('./routes/BoardRoutes');
const listRoutes = require('./routes/ListRoutes');
const invitationRoutes = require('./routes/InvitationRoutes');
const cardRoutes = require('./routes/card_routes');
const error = require('./middleware/errorHandler');
const app = express();

const server = http.createServer(app);
app.set('io', initSocket(server));

app.use(cors());
app.use(express.json());
app.use('/api/boards', boardRoutes);
app.use('/api/lists', listRoutes);
app.use('/api/invitations', invitationRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/boards', cardRoutes);
app.use('/api/lists', cardRoutes);
app.use(error);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err.message));

app.get('/', (req, res) => {
  res.json({ message: 'Hello, World!' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
