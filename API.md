# BWMS API Documentation

This document provides detailed documentation for the BWMS RESTful API.

## Base URL

`http://localhost:8080/api/warehouse`

## Health Check

### GET /health

Returns the health status of the backend service.

- **Success Response (200 OK):**
  ```json
  {
    "status": "healthy",
    "service": "bwm-backend",
    "timestamp": "2025-12-17T12:00:00.000Z"
  }
  ```

## Warehouse Operations

### Record Item Measurement

#### POST /items

Records the dimensions and weight of an item on the blockchain.

- **Request Body:**
  ```json
  {
    "id": "item_001",
    "length": 15.5,
    "width": 8.2,
    "height": 12.1,
    "weight": 4.5,
    "organizationId": "org1"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "itemId": "item_001"
  }
  ```
- **Error Response (400 Bad Request):** If required fields are missing.

### Get Item Measurement

#### GET /items/:id

Retrieves the measurement data for a specific item.

- **URL Parameters:**
  - `id` (string, required): The ID of the item.
- **Success Response (200 OK):**
  ```json
  {
    "itemId": "item_001",
    "measurements": {
      "length": 15.5,
      "width": 8.2,
      "height": 12.1,
      "weight": 4.5
    },
    "timestamp": "2025-12-17T12:00:00.000Z"
  }
  ```
- **Error Response (404 Not Found):** If the item is not found.

### Optimize Item Weight

#### POST /optimize

Optimizes the dimensional weight for a list of items using the ML model.

- **Request Body:**
  ```json
  {
    "items": [
      {
        "id": "item-1",
        "length": 20.0,
        "width": 10.0,
        "height": 15.0,
        "densityFactor": 0.85
      }
    ]
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "optimizationResults": [
      {
        "itemId": "item-1",
        "predictedWeight": 4.8,
        "dimensions": { "length": 20.0, "width": 10.0, "height": 15.0 },
        "confidence": 0.95
      }
    ],
    "totalItems": 1,
    "timestamp": "2025-12-17T12:00:00.000Z"
  }
  ```

## Tariff Management

### Create Tariff Policy

#### POST /tariffs

Creates a new tariff policy on the blockchain.

- **Request Body:**
  ```json
  {
    "id": "weight_tariff_1",
    "name": "Weight-Based Shipping",
    "description": "Tariff based on item weight",
    "rate": 0.15,
    "unit": "weight",
    "category": "shipping",
    "createdBy": "admin"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "policyId": "weight_tariff_1"
  }
  ```

### Get Tariff Policy

#### GET /tariffs/:id

Retrieves a tariff policy.

- **URL Parameters:**
  - `id` (string, required): The ID of the policy.
- **Success Response (200 OK):**
  ```json
  {
    "policyId": "weight_tariff_1",
    "policy": { ... }
  }
  ```

### Calculate Tariff

#### POST /tariffs/calculate

Calculates the tariff for an item.

- **Request Body:**
  ```json
  {
    "itemId": "item_001",
    "organizationId": "org1"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "itemId": "item_001",
    "calculation": { ... }
  }
  ```

## Dispute Management

### Create Dispute

#### POST /disputes

Creates a new dispute.

- **Request Body:**
  ```json
  {
    "id": "dispute_1",
    "itemId": "item_1",
    "disputeType": "measurement",
    "description": "Weight measurement discrepancy",
    "raisedBy": "customer_1"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "disputeId": "dispute_1"
  }
  ```

### Get Dispute

#### GET /disputes/:id

Retrieves a dispute.

- **URL Parameters:**
  - `id` (string, required): The ID of the dispute.
- **Success Response (200 OK):**
  ```json
  {
    "disputeId": "dispute_1",
    "dispute": { ... }
  }
  ```

### Update Dispute Status

#### PUT /disputes/:id/status

Updates the status of a dispute.

- **URL Parameters:**
  - `id` (string, required): The ID of the dispute.
- **Request Body:**
  ```json
  {
    "status": "resolved",
    "resolution": "Discrepancy verified and corrected",
    "assignedTo": "admin-user"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "disputeId": "dispute_1"
  }
  ```

### Get All Disputes

#### GET /disputes

Retrieves all disputes.

- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "disputes": [ ... ],
    "count": 5
  }
  ```
  ```