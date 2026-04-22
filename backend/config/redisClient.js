const { createClient } = require("redis");

// ✅ Smart host handling for different environments
const redisHost =
  process.env.REDIS_HOST ||
  (process.env.DOCKER_ENV === "true"
    ? "host.docker.internal"
    : "127.0.0.1");

const redisPort = process.env.REDIS_PORT || 6379;

// ✅ Create client
const client = createClient({
  socket: {
    host: redisHost,
    port: redisPort,
  },
});

// ✅ Error handling
client.on("error", (err) => {
  console.log("Redis Error ❌:", err.message);
});

// ✅ Connect safely
(async () => {
  try {
    await client.connect();
    console.log(`Redis Connected ✅ (${redisHost}:${redisPort})`);
  } catch (err) {
    console.log("Redis not running ❌");
  }
})();

module.exports = client;