const { Kafka } = require("kafkajs");

const kafka = new Kafka({
  clientId: "customer-api",
  brokers: [process.env.KAFKA_BROKER || "kafka:9092"], 
});

const producer = kafka.producer();

async function connectProducer() {
  try {
    await producer.connect();
    console.log("Kafka Producer connected");
  } catch (err) {
    console.error("Producer connection error:", err);
  }
}

module.exports = { producer, connectProducer };
