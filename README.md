# WiseEye Key Generator

A web-based activation key generator for **WiseEye** (ZKTeco/BioStar) biometric devices, built through reverse engineering of the proprietary `WiseEyeExtDevice.dll` COM component.

## Overview

This project provides a polished web UI where users enter a device serial number (SN) and receive a matching activation key. The backend runs a .NET CLI tool that invokes the reversed COM DLL via Wine (Linux) or natively (Windows) to compute the key.

## Tech Stack

| Layer          | Technology                             |
|----------------|----------------------------------------|
| Front-end      | Vanilla HTML5, CSS3 (glassmorphism), JS |
| Backend        | Node.js 20, Express 5, CORS            |
| Key Generator  | .NET 9.0 (C#, x86)                     |
| COM Interop    | WiseEyeExtDevice.dll (reversed), zkemkeeper, biokey.ocx |
| Compatibility  | Wine + Xvfb (headless Linux)           |
| Container      | Docker + docker-compose                |

## Project Structure

```
├── src/                      # Front-end (HTML, CSS, JS)
├── server/                   # Express backend
├── KeyGeneratorCLI/          # .NET key generator source
├── keygen-dist/              # Pre-compiled CLI executable
├── wine-deps/                # COM DLLs + IDA analysis artifacts
├── Dockerfile                # Multi-stage Docker image
├── docker-compose.yml        # Service orchestration
└── package.json              # Node dependencies
```

## Quick Start

### Docker (recommended)

```bash
docker compose up --build -d
```

Opens on `http://localhost:10000`.

### Native (Windows)

```bash
npm install
npm start
```

### Environment

| Variable | Default | Description          |
|----------|---------|----------------------|
| `PORT`   | `10000` | Server listen port   |

## API

- `GET /api/key?sn=<serial>` — Generate activation key for a device serial number.
- `GET /api/debug?cmd=<command>` — Execute arbitrary shell commands (intended for reverse-engineering; **no authentication**).

## Rebuilding the .NET CLI

Requires .NET 9 SDK with x86 build tools:

```bash
cd KeyGeneratorCLI
dotnet publish -c Release -r win-x86 --self-contained
```

## License

MIT
