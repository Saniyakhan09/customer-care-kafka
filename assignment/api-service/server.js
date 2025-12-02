require("dotenv").config();
const app = require("./src/app");
const connecttodb = require("./db/db");
const { connectProducer } = require("./kafka/producer");
const { startConsumer } = require("./kafka/consumer");

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function start() {
  try {
    await connecttodb();
    console.log("DB connected");

    await connectProducer();
    console.log("Kafka Producer connected");

    // Start HTTP server first
    app.listen(3000, () => {
      console.log(" Server running on port 3000");
    });

    // Start consumer in background 
    console.log(" Starting Kafka consumer in background...");
    startConsumer().catch(err => {
      console.error(" Consumer error:", err.message);
    });

  } catch (err) {
    console.error(" Error starting the server:", err);
  }
}

start();
