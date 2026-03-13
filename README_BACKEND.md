# VoltFlow Backend

This is the completed Node.js + Express backend for the VoltFlow EB Management System.

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

## Implemented APIs

- **POST /api/login**: Authenticate users.
- **POST /api/register**: Register new users.
- **GET /api/bills/:userId**: Retrieve bills for a specific user.
- **POST /api/pay**: Process bill payments.

## Project Structure

- `server.ts`: Main Express server with API routes and Vite integration.
- `package.json`: Backend dependencies and scripts.
- `types.ts`: Shared TypeScript interfaces.
