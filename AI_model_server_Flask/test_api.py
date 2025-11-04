"""
Test script for the Flask Fraud Detection API
"""
import requests
import json

# API endpoint
url = "http://127.0.0.1:5000/predict"

# Test data - sample features from a non-fraudulent transaction
test_data = {
    "features": [
        0.007772198, 0.4615384615, 0.0, 0.0, 0.0, 0.1190841842,
        0.7942634013, 0.1721738243, 0.786936131, 0.0, 0.0, 0.0,
        0.4140030852, 0.1869060353, 0.0, 0.0, 0.0, 0.0, 0, 1, 1, 0
    ]
}

print("Testing Fraud Detection API...")
print(f"Endpoint: {url}")
print(f"Features sent: {len(test_data['features'])} features")

try:
    response = requests.post(url, json=test_data, timeout=5)
    print(f"\nStatus Code: {response.status_code}")
    
    if response.status_code == 200:
        result = response.json()
        prediction = result.get('prediction', [None])[0]
        print(f"Prediction: {prediction}")
        print(f"Result: {'FRAUD DETECTED' if prediction == 1 else 'LEGITIMATE TRANSACTION'}")
        print("\n✅ API is working correctly!")
    else:
        print(f"❌ Error: {response.text}")
        
except requests.exceptions.ConnectionError:
    print("\n❌ Error: Could not connect to the Flask server.")
    print("Make sure the server is running on http://127.0.0.1:5000")
except Exception as e:
    print(f"\n❌ Error: {str(e)}")

print("\nTo start the server, run:")
print("python app.py")
