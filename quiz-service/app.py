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


def create_app():
    load_dotenv()
    app = Flask(__name__)
    CORS(app)

     # >>> ORM CONFIG (NOVO)
    app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("QUIZ_DB_URL")
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    db.init_app(app)
    with app.app_context():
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

    return app



if __name__ == "__main__":
    app = create_app()
    port = int(os.getenv("QUIZ_SERVICE_PORT", "5001"))
    app.run(host="0.0.0.0", port=port, debug=True)
@app.errorhandler(Exception)
def handle_any_error(e):
    print("=== QUIZ SERVICE ERROR ===")
    traceback.print_exc()
    return {"error": "Internal server error", "details": str(e)}, 500
