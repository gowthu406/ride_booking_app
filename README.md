# Ride Booking App - Microservices Architecture

This repository contains a starter microservices setup for a Ride Booking App.

## Services

- `frontend` (React + Vite)
- `api-gateway` (Node.js + Express)
- `user-service`
- `ride-service` (Socket.io enabled)
- `location-service` (Socket.io enabled)
- `payment-service` (Razorpay scaffold)
- `notification-service`

## Run with Docker

```bash
docker-compose up --build
```

## Local Run (without Docker)

Install dependencies in each service:

```bash
cd <service-folder>
npm install
npm run dev
```
