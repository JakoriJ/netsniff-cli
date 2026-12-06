# NetSniff

NetSniff is a home lab network security monitoring platform built to explore packet analysis, threat detection, network visibility, security automation, and full stack application development.

The system uses a dedicated Linux sensor connected to a managed switch through port mirroring. Network traffic is analyzed with Python and Scapy, security events are stored in PostgreSQL, a FastAPI backend exposes system data, and a React dashboard provides a visual interface for monitoring and response.

## Overview

NetSniff started as a command line packet monitoring project and grew into a multi component network security platform.

The project currently provides:

- Live packet capture with Scapy
- Passive network monitoring through switch port mirroring
- ARP spoofing detection
- TCP port scan detection
- Security event logging
- PostgreSQL event storage
- Network device discovery
- Device online and offline tracking
- Hostname and MAC vendor identification
- Custom device naming
- Traffic collection using TShark
- Traffic Intelligence dashboard
- Alert investigation and lifecycle management
- Analyst notes
- Detection policy management
- Response Center
- nftables firewall integration
- FastAPI REST API
- React and Vite web interface
- Tailscale supported remote administration
- Linux systemd service automation

## Architecture

```mermaid
flowchart TD
    A[Network Traffic] --> B[Managed Switch Port Mirroring]
    B --> C[NetSniff Linux Sensor]

    C --> D[Scapy Packet Capture]
    C --> E[TShark Traffic Collection]
    C --> F[Network Device Discovery]

    D --> G[Detection Engine]
    G --> H[Security Events]

    H --> I[(PostgreSQL)]
    E --> I
    F --> I

    I --> J[FastAPI Backend]
    J --> K[React / Vite Dashboard]

    J --> L[nftables Response Controls]
```

## Monitoring Model

NetSniff currently operates primarily as a **passive network monitoring sensor**.

Traffic is copied from the network gateway uplink to the NetSniff sensor using switch port mirroring, also known as SPAN.

This allows NetSniff to inspect network traffic without being placed directly in the traffic path.

```text
Internet
   |
Gateway / Router
   |
Managed Switch
   |
   +---- Normal Network Traffic
   |
   +---- Mirrored Traffic ----> NetSniff Sensor
```

Because the sensor is not inline, passive monitoring and network wide enforcement are different capabilities.

NetSniff can create and manage nftables firewall rules on the Linux sensor, but those rules do not automatically control all household traffic unless that traffic is actually routed through the sensor.

This limitation is intentionally documented rather than hidden.

## Technology Stack

### Security and Networking

- Scapy
- TShark
- Wireshark concepts
- ARP
- TCP/IP
- UDP
- ICMP
- DHCP
- DNS
- MAC addressing
- Port mirroring / SPAN
- nftables

### Backend

- Python
- FastAPI
- Pydantic
- PostgreSQL
- SQL

### Frontend

- React
- JavaScript
- Vite
- HTML
- CSS
- Lucide React

### Infrastructure

- Debian Linux
- CasaOS
- systemd
- SSH
- Tailscale
- Git
- GitHub
- Windows PowerShell

## Detection Capabilities

### ARP Spoofing Detection

NetSniff monitors ARP traffic and tracks relationships between IP and MAC addresses.

Unexpected changes can generate a security event for investigation.

### Port Scan Detection

NetSniff analyzes new TCP connection attempts and tracks destination ports contacted by a source.

Patterns that exceed configured detection thresholds can generate port scan alerts.

### Detection Policies

Detection settings can be stored in PostgreSQL and managed through the application instead of being permanently hardcoded into the detection engine.

## Security Event Lifecycle

Security events can move through an investigation lifecycle:

```text
OPEN
  |
  +--> ACKNOWLEDGED
  |
  +--> RESOLVED
  |
  +--> FALSE_POSITIVE
```

Analyst notes can be associated with investigations to provide context about decisions and findings.

## Device Discovery

NetSniff performs ARP based network discovery and stores discovered devices in PostgreSQL.

Device information can include:

- IP address
- MAC address
- Hostname
- MAC vendor
- Custom display name
- Last seen timestamp
- Online or offline state

The network used for discovery is configurable through the environment:

```env
NETSNIFF_NETWORK=192.0.2.0/24
```

The address above is an example documentation network. Actual deployment information should remain in local environment configuration and should not be committed to source control.

## Traffic Intelligence

NetSniff uses TShark to collect traffic snapshots and generate network traffic information that can be displayed in the dashboard.

Traffic information can include:

- Protocol activity
- Source and destination communication
- Capture duration
- Traffic volume
- Network conversations
- Sensor status

## Response Center

The Response Center provides controlled security response capabilities.

Current functionality includes managing temporary IPv4 firewall blocks through an isolated nftables configuration.

Firewall operations are separated from the web application through a restricted privileged helper.

This design avoids giving the entire API unrestricted root access.

## API

FastAPI provides the service layer between PostgreSQL, NetSniff components, and the React frontend.

API areas include:

```text
/events
/health
/devices
/traffic
/rules
/admin
/responses
/firewall
/docs
```

FastAPI automatically provides interactive API documentation through its Swagger interface.

## Security Design

Several precautions are used to keep deployment specific information outside the repository.

Examples include:

- Database passwords stored in environment variables
- Local network ranges stored outside source control
- Remote access addresses stored in ignored local configuration
- `.env` files excluded from Git
- Example configuration files containing only safe placeholder values
- Restricted sudo permissions for firewall operations
- No public port forwarding required for remote administration

Example configuration is available in:

```text
.env.example
frontend/.env.example
```

## Running the Frontend

Install frontend dependencies:

```bash
cd frontend
npm install
```

Create a local environment file based on:

```text
frontend/.env.example
```

Then start Vite:

```bash
npm run dev
```

On Windows PowerShell systems where script execution blocks `npm.ps1`, the command can be run as:

```powershell
npm.cmd run dev
```

Production build:

```bash
npm run build
```

## Python Environment

Create and activate a Python virtual environment and install the project requirements:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Deployment specific environment variables should be configured locally.

Example:

```env
NETSNIFF_DB_PASSWORD=change_me
NETSNIFF_NETWORK=192.0.2.0/24
```

Never commit actual passwords or private deployment configuration.

## Linux Services

The NetSniff deployment uses systemd to automate several components.

Examples include:

```text
netsniff.service
netsniff-api.service
netsniff-discovery.service
netsniff-discovery.timer
netsniff-traffic.service
netsniff-traffic.timer
netsniff-update.service
netsniff-update.timer
```

This allows packet monitoring, traffic collection, discovery, API services, and repository updates to operate independently.

## Logging

NetSniff intentionally avoids printing every captured packet when running continuously as a system service.

Routine packets are analyzed silently.

Console and system logs are reserved primarily for:

- Security alerts
- Application startup information
- Database failures
- Service errors

This prevents high traffic environments from producing excessive system logs.

## Remote Administration

NetSniff can be administered remotely through a private Tailscale network.

This provides remote access to services such as:

- SSH
- FastAPI
- Administrative interfaces

without requiring the NetSniff services to be exposed directly to the public internet.

## Project Structure

```text
netsniff-cli/
|
|-- api/
|   |-- firewall.py
|   |-- main.py
|   `-- system_status.py
|
|-- capture/
|   |-- packet_capture.py
|   `-- mock_capture.py
|
|-- database/
|   |-- connection.py
|   |-- devices.py
|   |-- events.py
|   |-- responses.py
|   |-- rules.py
|   `-- traffic.py
|
|-- detection/
|   `-- engine.py
|
|-- discovery/
|   `-- device_discovery.py
|
|-- frontend/
|   |-- src/
|   |-- package.json
|   `-- vite.config.js
|
|-- traffic/
|   `-- traffic_collector.py
|
|-- .env.example
|-- .gitignore
`-- requirements.txt
```

## What I Learned

Building NetSniff required working across multiple areas of information technology instead of treating networking, programming, databases, operating systems, and cybersecurity as separate subjects.

The project provided hands on experience with:

- Network architecture and topology design
- Packet inspection
- Network protocol analysis
- Linux administration
- Python application development
- Security detection logic
- SQL and relational database design
- REST API development
- Frontend development
- Service automation
- Process and privilege management
- Remote system administration
- Firewall management
- Git based version control
- Troubleshooting production services
- Logging and storage management
- Security architecture and capability limitations

One of the most important lessons from the project was understanding the difference between **seeing network traffic** and **controlling network traffic**.

A passive monitoring sensor can provide significant visibility without being capable of enforcing network wide firewall decisions. Designing around that limitation required understanding where each component sits in the network and what traffic actually passes through it.

## Project Status

NetSniff is an ongoing home lab and learning project.

Current focus areas include improving detection quality, system reliability, documentation, network visibility, and response workflows.

It is intended for educational and authorized network monitoring environments.

## Disclaimer

NetSniff should only be used on networks and systems that you own or have explicit permission to monitor.

This project is provided for educational, research, and home lab purposes.