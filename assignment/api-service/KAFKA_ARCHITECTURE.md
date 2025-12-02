This document explains how I used Kafka to keep the service stateless at the API layer while still maintaining the system state externally. It also covers how routing works and how scaling behaves when more instances are added.

1. Partition Strategy
For this assignment, I used customerId as the Kafka message key.

- Why customerId as the key
- All events for the same customer go to the same partition
- Kafka keeps ordering per partition → prevents duplicate assignments
- Load gets naturally distributed because Kafka hashes the key
- Works well when horizontally scaling because partitions can be assigned to different instances

## Code snippet:

producer.send({
  topic: "customer-request",
  messages: [
    { key: String(customerId), value: JSON.stringify({ customerId, name }) }
  ]
});


## Kafka internally applies:
partition = hash(customerId) % total_partitions

2. How the System Stays Stateless

The API layer does not store any state. It simply takes the request and produces a message to Kafka.
All state lives outside:

Kafka → message ordering, durability, offsets

MongoDB → customers, agents, assignments

So any API instance can handle any request.


3. Scaling Behavior

Kafka’s consumer groups automatically handle scaling.
The topic I used has multiple partitions.

## Example

If there are 3 partitions and 1 instance:
Instance A → Partitions 0,1,2


## If I scale to 3 instances:

Instance A → Partition 0  
Instance B → Partition 1  
Instance C → Partition 2  


- Kafka rebalances automatically.
- No manual logic required on the application side.

When instances > partitions
Extra instances will not receive any partitions.
If needed, partitions can be increased later.

4. Message Flow
- This is exactly how routing happens end-to-end:
- Client sends POST /api/customers
- API pushes event to Kafka with customerId as key
- Kafka places it into a partition
- The consumer instance responsible for that partition receives it
- Consumer looks for the first available agent
- Assigns the customer → updates MongoDB
- MongoDB becomes the source of truth


## Simplified diagram:

API → Kafka → Consumer → MongoDB

5. Assignment Logic
I used a simple 'first available' agent logic.
It was enough for this assignment.

## Code snippet:
const agent = await agentModel.findOne({ status: "available" });
if (agent) {
  agent.customerid = customerId;
  agent.status = "busy";
  await agent.save();
  await customerModel.findByIdAndUpdate(customerId, { status: "assigned" });
}
- This can easily be extended to load balancing or priority-based assignment.


6. Scaling Test (What I Actually Observed)
Start with 1 instance

## All partitions assigned to that one consumer.

## After scaling to 3 instances:
Kafka logs showed a rebalance.
Each instance got one partition.
New customer requests were picked by different instances based on the partition key.

Scale down back to 1 instance:
Remaining instance took over all partitions again.
No message loss and no need to restart anything.

7. Topic Configuration
For local testing I allowed Kafka to auto-create topics, but normally:

kafka-topics.sh --create 
  - bootstrap-server kafka:9092 
  - topic customer-request 
  - partitions 3 
  - replication-factor 1


3–5 partitions are fine for this assignment.
They can be increased if more instances are added.

8. Why This Architecture Works

- API instances have zero state → can scale freely
- Kafka ensures ordering + durability
- MongoDB keeps the final state
- Consumer group makes scaling automatic
- Partition key ensures consistent routing

It meets all assignment expectations for stateless design + externalized state + scalable routing.