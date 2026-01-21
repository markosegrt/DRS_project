import os
import requests

def notify_server_result(bearer: str, payload: dict):
    base = os.getenv("SERVER_BASE_URL", "http://localhost:5000")
    try:
        requests.post(
            f"{base}/internal/quiz-result",
            json=payload,
            headers={"Authorization": bearer},
            timeout=10
        )
    except Exception:
        # ne ruši proces obrade zbog maila
        pass
