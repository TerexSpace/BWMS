const { spawn } = require('child_process');
const path = require('path');
const log4js = require('log4js');
const logger = log4js.getLogger();

class MLService {
    constructor() {
        this.modelPath = path.join(__dirname, '../optimization/dw_model.json');
        this.pythonScript = path.join(__dirname, '../optimization/model.py');
        this.initialized = false;
        this.initialize();
    }

    async initialize() {
        try {
            // Check if model file exists
            const fs = require('fs');
            if (!fs.existsSync(this.modelPath)) {
                logger.warn('ML model file not found, will train model on first prediction');
                this.initialized = true; // Allow initialization even without model
            } else {
                this.initialized = true;
                logger.info('ML service initialized successfully');
            }
        } catch (error) {
            logger.error('Failed to initialize ML service:', error);
            throw error;
        }
    }

    /**
     * Predict weight using the trained ML model with uncertainty quantification
     * @param {Array<number>} features - [length, width, height, density_factor]
     * @returns {Object} Object containing prediction and uncertainty estimates
     */
    async predictWeight(features) {
        if (!this.initialized) {
            throw new Error('ML service not initialized');
        }

        try {
            // Ensure model is trained
            await this.ensureModelExists();

            // Use Python script to make prediction
            const result = await this.callPythonModel(features);

            logger.info(`Weight prediction: ${result.prediction.toFixed(2)} (±${result.uncertainty.toFixed(2)}) for features: ${features.join(', ')}`);

            return result;

        } catch (error) {
            logger.error('Failed to predict weight:', error);

            // Fallback to simple volume-based calculation with default uncertainty
            const [length, width, height, densityFactor] = features;
            const volume = length * width * height;
            const fallbackWeight = volume * densityFactor * 0.001; // Simple density calculation

            logger.info(`Using fallback calculation: ${fallbackWeight.toFixed(2)}`);

            return {
                prediction: fallbackWeight,
                uncertainty: 0.5, // Default uncertainty for fallback
                lower_bound: fallbackWeight - 0.5,
                upper_bound: fallbackWeight + 0.5
            };
        }
    }

    /**
     * Ensure the ML model exists, train if necessary
     */
    async ensureModelExists() {
        const fs = require('fs');

        if (fs.existsSync(this.modelPath)) {
            return; // Model already exists
        }

        logger.info('Training ML model...');

        try {
            // Check if training data exists
            const dataPath = path.join(__dirname, '../demo/synthetic_data.csv');
            if (!fs.existsSync(dataPath)) {
                throw new Error('Training data not found');
            }

            // Train the model using Python script
            await this.trainModel();

            logger.info('ML model trained successfully');

        } catch (error) {
            logger.error('Failed to train model:', error);
            throw error;
        }
    }

    /**
     * Train the ML model using Python
     */
    async trainModel() {
        return new Promise((resolve, reject) => {
            const pythonProcess = spawn('python', [
                path.join(__dirname, '../optimization/train.py')
            ], {
                cwd: path.join(__dirname, '../'),
                stdio: ['pipe', 'pipe', 'pipe']
            });

            let stdout = '';
            let stderr = '';

            pythonProcess.stdout.on('data', (data) => {
                stdout += data.toString();
            });

            pythonProcess.stderr.on('data', (data) => {
                stderr += data.toString();
            });

            pythonProcess.on('close', (code) => {
                if (code === 0) {
                    logger.info('Model training completed successfully');
                    resolve();
                } else {
                    logger.error('Model training failed:', stderr);
                    reject(new Error(`Training failed with code ${code}: ${stderr}`));
                }
            });

            pythonProcess.on('error', (error) => {
                logger.error('Error running training script:', error);
                reject(error);
            });
        });
    }

    /**
     * Call Python model for prediction
     * @param {Array<number>} features - Input features
     * @returns {Object} Prediction result with uncertainty estimates
     */
    async callPythonModel(features) {
        return new Promise((resolve, reject) => {
            // Create a temporary input for the Python script
            const inputData = features.join(',');

            const pythonProcess = spawn('python', [
                '-c',
                `
import sys
import json
import numpy as np
import xgboost as xgb
import pandas as pd

def predict_weight_with_uncertainty(features):
    """
    Load the trained model and make predictions with uncertainty estimation.
    This function provides both the prediction and uncertainty estimates.
    """
    # Load the model
    model = xgb.Booster()
    model.load_model("dw_model.json")

    # Prepare input data
    dmatrix = xgb.DMatrix(np.array([features]), feature_names=['L', 'W', 'H', 'DF'])

    # Get the prediction
    prediction = model.predict(dmatrix)[0]

    # For uncertainty estimation, we'll use a simple approach based on model metadata
    # and input feature values
    try:
        import os
        if os.path.exists('dw_model_metadata.json'):
            with open('dw_model_metadata.json', 'r') as f:
                metadata = json.load(f)
            rmse = metadata.get('rmse', 0.1)  # Default to 0.1 if not available
        else:
            rmse = 0.1  # Default RMSE if no metadata available

        # Estimate uncertainty based on feature values and model RMSE
        # This is a simplified approach - more sophisticated methods exist
        feature_magnitude = np.mean(np.abs(features))
        uncertainty = rmse * (1 + 0.1 * feature_magnitude)  # Scale uncertainty with feature magnitude

        return {
            'prediction': float(prediction),
            'uncertainty': float(uncertainty),
            'lower_bound': float(prediction - uncertainty),
            'upper_bound': float(prediction + uncertainty)
        }
    except:
        # Fallback: return just the prediction
        return {
            'prediction': float(prediction),
            'uncertainty': 0.0,
            'lower_bound': float(prediction),
            'upper_bound': float(prediction)
        }

# Read features from command line argument
features = [float(x) for x in sys.argv[1].split(',')]
result = predict_weight_with_uncertainty(features)

# Convert numpy types to native Python types for JSON serialization
print(json.dumps(result))
                `,
                inputData
            ], {
                cwd: path.join(__dirname, '../'),
                stdio: ['pipe', 'pipe', 'pipe']
            });

            let stdout = '';
            let stderr = '';

            pythonProcess.stdout.on('data', (data) => {
                stdout += data.toString();
            });

            pythonProcess.stderr.on('data', (data) => {
                stderr += data.toString();
            });

            pythonProcess.on('close', (code) => {
                if (code === 0) {
                    try {
                        const result = JSON.parse(stdout.trim());
                        resolve(result);
                    } catch (parseError) {
                        logger.error('Failed to parse Python output:', stdout);
                        reject(parseError);
                    }
                } else {
                    logger.error('Python prediction failed:', stderr);
                    reject(new Error(`Prediction failed with code ${code}: ${stderr}`));
                }
            });

            pythonProcess.on('error', (error) => {
                logger.error('Error running Python prediction:', error);
                reject(error);
            });
        });
    }

    /**
     * Get model information and statistics
     * @returns {Object} Model details
     */
    async getModelInfo() {
        const fs = require('fs');

        const modelInfo = {
            modelPath: this.modelPath,
            exists: fs.existsSync(this.modelPath),
            pythonScript: this.pythonScript,
            scriptExists: fs.existsSync(this.pythonScript + '.py') || fs.existsSync(this.pythonScript),
            status: this.initialized ? 'initialized' : 'not_initialized'
        };

        if (modelInfo.exists) {
            try {
                const stats = fs.statSync(this.modelPath);
                modelInfo.lastModified = stats.mtime;
                modelInfo.size = stats.size;
            } catch (error) {
                logger.error('Error getting model file stats:', error);
            }
        }

        return modelInfo;
    }

    /**
     * Check if service is ready for predictions
     * @returns {boolean} Service readiness
     */
    async isReady() {
        return this.initialized;
    }

    /**
     * Cleanup resources
     */
    async cleanup() {
        logger.info('ML service cleanup completed');
    }
}

module.exports = { MLService };
