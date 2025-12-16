#!/bin/bash

# import utils
. scripts/envVar.sh

# set environment variables
set -x
peer lifecycle chaincode queryinstalled >&log.txt
res=$?
set +x
cat log.txt
PACKAGE_ID=$(sed -n "/${CC_NAME}_${CC_VERSION}/{s/^Package ID: //; s/, Label:.*$//; p;}" log.txt)
verifyResult $res "Query installed on peer0.org1 has failed"
echo "===================== Query installed successful on peer0.org1 on channel ===================== "
echo
