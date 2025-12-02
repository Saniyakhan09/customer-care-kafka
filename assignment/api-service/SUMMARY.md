This is my implementation of the assignment: designing a stateless yet stateful service using Kafka that can scale smoothly as more instances are added.

1. Problem Understanding
- The goal was to build a small customer-care routing system where:
- API services remain stateless
- Kafka + MongoDB maintain the state
- The system should keep routing customers correctly even when the number of service instances changes (scale up/down)


2. Kafka Partition Strategy
- Partition Key: customerId
- Reasoning:
- All events for the same customer land on the same partition
- Guarantees ordering (important so the same customer is not assigned twice)
- Kafka distributes customers across partitions automatically → load balancing
- When services scale, Kafka does a rebalance and routing continues without any extra logic

3. How the Routing Works
- Client sends POST /api/customers
- API service (stateless) pushes a message to the Kafka topic
- Kafka consumer receives it
- Consumer finds the first available agent
- Assignment is saved in MongoDB
- API exposes endpoints to list customers, agents, and the assigned pair

## Architecture:
Client → API Service (stateless) → Kafka → Consumer Group → MongoDB

4. Seamless Scaling (My Test)
I tested by scaling API service from:

1 → 3 instances

3 → 5 instances

5 → 2 instances

Kafka immediately performed consumer group rebalancing, and routing continued normally with no message loss or duplication.

5. REST Endpoints Implemented
## Customers

POST /api/customers – Create customer + push to Kafka
GET /api/customers – List customers
GET /api/customers/:id – Show assigned agent

## Agents

POST /api/agents – Add agent
GET /api/agents – List agents
PUT /api/agents/:id/release – Release agent

6. Stateless + Stateful Design

Stateless Layer:
- API services do not store any in-memory session or routing data.
- Stateful Layer:
- Kafka tracks ordering and message offsets
- MongoDB stores agent/customer assignments
- Consumer group manages partition ownership
- This keeps the system horizontally scalable and consistent.

7. Final Notes
The system meets assignment requirements:

Stateless API
- Kafka-based routing
- partition strategy
- Smooth scaling demonstration
- End-to-end customer → agent assignment
- REST APIs for customers and agents

I tested everything locally with Docker, Kafka, Node.js, and MongoDB.