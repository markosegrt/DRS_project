# quiz-service/services/db_service.py
# In-memory DB (Mongo-like) za Python 3.9

from copy import deepcopy
from typing import Optional, List, Dict, Any, Iterator

_db_singleton = None


class InsertOneResult:
    def __init__(self, inserted_id):
        self.inserted_id = inserted_id


class UpdateResult:
    def __init__(self, matched_count: int):
        self.matched_count = matched_count


def _match(doc: Dict[str, Any], flt: Dict[str, Any]) -> bool:
    if not flt:
        return True
    for k, v in flt.items():
        if doc.get(k) != v:
            return False
    return True


def _apply_projection(doc: Dict[str, Any], projection: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    if not projection:
        return deepcopy(doc)

    out = deepcopy(doc)

    # podržavamo samo exclude projekciju {"field": 0}
    for k, v in projection.items():
        if v == 0 and k in out:
            del out[k]
    return out


class InMemoryCursor:
    def __init__(self, docs: List[Dict[str, Any]]):
        self._docs = docs

    def sort(self, key: str, direction: int = 1):
        reverse = direction == -1
        self._docs.sort(key=lambda d: d.get(key), reverse=reverse)
        return self

    def limit(self, n: int):
        self._docs = self._docs[:n]
        return self

    def __iter__(self) -> Iterator[Dict[str, Any]]:
        return iter(self._docs)

    def to_list(self) -> List[Dict[str, Any]]:
        return list(self._docs)


class InMemoryCollection:
    def __init__(self):
        self._docs: List[Dict[str, Any]] = []

    def insert_one(self, doc: Dict[str, Any]) -> InsertOneResult:
        self._docs.append(deepcopy(doc))
        return InsertOneResult(doc.get("_id"))

    def find_one(self, flt: Dict[str, Any], projection: Optional[Dict[str, Any]] = None) -> Optional[Dict[str, Any]]:
        for d in self._docs:
            if _match(d, flt):
                return _apply_projection(d, projection)
        return None

    # VAŽNO: vraća cursor (da podrži .sort() i .limit())
    def find(self, flt: Dict[str, Any], projection: Optional[Dict[str, Any]] = None) -> InMemoryCursor:
        docs = [_apply_projection(d, projection) for d in self._docs if _match(d, flt)]
        return InMemoryCursor(docs)

    def update_one(self, flt: Dict[str, Any], update: Dict[str, Any]) -> UpdateResult:
        for i, d in enumerate(self._docs):
            if _match(d, flt):
                if "$set" in update and isinstance(update["$set"], dict):
                    new_doc = deepcopy(d)
                    new_doc.update(update["$set"])
                    self._docs[i] = new_doc
                return UpdateResult(matched_count=1)
        return UpdateResult(matched_count=0)


class InMemoryDB:
    def __init__(self):
        self.quizzes = InMemoryCollection()
        self.attempts = InMemoryCollection()

    # da radi i db["quizzes"] stil
    def __getitem__(self, name: str):
        if name == "quizzes":
            return self.quizzes
        if name == "attempts":
            return self.attempts
        raise KeyError(name)


def get_db():
    global _db_singleton
    if _db_singleton is None:
        _db_singleton = InMemoryDB()
    return _db_singleton
