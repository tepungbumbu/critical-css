# Critical CSS Engine

Enterprise SEO CSS Extraction Platform.

## Overview

Critical CSS Engine is a powerful, distributed platform designed to extract critical (above-the-fold) CSS from web pages. Built on top of **Puppeteer** and **Penthouse**, it ensures fast page loads and improved SEO by isolating only the styles necessary for the initial render.

## Key Features

- 🚀 **High Performance**: Optimized extraction logic with render stabilization.
- 🔗 **Smart Discovery**: Automatically aggregates styles from `<style>` tags and external `<link>` stylesheets.
- 📦 **Distributed Architecture**: Multi-node support using **BullMQ** and **Redis**.
- 🔌 **API First**: Full REST API for job management and real-time status updates via **Socket.io**.
- 🛠️ **CLI Utility**: Powerful command-line interface for direct, batch, and worker operations.

## Tech Stack

- **Core**: TypeScript, Node.js
- **Extraction**: Puppeteer, Penthouse
- **Queue & Distributed**: BullMQ, Redis
- **API Server**: Express, Socket.io
- **Logging**: Pino

## Installation

```bash
npm install
```

Ensure you have a **Redis** instance running for queue and API features.

## Configuration

The engine can be configured via environmental variables or a `.criticalcssrc.json` file in the project root.

### Example `.criticalcssrc.json`

```json
{
  "redis": "redis://127.0.0.1:6379",
  "memoryThreshold": 1024,
  "timeout": 30000,
  "extraction": {
    "forceInclude": [".keep-us"]
  }
}
```

## Usage

### CLI Mode

#### Direct Extraction

Extract critical CSS and output to console:

```bash
npm run dev -- extract https://example.com -v 375x812
```

#### Batch Processing

Add multiple jobs from a JSON file to the queue:

```bash
npm run dev -- batch sources.json
```

#### Worker Node

Start a worker to process jobs from the queue:

```bash
npm run worker
```

### API Mode

Start the API server:

```bash
npm run server
```

#### Endpoints

- `POST /v1/jobs`: Create a new extraction job.
- `GET /v1/jobs`: List all active/completed jobs.
- `GET /v1/jobs/:id`: Get detailed job status.
- `GET /v1/jobs/:id/download`: Download the extracted CSS artifact.

## Project Structure

- `src/api`: Express server and Socket.io logic.
- `src/cli`: Commander-based CLI entry point.
- `src/engine`: Core extraction logic and browser pooling.
- `src/queue`: BullMQ job management.
- `src/adapters`: Data source adapters (Remote, Local, etc.).

## License

ISC
