import uuid, json
from datetime import datetime
from models.db import db

class Attempt(db.Model):
    __tablename__ = "attempts"

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    quiz_id = db.Column(db.String(36), db.ForeignKey("quizzes.id"), nullable=False)
    user_id = db.Column(db.Integer, nullable=False)

    started_at = db.Column(db.DateTime, default=datetime.utcnow)
    submitted_at = db.Column(db.DateTime, nullable=True)

    elapsed_seconds = db.Column(db.Integer, nullable=True)
    score = db.Column(db.Integer, nullable=True)

    status = db.Column(db.String(20), default="STARTED")
    answers_json = db.Column(db.Text, nullable=True)

    @property
    def answers(self):
        return json.loads(self.answers_json) if self.answers_json else []
