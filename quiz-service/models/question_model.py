import uuid, json
from models.db import db

class Question(db.Model):
    __tablename__ = "questions"

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    quiz_id = db.Column(db.String(36), db.ForeignKey("quizzes.id"), nullable=False)

    text = db.Column(db.String(500), nullable=False)
    options_json = db.Column(db.Text, nullable=False)
    correct_indexes_json = db.Column(db.Text, nullable=False)
    points = db.Column(db.Integer, nullable=False)

    @property
    def options(self):
        return json.loads(self.options_json)

    @property
    def correct_indexes(self):
        return json.loads(self.correct_indexes_json)
