const { Kafka } = require("kafkajs");
const customerModel = require("../model/customersmodel");
const agentModel = require("../model/agentmodel");

const kafka = new Kafka({
  clientId: "customer-consumer",
  brokers: [process.env.KAFKA_BROKER || "kafka:9092"],
});

const consumer = kafka.consumer({ groupId: "customer-group" });


async function assignCustomerToAgent(customerId, customerName) {
  try {
    // Find an available agent
    const availableAgent = await agentModel.findOne({ 
      status: 'available' 
    });

    if (!availableAgent) {
      console.log(`No available agents for customer ${customerName} (${customerId})`);
      return;
    }

    // Assign the customer to the agent
    availableAgent.customerid = customerId;
    availableAgent.status = 'busy';
    await availableAgent.save();

    // Update customer status to assigned
    await customerModel.findByIdAndUpdate(customerId, { 
      status: 'assigned' ,
      agent: availableAgent._id,

    });

    console.log(` Customer ${customerName} assigned to agent ${availableAgent.name}`);
  } catch (err) {
    console.error(` Error assigning customer ${customerId}:`, err.message);
  }
}

async function startConsumer() {
  let connected = false;
  let retries = 0;
  const maxRetries = 15;

  while (!connected && retries < maxRetries) {
    try {
      console.log(` Attempting to connect consumer (attempt ${retries + 1}/${maxRetries})...`);
      await consumer.connect();
      await consumer.subscribe({ topic: "customer-request", fromBeginning: true });
      connected = true;
      console.log(" Kafka Consumer connected and subscribed");
    } catch (err) {
      retries++;
      console.log(`Waiting for Kafka... (${err.message})`);
      await new Promise((res) => setTimeout(res, 3000));
    }
  }

  if (!connected) {
    console.warn("  Could not connect to Kafka consumer after max retries. Continuing without consumer...");
    return;
  }

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      try {
        const customerData = JSON.parse(message.value.toString());
        console.log(` Received customer request from partition ${partition}:`, customerData);
        
        // Assign customer to agent
        await assignCustomerToAgent(customerData.customerId, customerData.name);
      } catch (err) {
        console.error(" Error processing message:", err.message);
      }
    },
  });
}

module.exports = { startConsumer };
