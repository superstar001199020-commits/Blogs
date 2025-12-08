const dotenv = require('dotenv');
const path = require('path');

const envFound = dotenv.config({ path: path.resolve(process.cwd(), '.env') });
if (!envFound) {
  console.warn('.env file not found, relying on process.env');
}

module.exports = {
  port: process.env.PORT || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
};
