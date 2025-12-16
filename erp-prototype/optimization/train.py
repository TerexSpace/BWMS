import xgboost as xgb
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error
import json
import os

def train_monotonic_xgboost():
    """
    Trains an XGBoost model with monotonic constraints for dimensional weight prediction.
    Implements monotonic increasing constraints for dimensions to ensure that
    larger dimensions result in equal or greater predicted weights.
    """
    # Load the data
    df = pd.read_csv("demo/synthetic_data.csv")
    X = df[['L','W','H','DF']]
    y = df['optimal_weight']

    # Define monotonic constraints: all dimensions should have positive (increasing) relationship with weight
    # [1, 1, 1, 0] means L, W, H have monotonic increasing constraints, DF has no constraint
    monotone_constraints = [1, 1, 1, 0]

    # Prepare training data
    dtrain = xgb.DMatrix(X, label=y)

    # Set parameters with monotonic constraints
    params = {
        "objective": "reg:squarederror",
        "monotone_constraints": str(monotone_constraints),
        "max_depth": 6,
        "learning_rate": 0.1,
        "subsample": 0.8,
        "colsample_bytree": 0.8,
        "random_state": 42
    }

    # Train the model
    model = xgb.train(
        params,
        dtrain,
        num_boost_round=100,
        verbose_eval=False
    )

    # Save the model
    model.save_model("dw_model.json")

    # Calculate and save model metrics
    predictions = model.predict(dtrain)
    mse = mean_squared_error(y, predictions)
    rmse = np.sqrt(mse)

    # Calculate feature importance
    importance = model.get_score(importance_type='gain')

    # Save model metadata
    model_metadata = {
        "mse": float(mse),
        "rmse": float(rmse),
        "feature_importance": importance,
        "monotonic_constraints": monotone_constraints,
        "training_samples": len(df)
    }

    with open("dw_model_metadata.json", "w") as f:
        json.dump(model_metadata, f, indent=2)

    print(f"Model trained with monotonic constraints")
    print(f"RMSE: {rmse:.4f}")
    print(f"Feature importance: {importance}")

    return model

if __name__ == "__main__":
    model = train_monotonic_xgboost()
    print("Training complete. Model saved to dw_model.json")