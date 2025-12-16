const request = require('supertest');
const app = require('../backend/app');

jest.mock('../backend/fabric-service', () => {
    const originalModule = jest.requireActual('../backend/fabric-service');
    return {
        __esModule: true,
        ...originalModule,
        FabricService: jest.fn().mockImplementation(() => ({
            initialize: jest.fn().mockResolvedValue(true),
            isConnected: jest.fn().mockResolvedValue(true),
            recordMeasurement: jest.fn().mockResolvedValue({ success: true, transactionId: 'tx1' }),
            getMeasurement: jest.fn().mockResolvedValue({ id: 'test-item-001' }),
            getLedgerHeight: jest.fn().mockResolvedValue(10),
            createTariffPolicy: jest.fn().mockResolvedValue({ success: true, transactionId: 'tx1' }),
            getTariffPolicy: jest.fn().mockResolvedValue({ id: 'test-tariff-001' }),
            calculateTariff: jest.fn().mockResolvedValue({ totalTariff: 10 }),
            createDispute: jest.fn().mockResolvedValue({ success: true, transactionId: 'tx1' }),
            getDispute: jest.fn().mockResolvedValue({ id: 'test-dispute-001' }),
            updateDisputeStatus: jest.fn().mockResolvedValue({ success: true }),
            getAllDisputes: jest.fn().mockResolvedValue([]),
            disconnect: jest.fn().mockResolvedValue(true),
        })),
    };
});

jest.mock('../backend/ml-service', () => {
    return {
        MLService: jest.fn().mockImplementation(() => ({
            isReady: jest.fn().mockResolvedValue(true),
            predictWeight: jest.fn().mockResolvedValue({ prediction: 5.0, uncertainty: 0.5, lower_bound: 4.5, upper_bound: 5.5 }),
            getModelInfo: jest.fn().mockResolvedValue({ modelPath: 'path/to/model', exists: true, status: 'ready' }),
            cleanup: jest.fn().mockResolvedValue(true),
        })),
    };
});


describe('Backend API Tests', () => {

    test('GET /health should return healthy status', async () => {
        const response = await request(app)
            .get('/health')
            .expect(200);

        expect(response.body).toHaveProperty('status', 'healthy');
        expect(response.body).toHaveProperty('service');
        expect(response.body).toHaveProperty('timestamp');
    });

    test('GET /api/warehouse/analytics should return analytics data', async () => {
        const response = await request(app)
            .get('/api/warehouse/analytics')
            .expect(200);

        expect(response.body).toHaveProperty('totalItems');
        expect(response.body).toHaveProperty('systemHealth');
        expect(response.body).toHaveProperty('timestamp');
    });

    test('POST /api/warehouse/items should record item with valid data', async () => {
        const itemData = {
            id: 'test-item-001',
            length: 15.5,
            width: 8.2,
            height: 12.1,
            weight: 4.5,
            organizationId: 'org1'
        };

        const response = await request(app)
            .post('/api/warehouse/items')
            .send(itemData)
            .expect(200);

        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('itemId', 'test-item-001');
    });

    test('POST /api/warehouse/items should fail with missing required fields', async () => {
        const invalidData = {
            id: 'test-item-002'
            // Missing length, width, height
        };

        const response = await request(app)
            .post('/api/warehouse/items')
            .send(invalidData)
            .expect(400);

        expect(response.body).toHaveProperty('error');
        expect(response.body).toHaveProperty('message');
    });

    test('GET /api/warehouse/items/:id should retrieve item data', async () => {
        const response = await request(app)
            .get('/api/warehouse/items/test-item-001')
            .expect(200);

        expect(response.body).toHaveProperty('itemId', 'test-item-001');
    });

    test('GET /api/warehouse/items/:id should return 404 for non-existent item', async () => {
        const { FabricService } = require('../backend/fabric-service');
        const fabricServiceInstance = new FabricService();
        fabricServiceInstance.getMeasurement.mockResolvedValue(null);

        const response = await request(app)
            .get('/api/warehouse/items/non-existent-item')
            .expect(404);

        expect(response.body).toHaveProperty('error', 'Item not found');
        expect(response.body).toHaveProperty('message');
    });

    test('POST /api/warehouse/optimize should optimize items', async () => {
        const optimizationData = {
            items: [
                {
                    id: 'item-1',
                    length: 20.0,
                    width: 10.0,
                    height: 15.0,
                    densityFactor: 0.85
                },
                {
                    id: 'item-2',
                    length: 25.0,
                    width: 12.0,
                    height: 18.0,
                    densityFactor: 0.90
                }
            ]
        };

        const response = await request(app)
            .post('/api/warehouse/optimize')
            .send(optimizationData)
            .expect(200);

        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('optimizationResults');
        expect(response.body.optimizationResults).toHaveLength(2);
        expect(response.body).toHaveProperty('totalItems', 2);
        expect(response.body).toHaveProperty('timestamp');

        // Check first optimization result
        const firstResult = response.body.optimizationResults[0];
        expect(firstResult).toHaveProperty('itemId');
        expect(firstResult).toHaveProperty('predictedWeight');
        expect(firstResult).toHaveProperty('dimensions');
        expect(firstResult).toHaveProperty('confidence');
    });

    test('POST /api/warehouse/optimize should fail with invalid input', async () => {
        const invalidData = {
            items: [] // Empty array
        };

        const response = await request(app)
            .post('/api/warehouse/optimize')
            .send(invalidData)
            .expect(400);

        expect(response.body).toHaveProperty('error');
        expect(response.body).toHaveProperty('message');
    });

    test('GET /api/warehouse/health should return detailed health status', async () => {
        const response = await request(app)
            .get('/api/warehouse/health')
            .expect(200);

        expect(response.body).toHaveProperty('blockchain');
        expect(response.body).toHaveProperty('ml_model');
        expect(response.body).toHaveProperty('overall');
        expect(response.body.overall).toHaveProperty('status');

        // Should have blockchain and ML model status
        expect(['healthy', 'unhealthy', 'unknown']).toContain(response.body.blockchain.status);
        expect(['healthy', 'unhealthy', 'unknown']).toContain(response.body.ml_model.status);
    });
});

describe('Tariff Management API Tests', () => {

    test('POST /api/warehouse/tariffs should create a new tariff policy', async () => {
        const tariffData = {
            id: 'test-tariff-001',
            name: 'Test Tariff Policy',
            description: 'A test tariff policy for shipping',
            rate: 0.15,
            unit: 'weight',
            category: 'shipping',
            createdBy: 'test-user'
        };

        const response = await request(app)
            .post('/api/warehouse/tariffs')
            .send(tariffData)
            .expect(200);

        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('policyId', 'test-tariff-001');
    });

    test('GET /api/warehouse/tariffs/:id should retrieve a tariff policy', async () => {
        const response = await request(app)
            .get('/api/warehouse/tariffs/test-tariff-001')
            .expect(200);

        expect(response.body).toHaveProperty('policyId', 'test-tariff-001');
    });

    test('POST /api/warehouse/tariffs/calculate should calculate tariff for an item', async () => {
        const calculationData = {
            itemId: 'test-item-001',
            organizationId: 'org1'
        };

        const response = await request(app)
            .post('/api/warehouse/tariffs/calculate')
            .send(calculationData)
            .expect(200);

        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('itemId', 'test-item-001');
        expect(response.body).toHaveProperty('calculation');
    });
});

describe('Dispute Management API Tests', () => {

    test('POST /api/warehouse/disputes should create a new dispute', async () => {
        const disputeData = {
            id: 'test-dispute-001',
            itemId: 'test-item-001',
            disputeType: 'measurement',
            description: 'Test dispute for measurement discrepancy',
            raisedBy: 'test-user'
        };

        const response = await request(app)
            .post('/api/warehouse/disputes')
            .send(disputeData)
            .expect(200);

        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('disputeId', 'test-dispute-001');
    });

    test('GET /api/warehouse/disputes/:id should retrieve a dispute', async () => {
        const response = await request(app)
            .get('/api/warehouse/disputes/test-dispute-001')
            .expect(200);

        expect(response.body).toHaveProperty('disputeId', 'test-dispute-001');
    });

    test('PUT /api/warehouse/disputes/:id/status should update dispute status', async () => {
        const statusData = {
            status: 'resolved',
            resolution: 'Discrepancy verified and corrected',
            assignedTo: 'admin-user'
        };

        const response = await request(app)
            .put('/api/warehouse/disputes/test-dispute-001/status')
            .send(statusData)
            .expect(200);

        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('disputeId', 'test-dispute-001');
    });

    test('GET /api/warehouse/disputes should retrieve all disputes', async () => {
        const response = await request(app)
            .get('/api/warehouse/disputes')
            .expect(200);

        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('disputes');
        expect(response.body).toHaveProperty('count');
    });
});
