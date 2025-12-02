Customer Care Kafka – Assignment Project

This repository contains a prototype demonstrating customer-to-agent routing using Kafka as a message broker and MongoDB for persistence.
The goal is to show how a stateless API can still manage state through external systems.

🚀 What's Inside
# api-service/ – Main service containing:

- REST API for customers & agents
- Kafka producers & consumers
- MongoDB models
- Routing logic to assign available agents

## Docker setup
Detailed documentation (README.md, summary, test guide)

🔧 Tech Stack
Node.js / Express
Kafka (Apache Kafka + Zookeeper)
MongoDB
Docker & Docker Compose

🧩 Core Features

- Stateless REST API
- Kafka-based asynchronous routing
- Automatic agent assignment
- MongoDB-backed data storage
- Scalable architecture

📂 How to Run
Go inside the service:

cd assignment/api-service
docker compose up -d


Kafka will take a few seconds to start.
Then access the API on:

http://localhost:3000/api

📄 Notes

Environment variables (.env) are ignored for security.

.DS_Store and other system files are removed/ignored.
