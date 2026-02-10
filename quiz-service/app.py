import os
from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
import traceback

from routes.quiz_routes import quiz_bp
from routes.admin_routes import admin_bp
from routes.play_routes import play_bp
from middlewares.error_handler import register_error_handlers

from models.db import db
from models.quiz_model import Quiz
from models.question_model import Question
from models.attempt_model import Attempt

from infrastructure.cache import redis_client

import time
from sqlalchemy import text

def wait_for_db(db, retries=30, delay=2):
    for i in range(retries):
        try:
            db.session.execute(text("SELECT 1"))
            return True
        except Exception as e:
            print(f"[DB WAIT] MySQL nije spreman ({i+1}/{retries}) -> {e}")
            time.sleep(delay)
    return False

def create_app():
    load_dotenv()
    app = Flask(__name__)
    CORS(app)

     # >>> ORM CONFIG (NOVO)
    app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("QUIZ_DB_URL")
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    db.init_app(app)
    with app.app_context():
        ok = wait_for_db(db, retries=30, delay=2)
        if not ok:
            raise RuntimeError("MySQL nije spreman nakon čekanja. Provjeri db_quiz servis.")
        db.create_all()

    # <<< ORM CONFIG

    register_error_handlers(app)

    @app.errorhandler(Exception)
    def handle_any_error(e):
        print("=== QUIZ SERVICE ERROR ===")
        traceback.print_exc()
        return {"error": "Internal server error", "details": str(e)}, 500

    @app.get("/health")
    def health():
        return {"service": "quiz-service", "status": "OK"}

    app.register_blueprint(quiz_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(play_bp)

    try:
        redis_client.ping()
        print("Redis connected OK")
    except Exception as e:
        print("Redis NOT available:", e)   

    return app



if __name__ == "__main__":
    app = create_app()
    port = int(os.getenv("QUIZ_SERVICE_PORT", "5001"))
    app.run(host="0.0.0.0", port=port, debug=True, use_reloader=False)
