import datetime

def utcnow():
    return datetime.datetime.utcnow()

def seconds_between(a, b) -> int:
    return int((b - a).total_seconds())
