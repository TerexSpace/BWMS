import xgboost as xgb
import numpy as np
import json
import os

def predict_weight(features):
    """
    Legacy function to predict weight without uncertainty (maintained for compatibility)
    """
    model = xgb.Booster()
    model.load_model("dw_model.json")
    dmatrix = xgb.DMatrix(np.array([features]), feature_names=['L', 'W', 'H', 'DF'])
    return model.predict(dmatrix)[0]

def predict_weight_with_uncertainty(features):
    """
    Predict weight with uncertainty estimation using the trained model
    """
    # Load the model
    model = xgb.Booster()
    model.load_model("dw_model.json")

    # Prepare input data
    dmatrix = xgb.DMatrix(np.array([features]), feature_names=['L', 'W', 'H', 'DF'])

    # Get the prediction
    prediction = model.predict(dmatrix)[0]

    # For uncertainty estimation, we'll use the model metadata
    try:
        if os.path.exists('dw_model_metadata.json'):
            with open('dw_model_metadata.json', 'r') as f:
                metadata = json.load(f)
            rmse = metadata.get('rmse', 0.1)  # Default to 0.1 if not available
        else:
            rmse = 0.1  # Default RMSE if no metadata available

        # Estimate uncertainty based on feature values and model RMSE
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