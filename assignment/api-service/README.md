A small prototype that demonstrates how a customer can be routed to an available agent using Kafka.
The main goal was to design something stateless at the API layer, but still maintain state using external systems (Kafka + MongoDB).

1. Overview
- This project implements:
- Stateless REST API
- Kafka-based customer routing
- A simple consumer that assigns available agents
- MongoDB for persistence
- Horizontal scaling (Kafka rebalances automatically)
- The idea is to show how a SaaS-style system can scale without coordination between services.

2. How to Run
cd api-service
docker compose up -d
sleep 15


Create a couple of agents:
curl -X POST http://localhost:3000/api/agents \
  -H "Content-Type: application/json" \
  -d '{"name": "Agent Alice"}'

curl -X POST http://localhost:3000/api/agents \
  -H "Content-Type: application/json" \
  -d '{"name": "Agent Bob"}'


Create a customer (this gets pushed to Kafka and assigned by the consumer):
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"name": "Customer 1"}'


Check the assignments:
curl http://localhost:3000/api/agents

3. API Endpoints
Customers
POST /api/customers – Create customer and push to Kafka
GET /api/customers – List customers
GET /api/customers/:id – Show assigned agent

Agents
POST /api/agents – Create agent
GET /api/agents – List agents
PUT /api/agents/:id/release – Mark agent as available

4. Architecture (Simple Explanation)
## Client → API → Kafka → Consumer → MongoDB

The API does not store any state.
A customer creation request simply produces a Kafka message.
The consumer picks it up, finds the first available agent, assigns it, and writes to MongoDB.
Everything is kept outside the API layer.

Partition Key Used: customerId
Ensures ordering for a particular customer
Distributes load fairly
Works well with horizontal scaling

5. Scaling Test
To test scaling, I used Docker’s built-in scaling:
docker compose up -d --scale api-service=3


Kafka automatically rebalanced the consumer group.
New customers continued getting assigned normally.

No coordination or shared memory needed.

6. Requirements Checklist
- Requirement	Done
- Kafka partition strategy	
- Routing with seamless scaling	
- Customer → agent assignment	
- List agents	
- List customers	
- Show mapping	

7. Configuration

Services:
API → port 3000
Kafka → port 9092

8. Useful Commands

## Start:
docker compose up -d

## Scale:
docker compose up -d --scale api-service=3

## Logs:
docker compose logs -f

Restart clean:
## docker compose down -v && docker compose up -d --build

9. Notes
This project focuses only on the assignment requirements.
The routing logic is intentionally simple (first available agent).
The main idea was to show how Kafka + stateless services work together when scaling horizontally.

## Testing Output


### Creating an Agent (POST /api/agents)
![Agent Create](./screenshots/agent-create.jpeg)

### Creating a Customer (POST /api/customers)
![Customer Create](./screenshots/customer-create.jpeg)

### Get All Customers
![Get Customers](./screenshots/get-customers.jpeg)

### Get All Agents
![Get Agents](./screenshots/get-agents.jpeg)

**Screenshot:**
![Release Agent](./screenshots/release-agent.jpeg)

## Additional Documentation

SUMMARY.md – Explanation of approach

KAFKA_ARCHITECTURE.md – Partitioning + scaling details

TEST_GUIDE.md – How I tested everything