const { FabricService } = require('../backend/fabric-service');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

// Increase Jest timeout for this test suite
jest.setTimeout(600000); // 10 minutes

describe('Fabric Service Integration Tests', () => {
    let fabricService;

    beforeAll(async () => {
        // Start the Fabric network
        console.log('Starting Fabric network...');
        await execPromise('powershell.exe -File start.ps1');
        console.log('Fabric network started.');

        // Initialize the Fabric service
        fabricService = new FabricService();
        await fabricService.initialize();
    });

    afterAll(async () => {
        // Stop the Fabric network
        console.log('Stopping Fabric network...');
        await execPromise('docker-compose down');
        console.log('Fabric network stopped.');

        if (fabricService) {
            await fabricService.disconnect();
        }
    });

    test('FabricService should be initialized', async () => {
        const isConnected = await fabricService.isConnected();
        expect(isConnected).toBe(true);
    });

    test('FabricService should record measurements', async () => {
        const result = await fabricService.recordMeasurement(
            'test-item-003',
            '10',
            '5',
            '8',
            '2',
            'org1'
        );

        expect(result).toBeDefined();
    });

    test('FabricService should retrieve measurements', async () => {
        await fabricService.recordMeasurement(
            'test-item-004',
            '10',
            '5',
            '8',
            '2',
            'org1'
        );
        const measurement = await fabricService.getMeasurement('test-item-004');

        expect(measurement).toBeDefined();
        expect(measurement.id).toBe('test-item-004');
    });

    test('FabricService should return ledger height', async () => {
        const height = await fabricService.getLedgerHeight();
        expect(typeof height).toBe('number');
        expect(height).toBeGreaterThan(0);
    });

    test('FabricService should create a tariff policy', async () => {
        const result = await fabricService.createTariffPolicy(
            'test-tariff-001',
            'Test Tariff',
            'A test tariff',
            '0.5',
            'weight',
            'shipping',
            'admin'
        );
        expect(result).toBeDefined();
    });

    test('FabricService should retrieve a tariff policy', async () => {
        await fabricService.createTariffPolicy(
            'test-tariff-002',
            'Test Tariff 2',
            'A test tariff 2',
            '0.6',
            'volume',
            'shipping',
            'admin'
        );
        const policy = await fabricService.getTariffPolicy('test-tariff-002');
        expect(policy).toBeDefined();
        expect(policy.id).toBe('test-tariff-002');
    });

    test('FabricService should create a dispute', async () => {
        const result = await fabricService.createDispute(
            'test-dispute-001',
            'test-item-003',
            'measurement',
            'Wrong measurement',
            'client1'
        );
        expect(result).toBeDefined();
    });

    test('FabricService should retrieve a dispute', async () => {
        await fabricService.createDispute(
            'test-dispute-002',
            'test-item-003',
            'measurement',
            'Wrong measurement',
            'client1'
        );
        const dispute = await fabricService.getDispute('test-dispute-002');
        expect(dispute).toBeDefined();
        expect(dispute.id).toBe('test-dispute-002');
    });

    test('FabricService should update a dispute status', async () => {
        await fabricService.createDispute(
            'test-dispute-003',
            'test-item-003',
            'measurement',
            'Wrong measurement',
            'client1'
        );
        const result = await fabricService.updateDisputeStatus(
            'test-dispute-003',
            'resolved',
            'Refunded',
            'admin'
        );
        expect(result).toBeDefined();
    });

    test('FabricService should get all disputes', async () => {
        const disputes = await fabricService.getAllDisputes();
        expect(disputes).toBeDefined();
        expect(Array.isArray(disputes)).toBe(true);
    });
});
