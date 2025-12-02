This document explains how to test the customer–agent routing system using Kafka. Each test covers one of the assignment requirements.

1. Start the System
- cd api-service
- docker compose up -d
- sleep 15


Make sure Kafka and the API service are fully running before starting the tests.

2. Create Agents
curl -X POST http://localhost:3000/api/agents \
  -H "Content-Type: application/json" \
  -d '{"name": "Agent Alice"}'

curl -X POST http://localhost:3000/api/agents \
  -H "Content-Type: application/json" \
  -d '{"name": "Agent Bob"}'

curl -X POST http://localhost:3000/api/agents \
  -H "Content-Type: application/json" \
  -d '{"name": "Agent Charlie"}'


Expected: All agents created with status: "available".

3. Create Customers (Processed by Kafka)
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"name": "Customer 1"}'
sleep 1

curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"name": "Customer 2"}'
sleep 1

curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"name": "Customer 3"}'
sleep 1


To verify that the assignments were processed:
- docker compose logs -f api-service 

4. List All Agents
curl http://localhost:3000/api/agents 


Shows each agent along with any assigned customer.

5. List All Customers
curl http://localhost:3000/api/customers 
Shows all customers and their statuses.

6. Get the Agent Assigned to One Customer
curl http://localhost:3000/api/customers/customer_id 

Example:
curl http://localhost:3000/api/customers/12345 
This returns the agent handling that customer.

7. Release an Agent (Optional)
curl -X PUT http://localhost:3000/api/agents/agent_id/release

This sets the agent’s status back to available.

8. Scaling Test
- Scale Up
- docker compose up -d --scale api-service=3


Kafka will rebalance partitions across all instances.
Check which instance got which partition:
docker compose logs api-service | grep partition

## Create More Customers
for i in {4..10}; do
  curl -X POST http://localhost:3000/api/customers \
    -H "Content-Type: application/json" \
    -d "{\"name\": \"Customer $i\"}"
  sleep 1
done


You will see different instances processing different customers based on partition ownership.

Scale Down
docker compose up -d --scale api-service=1
Kafka reassigns all partitions to the remaining instance.

9. Check Kafka Partition Assignment
docker compose exec kafka kafka-consumer-groups.sh 
  --bootstrap-server localhost:9092 
  --group customer-group 
  --describe


## This shows:
- partitions
- current consumer instance
- offsets
- lag

## Summary
- All assignment requirements are covered by these tests:
- Partition strategy and reasoning
- Seamless scaling (up and down)
- Customer → agent assignment
- List agents
- List customers
- Show customer-agent m
- apping

