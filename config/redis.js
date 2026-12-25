const { createClient } = require('redis');
const config = require('config');

const client = createClient({ url: config.get('redisURL') });

client.on('error', (err) => console.error('Redis error:', err.message));

const connectRedis = async () => {
  try {
    await client.connect();
    console.log('Redis Connected...');
  } catch (err) {
    console.error('Redis connection failed:', err.message);
  }
};

module.exports = { client, connectRedis };