# BWMS: Blockchain-Based Warehouse Management System

[![DOI](https://joss.theoj.org/papers/10.21105/joss.00000/status.svg)](https://doi.org/10.21105/joss.00000)
[![status](https://joss.theoj.org/papers/10.21105/joss.00000/status.svg)](https://joss.theoj.org/papers/10.21105/joss.00000)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

BWMS (Blockchain-Based Warehouse Management System) is an open-source research software that integrates blockchain technology, machine learning, and ERP systems to optimize dimensional weight calculations in warehouse operations. The system addresses critical challenges in logistics and supply chain management by providing blockchain-governed provenance for device calibration, tariff integrity, and dispute resolution while optimizing dimensional weight predictions for cost-effective shipping calculations.

## Statement of Need

Traditional warehouse management systems face significant challenges in accurately calculating dimensional weight (DW) for shipping cost optimization, managing tariff policies, and resolving disputes in a transparent and immutable manner. The current practice of manual dimensional weight calculations is prone to errors and inconsistencies that result in financial losses for logistics companies and e-commerce platforms. Additionally, disputes regarding measurements and tariff calculations often lack transparent resolution mechanisms.

BWMS addresses these challenges by providing:

- A blockchain-governed system for immutable recording of item measurements
- Machine learning models for optimized dimensional weight predictions
- Standardized tariff policy management with blockchain-verified calculations
- Transparent dispute resolution workflows with immutable audit trails
- Cost-minimization through ML-optimized DW policy selection

The software is particularly valuable for research in logistics optimization, supply chain transparency, and blockchain applications in enterprise systems. It enables researchers to study the impact of blockchain governance on warehouse operations efficiency and cost optimization.

## Getting Started

### Prerequisites

- Docker (v20.10 or higher)
- Docker Compose (v2.0 or higher)
- PowerShell (for Windows users) or a Unix-like shell (for Mac/Linux users)

### Installation and Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/username/bwms.git
   cd bwms
   ```

2.  Run the startup script. This will generate all necessary crypto material, start the Hyperledger Fabric network, and launch the backend service.

    For Windows (using PowerShell):
    ```powershell
    ./start.ps1
    ```

    For Mac/Linux:
    ```bash
    ./start.sh
    ```
    
    This will start the following services:
    - Hyperledger Fabric network with a single peer and orderer
    - A CLI container to deploy and interact with the chaincode
    - The Node.js backend service

## Architecture

The system is fully containerized using Docker and Docker Compose, and it consists of the following services:

- **Hyperledger Fabric Network**:
  - `ca.org1.example.com`: The Certificate Authority for the organization.
  - `orderer.example.com`: The ordering service for the network.
  - `peer0.org1.example.com`: The peer node that maintains the ledger and runs the chaincode.
- **Backend Service**:
  - `backend`: A Node.js/Express application that provides a RESTful API for interacting with the blockchain network and the ML model.
- **CLI Service**:
  - `cli`: A container with the Hyperledger Fabric tools that is used to create the channel, deploy the chaincode, and interact with the network for administrative tasks.

## Usage

The backend service is available at `http://localhost:8080`.

For detailed API documentation, please see the [API.md](API.md) file.

### API Examples

#### Record Item Measurement
```bash
curl -X POST http://localhost:8080/api/warehouse/items \
  -H "Content-Type: application/json" \
  -d '{
    "id": "item_001",
    "length": 15.5,
    "width": 8.2,
    "height": 12.1,
    "weight": 4.5,
    "organizationId": "org1"
  }'
```

#### Create Tariff Policy
```bash
curl -X POST http://localhost:8080/api/warehouse/tariffs \
  -H "Content-Type: application/json" \
  -d '{
    "id":"weight_tariff_1",
    "name":"Weight-Based Shipping",
    "description":"Tariff based on item weight",
    "rate":0.15,
    "unit":"weight",
    "category":"shipping",
    "createdBy":"admin"
  }'
```

#### Create Dispute
```bash
curl -X POST http://localhost:8080/api/warehouse/disputes \
  -H "Content-Type: application/json" \
  -d '{
    "id":"dispute_1",
    "itemId":"item_1",
    "disputeType":"measurement",
    "description":"Weight measurement discrepancy",
    "raisedBy":"customer_1"
  }'
```

### Running Demos

Generate synthetic data:
```bash
python erp-prototype/demo/generate_expanded_data.py
```

Run demo scenarios:
```bash
npm run demo
```

Generate performance plots:
```bash
python erp-prototype/demo/plot_kpis.py
```

## Research Applications

BWMS has been applied in research studies examining:

- Blockchain impact on warehouse operation transparency and trust
- Machine learning optimization for dimensional weight calculations
- Cost-minimization strategies in shipping tariff policies
- Dispute resolution effectiveness in logistics operations
- Comparative analysis of traditional vs. blockchain-based warehouse management

The system has generated performance KPIs including latency (1.47s for proposed system vs. 2.03s baseline), cost per shipment ($0.010 vs. $0.050 baseline), and dispute resolution rates (0.4% vs. 2.3% baseline), demonstrating significant improvements in warehouse operational efficiency.

## Contributing

We welcome contributions from the community! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

## License

This project is licensed under the MIT License - see the [LICENSE](license) file for details.

## Citation

If you use this software in your research, please cite:

```
@article{bwms2025,
  title={BWMS: Blockchain-Based Warehouse Management System with ML-Optimized Dimensional Weight Calculations},
  author={Xenos, Alexandros and others},
  journal={Journal of Open Source Software},
  volume={},
  number={},
  pages={},
  year={2025},
  doi={}
}
```

## Support

If you have questions or need help, please open an issue in the GitHub repository.

## Acknowledgements

This research software was developed with support from [funding body] and contributions from the open-source community.