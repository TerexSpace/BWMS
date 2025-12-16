#!/bin/bash

CHANNEL_NAME="$1"
CC_RUNTIME_LANGUAGE="$2"
CC_VERSION="$3"
CC_SRC_PATH="$4"
CC_NAME="$5"

# import utils
. scripts/envVar.sh

# package the chaincode
./scripts/packageCC.sh $CC_NAME $CC_SRC_PATH $CC_RUNTIME_LANGUAGE $CC_VERSION 

# install the chaincode
./scripts/installCC.sh $CC_NAME

# query installed chaincode
./scripts/queryInstalled.sh

# approve the chaincode
./scripts/approveCC.sh $CC_NAME $CC_VERSION $CHANNEL_NAME

# commit the chaincode
./scripts/commitCC.sh $CC_NAME $CC_VERSION $CHANNEL_NAME

# query committed chaincode
./scripts/queryCommitted.sh $CC_NAME $CHANNEL_NAME

# initialize the chaincode
./scripts/initCC.sh $CC_NAME $CHANNEL_NAME

exit 0
