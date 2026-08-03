# Network Monitoring System (NMS)

A full-stack project to monitor network devices (routers, switches, servers),
track their status, latency, packet loss, and display it on a live dashboard.

## Folder Structure
- frontend/  -> React dashboard (UI)
- backend/   -> Node.js REST API (serves data to frontend, talks to MySQL)
- monitor/   -> Python service (pings devices, updates DB)
- database/  -> MySQL schema (tables for devices, logs, alerts, users)

## Workflow
Add Device -> Stored in MySQL -> Python Monitor pings device periodically
-> Updates MySQL -> Node.js API fetches data -> React Dashboard shows status
-> Alerts + Reports generated when thresholds are crossed.
