from flask import Flask
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.get("/health")
def health():
    return {"service": "quiz-service", "status": "OK"}

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5001, debug=True)
