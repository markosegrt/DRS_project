import uuid
from datetime import datetime
from models.db import db

class Quiz(db.Model):
    __tablename__ = "quizzes"

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title = db.Column(db.String(200), nullable=False)
    duration = db.Column(db.Integer, nullable=False)
    author_id = db.Column(db.Integer, nullable=False)

    status = db.Column(db.String(20), default="PENDING")
    reject_reason = db.Column(db.String(500), nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    questions = db.relationship(
        "Question",
        backref="quiz",
        cascade="all, delete-orphan",
        lazy=True
    )
