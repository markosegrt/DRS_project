from flask import Flask, request
from flask_cors import CORS
from flask_socketio import SocketIO

from utils.config import Config
from models.db import db
from models.user import User  # noqa: F401
from models.revoked_token import RevokedToken  # noqa: F401

from utils.password_hasher import PasswordHasher
from utils.jwt_utils import JwtProvider
from utils.mailer import Mailer

from services.auth_service import AuthService
from services.user_service import UserService
from services.quiz_service import QuizService

from controllers.auth_controller import AuthController
from controllers.user_controller import UserController
from controllers.admin_controller import AdminController
from controllers.quiz_controller import QuizController
from controllers.internal_controller import InternalController

from middlewares.error_middleware import register_error_handlers
from middlewares.auth_middleware import require_auth, require_role

from routes.auth_routes import build_auth_routes
from routes.user_routes import build_user_routes
from routes.admin_routes import build_admin_routes
from routes.quiz_routes import build_quiz_routes
from routes.internal_routes import build_internal_routes

from infrastructure.cache import redis_client

import time
from sqlalchemy import text

def wait_for_db(db, retries=30, delay=2):
    for i in range(retries):
        try:
            db.session.execute(text("SELECT 1"))
            return True
        except Exception as e:
            print(f"[DB WAIT] db_users nije spreman ({i+1}/{retries}) -> {e}")
            time.sleep(delay)
    return False


def create_app():
    app = Flask(__name__)
    CORS(app)

    app.config["SECRET_KEY"] = Config.SECRET_KEY
    app.config["SQLALCHEMY_DATABASE_URI"] = Config.DB_URL
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    db.init_app(app)
    with app.app_context():
        ok = wait_for_db(db, retries=30, delay=2)
        if not ok:
            raise RuntimeError("MySQL (db_users) nije spreman nakon čekanja.")
        db.create_all()

    socketio = SocketIO(app, cors_allowed_origins="*", async_mode="threading")

    # DODATO: eksplicitni WS namespace "/ws" (da front dobija real-time evente stabilno)
    @socketio.on("connect")
    def ws_connect():
        print("[WS] connected:", request.sid)


    @socketio.on("disconnect")
    def ws_disconnect():
        print("[WS] disconnected:", request.sid)

    hasher = PasswordHasher()
    jwtp = JwtProvider(
        secret=Config.SECRET_KEY,
        issuer=Config.JWT_ISSUER,
        audience=Config.JWT_AUDIENCE,
        access_minutes=Config.JWT_ACCESS_MINUTES,
    )
    mailer = Mailer(
        mode=Config.MAIL_MODE,
        mail_from=Config.MAIL_FROM,
        smtp_host=Config.SMTP_HOST,
        smtp_port=Config.SMTP_PORT,
        smtp_user=Config.SMTP_USER,
        smtp_pass=Config.SMTP_PASS,
        smtp_tls=Config.SMTP_TLS,
        smtp_ssl=Config.SMTP_SSL,
    )

    auth_service = AuthService(hasher, jwtp, Config.MAX_FAILED_LOGINS, Config.LOCKOUT_SECONDS)
    user_service = UserService(mailer)
    quiz_service = QuizService(Config.QUIZ_SERVICE_URL, socketio, mailer)

    auth_controller = AuthController(auth_service)
    user_controller = UserController(user_service)
    admin_controller = AdminController(user_service)
    quiz_controller = QuizController(quiz_service)
    internal_controller = InternalController(user_service)

    req_auth = require_auth(jwtp)

    app.register_blueprint(build_auth_routes(auth_controller, req_auth), url_prefix="/auth")
    app.register_blueprint(build_user_routes(user_controller, req_auth), url_prefix="/users")
    app.register_blueprint(build_admin_routes(admin_controller, req_auth, require_role), url_prefix="/admin")
    app.register_blueprint(build_quiz_routes(quiz_controller, req_auth, require_role), url_prefix="/quizzes")
    app.register_blueprint(build_internal_routes(internal_controller, req_auth), url_prefix="/internal")

    register_error_handlers(app)

    @app.get("/health")
    def health():
        return {"status": "ok"}

    @app.get("/db-check")
    def db_check():
        with db.engine.connect() as conn:
            conn.execute(db.text("SELECT 1"))
        return {"db": "connected"}

    # TEST Redis konekcije (sigurno se izvršava)
    try:
        redis_client.ping()
        print("Redis connected OK")
    except Exception as e:
        print("Redis NOT available:", e)

    app.socketio = socketio  # type: ignore[attr-defined]
    return app


if __name__ == "__main__":
    app = create_app()
    app.socketio.run(app, host="0.0.0.0", port=5000, debug=True, use_reloader=False, allow_unsafe_werkzeug=True)  # type: ignore[attr-defined]
