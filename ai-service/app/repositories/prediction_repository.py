from sqlalchemy.orm import Session
from app.models.prediction_log import PredictionLog

class PredictionRepository:
    def __init__(self, db: Session):
        self.db = db

    def create_log(self, log_data: dict) -> PredictionLog:
        log = PredictionLog(**log_data)
        self.db.add(log)
        self.db.commit()
        self.db.refresh(log)
        return log

    def get_log_by_id(self, log_id):
        return self.db.query(PredictionLog).filter(PredictionLog.id == log_id).first()
