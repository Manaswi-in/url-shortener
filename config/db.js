const mongoose = require('mongoose');
//connect to the database
const config = require('config');
//its gonna get the url from the default.json file in the config folder
const db = config.get('mongoURI');

const connectDB = async () => {
  try {
    await mongoose.connect(db);
    console.log('MongoDB Connected...');
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
