const path = require('path');

const config = {
    connectionProfile: path.resolve(__dirname, '..', '..', 'fabric-network', 'connection-org1.json'),
    walletPath: path.resolve(__dirname, '..', '..', 'wallet'),
    channelName: 'mychannel',
    chaincodeName: 'warehouse',
    mspId: 'Org1MSP',
    adminUserId: 'admin',
    adminUserPasswd: 'adminpw',
    caName: 'ca.org1.example.com',
    org1UserId: 'appUser',
};

module.exports = config;
