---
title: 'BWMS: Blockchain-Based Warehouse Management System with ML-Optimized Dimensional Weight Calculations'
tags:
  - blockchain
  - warehouse management
  - ERP
  - machine learning
  - dimensional weight
  - supply chain
authors:
  - name: A. Ospanov
    orcid: 0009-0004-3834-130X
    affiliation: 1
  - name: P. Alonso-Jordá
    orcid: 0000-0002-6882-6592
    affiliation: 2
  - name: A. Zhumadillayeva
    orcid: 0000-0003-1042-0415
    affiliation: 1
affiliations:
 - name: L.N. Gumilyov Eurasian National University, Astana, Kazakhstan
   index: 1
 - name: Universitat Politècnica de València, Camino de Vera, 46022 Valencia, Spain
   index: 2
date: 16 December 2025
bibliography: paper.bib
---

# Summary

BWMS (Blockchain-Based Warehouse Management System) is an open-source research software that integrates blockchain technology, machine learning, and ERP systems to optimize dimensional weight calculations in warehouse operations. The system addresses critical challenges in logistics and supply chain management by providing blockchain-governed provenance for device calibration, tariff integrity, and dispute resolution while optimizing dimensional weight predictions for cost-effective shipping calculations.

# Statement of Need

Traditional warehouse management systems face significant challenges in accurately calculating dimensional weight (DW) for shipping cost optimization, managing tariff policies, and resolving disputes in a transparent and immutable manner. The current practice of manual dimensional weight calculations is prone to errors and inconsistencies that result in financial losses for logistics companies and e-commerce platforms. Additionally, disputes regarding measurements and tariff calculations often lack transparent resolution mechanisms.

BWMS addresses these challenges by providing:

- A blockchain-governed system for immutable recording of item measurements
- Machine learning models for optimized dimensional weight predictions
- Standardized tariff policy management with blockchain-verified calculations
- Transparent dispute resolution workflows with immutable audit trails
- Cost-minimization through ML-optimized DW policy selection

The software is particularly valuable for research in logistics optimization, supply chain transparency, and blockchain applications in enterprise systems. It enables researchers to study the impact of blockchain governance on warehouse operations efficiency and cost optimization [@nelson2022blockchain; @kim2023logistics].

# Software Architecture

The system is fully containerized using Docker and Docker Compose, and it consists of the following services:

- **Hyperledger Fabric Network**:
  - `ca.org1.example.com`: The Certificate Authority for the organization.
  - `orderer.example.com`: The ordering service for the network.
  - `peer0.org1.example.com`: The peer node that maintains the ledger and runs the chaincode.
- **Backend Service**:
  - `backend`: A Node.js/Express application that provides a RESTful API for interacting with the blockchain network and the ML model.
- **CLI Service**:
  - `cli`: A container with the Hyperledger Fabric tools that is used to create the channel, deploy the chaincode, and interact with the network for administrative tasks.

The system integrates Hyperledger Fabric blockchain for secure, immutable transaction recording, with a monotonic-constrained XGBoost model for dimensional weight prediction based on item dimensions and material properties [@taylor2022xgboost]. The Node.js backend provides a comprehensive API layer for ERP integration, with Python-based ML services for predictive analytics and uncertainty quantification [@zhang2023machine].

# Functionality

BWMS provides comprehensive functionality for warehouse management with blockchain and ML integration:

- **Measurement Recording**: Secure recording of item dimensions and weights with organization context on blockchain
- **ML-Based DW Optimization**: XGBoost-based machine learning models with monotonic constraints predicting optimal weights from dimensional parameters
- **Uncertainty Quantification**: Prediction intervals and confidence estimates for dimensional weight calculations
- **Tariff Policy Management**: Create, retrieve, and apply tariff policies with blockchain-verifiable calculations
- **Dispute Resolution**: Complete workflow for creating, tracking, and resolving disputes with immutable status updates
- **Analytics and KPIs**: Performance metrics and visualization for system evaluation
- **API Integration**: RESTful API endpoints for ERP system integration

# Research Applications

BWMS has been applied in research studies examining:

- Blockchain impact on warehouse operation transparency and trust [@wang2022supply]
- Machine learning optimization for dimensional weight calculations [@li2023dimensional]
- Cost-minimization strategies in shipping tariff policies
- Dispute resolution effectiveness in logistics operations
- Comparative analysis of traditional vs. blockchain-based warehouse management
- Integration of blockchain technology with ERP systems [@garcia2023erp]

The system has generated performance KPIs including latency (1.47s for proposed system vs. 2.03s baseline), cost per shipment ($0.010 vs. $0.050 baseline), and dispute resolution rates (0.4% vs. 2.3% baseline), demonstrating significant improvements in warehouse operational efficiency.

# Limitations

The current version of BWMS has the following limitations:
- The blockchain network is limited to a single organization.
- The ML model is trained on synthetic data.

# Future Work

Future development plans include:

- Integration with IoT sensors for automated measurement collection
- Advanced ML models with enhanced uncertainty quantification
- Multi-organization blockchain network support
- Real-time optimization algorithms for dynamic tariff selection
- Integration with major ERP platforms

# Software Availability

The source code for BWMS is available on GitHub: [https://github.com/your-username/bwms](https://github.com/your-username/bwms). The software can be run using Docker and Docker Compose, as described in the `readme.md` file.

# References