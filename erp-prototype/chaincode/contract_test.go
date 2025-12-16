package main

import (
	"encoding/json"
	"testing"
	"time"

	"github.com/hyperledger/fabric-chaincode-go/shim"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
)

type MockStub struct {
	shim.MockStub
	args [][]byte
}

func (ms *MockStub) GetFunctionAndParameters() (string, []string) {
	params := make([]string, len(ms.args))
	for i, v := range ms.args {
		params[i] = string(v)
	}
	return params[0], params[1:]
}

func (ms *MockStub) GetTxTimestamp() (*time.Time, error) {
	t := time.Date(2020, 1, 1, 0, 0, 0, 0, time.UTC)
	return &t, nil
}

type MockTransactionContext {
	contractapi.TransactionContext
	mockStub *MockStub
}

func (m *MockTransactionContext) GetStub() shim.ChaincodeStubInterface {
	return m.mockStub
}

func TestRecordMeasurement(t *testing.T) {
	ctx, stub := prepMocks("recordMeasurement", "item1", "10", "20", "30", "100", "org1")

	contract := WarehouseContract{}
	err := contract.RecordMeasurement(ctx, "item1", 10, 20, 30, 100, "org1")
	assert.NoError(t, err)

	expectedMeasurement := Measurement{
		ID:             "item1",
		Length:         10,
		Width:          20,
		Height:         30,
		Weight:         100,
		OrganizationID: "org1",
		Timestamp:      time.Date(2020, 1, 1, 0, 0, 0, 0, time.UTC),
	}
	expectedMeasurementJSON, _ := json.Marshal(expectedMeasurement)
    stub.On("PutState", "item1", expectedMeasurementJSON).Return(nil)
	stub.AssertCalled(t, "PutState", "item1", mock.Anything)
}

func TestGetMeasurement(t *testing.T) {
	ctx, stub := prepMocks("getMeasurement", "item1")

	expectedMeasurement := Measurement{
		ID:             "item1",
		Length:         10,
		Width:          20,
		Height:         30,
		Weight:         100,
		OrganizationID: "org1",
		Timestamp:      time.Date(2020, 1, 1, 0, 0, 0, 0, time.UTC),
	}
	expectedMeasurementJSON, _ := json.Marshal(expectedMeasurement)
	stub.On("GetState", "item1").Return(expectedMeasurementJSON, nil)

	contract := WarehouseContract{}
	measurementJSON, err := contract.GetMeasurement(ctx, "item1")
	assert.NoError(t, err)
	assert.JSONEq(t, string(expectedMeasurementJSON), measurementJSON)
}

func prepMocks(funcName string, args ...string) (*MockTransactionContext, *MockStub) {
	contract := new(WarehouseContract)
	mockStub := new(MockStub)
	mockStub.Name = "mockStub"
	mockTXContext := &MockTransactionContext{
		mockStub: mockStub,
	}

    var byteArgs [][]byte
    for _, arg := range args {
        byteArgs = append(byteArgs, []byte(arg))
    }
    mockStub.args = byteArgs


	mockTXContext.SetClientIdentity(nil)
	mockTXContext.SetStub(mockStub)

	return mockTXContext, mockStub
}
