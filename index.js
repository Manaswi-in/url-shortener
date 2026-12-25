//express server
const express = require('express');
const connectDB = require('./config/db');
const { connectRedis } = require('./config/redis');

const app = express();

//connect to the database
connectDB();

//connect to Redis
connectRedis();

//accept json data into our API
app.use(express.json({ extended: false}));

//Define Routes
app.use('/', require('./routes/index'));
app.use('/api/url', require('./routes/url'));

const PORT = process.env.PORT || 5000;

//listen on our port
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
