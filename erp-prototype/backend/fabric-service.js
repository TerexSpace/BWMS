const log4js = require('log4js');
const logger = log4js.getLogger();
const { Gateway, Wallets } = require('fabric-network');
const FabricCAServices = require('fabric-ca-client');
const fs = require('fs');
const path = require('path');
const config = require('./fabric-config');

class FabricService {
    constructor() {
        this.gateway = new Gateway();
        this.initialized = false;
    }

    async initialize() {
        try {
            logger.info('Initializing Fabric service...');

            const ccp = JSON.parse(fs.readFileSync(config.connectionProfile, 'utf8'));

            // Create a new file system based wallet for managing identities.
            const wallet = await Wallets.newFileSystemWallet(config.walletPath);
            logger.info(`Wallet path: ${config.walletPath}`);

            // Check to see if we have the admin user enrolled.
            const adminIdentity = await wallet.get(config.adminUserId);
            if (!adminIdentity) {
                logger.info('Enrolling admin user...');
                const ca = new FabricCAServices(ccp.certificateAuthorities[config.caName].url);
                const enrollment = await ca.enroll({ enrollmentID: config.adminUserId, enrollmentSecret: config.adminUserPasswd });
                const x509Identity = {
                    credentials: {
                        certificate: enrollment.certificate,
                        privateKey: enrollment.key.toBytes(),
                    },
                    mspId: config.mspId,
                    type: 'X.509',
                };
                await wallet.put(config.adminUserId, x509Identity);
                logger.info('Successfully enrolled admin user "admin" and imported it into the wallet');
            }

            // Check to see if we have the user enrolled.
            const userIdentity = await wallet.get(config.org1UserId);
            if (!userIdentity) {
                logger.info(`Registering user ${config.org1UserId}...`);
                const ca = new FabricCAServices(ccp.certificateAuthorities[config.caName].url);
                const adminUser = await wallet.get(config.adminUserId);
                const provider = wallet.getProviderRegistry().getProvider(adminUser.type);
                const adminContext = await provider.getUserContext(adminUser, config.adminUserId);

                // Register the user, enroll the user, and import the new identity into the wallet.
                const secret = await ca.register({
                    affiliation: 'org1.department1',
                    enrollmentID: config.org1UserId,
                    role: 'client'
                }, adminContext);
                const enrollment = await ca.enroll({
                    enrollmentID: config.org1UserId,
                    enrollmentSecret: secret
                });
                const x509Identity = {
                    credentials: {
                        certificate: enrollment.certificate,
                        privateKey: enrollment.key.toBytes(),
                    },
                    mspId: config.mspId,
                    type: 'X.509',
                };
                await wallet.put(config.org1UserId, x509Identity);
                logger.info(`Successfully registered and enrolled user ${config.org1UserId} and imported it into the wallet`);
            }

            await this.gateway.connect(ccp, { wallet, identity: config.org1UserId, discovery: { enabled: true, asLocalhost: true } });
            this.network = await this.gateway.getNetwork(config.channelName);
            this.contract = this.network.getContract(config.chaincodeName);
            this.initialized = true;

            logger.info('Fabric service initialized successfully');

        } catch (error) {
            logger.error('Failed to initialize Fabric service:', error);
            throw error;
        }
    }

    async recordMeasurement(id, length, width, height, weight, organizationId = 'org1') {
        if (!this.initialized) {
            throw new Error('Fabric service not initialized');
        }
        try {
            const result = await this.contract.submitTransaction('RecordMeasurement', id, length, width, height, weight, organizationId);
            return JSON.parse(result.toString());
        } catch (error) {
            logger.error('Failed to record measurement:', error);
            throw error;
        }
    }

    async getMeasurement(id) {
        if (!this.initialized) {
            throw new Error('Fabric service not initialized');
        }
        try {
            const result = await this.contract.evaluateTransaction('GetMeasurement', id);
            return JSON.parse(result.toString());
        } catch (error) {
            logger.error('Failed to retrieve measurement:', error);
            throw error;
        }
    }

    async getLedgerHeight() {
        if (!this.initialized) {
            throw new Error('Fabric service not initialized');
        }
        try {
            const info = await this.network.getChannel().queryInfo();
            return info.height.low;
        } catch (error) {
            logger.error('Failed to get ledger height:', error);
            throw error;
        }
    }

    async getNetworkInfo() {
        if (!this.initialized) {
            throw new Error('Fabric service not initialized');
        }
        return {
            networkName: 'warehouse-network',
            channelName: config.channelName,
            chaincodeName: config.chaincodeName,
            status: 'running'
        };
    }

    async createTariffPolicy(id, name, description, rate, unit, category, createdBy) {
        if (!this.initialized) {
            throw new Error('Fabric service not initialized');
        }
        try {
            const result = await this.contract.submitTransaction('CreateTariffPolicy', id, name, description, rate, unit, category, createdBy);
            return JSON.parse(result.toString());
        } catch (error) {
            logger.error('Failed to create tariff policy:', error);
            throw error;
        }
    }

    async getTariffPolicy(id) {
        if (!this.initialized) {
            throw new Error('Fabric service not initialized');
        }
        try {
            const result = await this.contract.evaluateTransaction('GetTariffPolicy', id);
            return JSON.parse(result.toString());
        } catch (error) {
            logger.error('Failed to get tariff policy:', error);
            throw error;
        }
    }

    async calculateTariff(itemId, organizationId = 'org1') {
        if (!this.initialized) {
            throw new Error('Fabric service not initialized');
        }
        try {
            const result = await this.contract.submitTransaction('CalculateTariff', itemId, organizationId);
            return JSON.parse(result.toString());
        } catch (error) {
            logger.error('Failed to calculate tariff:', error);
            throw error;
        }
    }

    async createDispute(id, itemId, disputeType, description, raisedBy) {
        if (!this.initialized) {
            throw new Error('Fabric service not initialized');
        }
        try {
            const result = await this.contract.submitTransaction('CreateDispute', id, itemId, disputeType, description, raisedBy);
            return JSON.parse(result.toString());
        } catch (error) {
            logger.error('Failed to create dispute:', error);
            throw error;
        }
    }

    async getDispute(id) {
        if (!this.initialized) {
            throw new Error('Fabric service not initialized');
        }
        try {
            const result = await this.contract.evaluateTransaction('GetDispute', id);
            return JSON.parse(result.toString());
        } catch (error) {
            logger.error('Failed to get dispute:', error);
            throw error;
        }
    }

    async updateDisputeStatus(id, status, resolution, assignedTo) {
        if (!this.initialized) {
            throw new Error('Fabric service not initialized');
        }
        try {
            const result = await this.contract.submitTransaction('UpdateDisputeStatus', id, status, resolution, assignedTo);
            return JSON.parse(result.toString());
        } catch (error) {
            logger.error('Failed to update dispute status:', error);
            throw error;
        }
    }

    async getAllDisputes(status = '') {
        if (!this.initialized) {
            throw new Error('Fabric service not initialized');
        }
        try {
            const result = await this.contract.evaluateTransaction('GetAllDisputes', status);
            return JSON.parse(result.toString());
        } catch (error) {
            logger.error('Failed to get all disputes:', error);
            throw error;
        }
    }

    async isConnected() {
        return this.initialized;
    }

    async disconnect() {
        try {
            this.gateway.disconnect();
            this.initialized = false;
            logger.info('Fabric service disconnected');
        } catch (error) {
            logger.error('Error disconnecting Fabric service:', error);
        }
    }
}

module.exports = { FabricService };
