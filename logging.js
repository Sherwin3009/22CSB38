const axios = require('axios');

async function Log(stack, level, pkg, message) {
  const data = {
    stack,
    level,
    package: pkg,
    message
  };
  try {
    await axios.post('http://20.244.56.144/evaluation-service/log', data);
  } catch (error) {
    console.error('Logging failed:', error.message);
  }
}

module.exports = Log;
