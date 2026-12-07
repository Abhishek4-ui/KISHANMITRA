"""
Database connection management for KishanMitra.
Provides Motor-compatible async connection to MongoDB Atlas with an in-memory fallback store
for zero-credential local development and automated testing.
"""

import asyncio
import logging
from typing import Dict, Any, List, Optional
import uuid
import datetime

from backend.app.config.settings import settings

logger = logging.getLogger("kishanmitra.database")

class InMemoryAsyncCollection:
    """An async in-memory collection that mirrors Motor's API for zero-credential operation."""
    def __init__(self, name: str):
        self.name = name
        self.documents: Dict[str, Dict[str, Any]] = {}

    async def insert_one(self, document: Dict[str, Any]):
        doc = dict(document)
        if "_id" not in doc:
            doc["_id"] = str(uuid.uuid4())
        doc_id = str(doc["_id"])
        if "created_at" not in doc:
            doc["created_at"] = datetime.datetime.now(datetime.timezone.utc).isoformat()
        if "updated_at" not in doc:
            doc["updated_at"] = datetime.datetime.now(datetime.timezone.utc).isoformat()
        self.documents[doc_id] = doc
        
        class Result:
            inserted_id = doc_id
        return Result()

    async def find_one(self, query: Dict[str, Any], projection: Optional[Dict[str, int]] = None) -> Optional[Dict[str, Any]]:
        for doc in self.documents.values():
            if self._matches(doc, query):
                return self._project(dict(doc), projection)
        return None

    def find(self, query: Optional[Dict[str, Any]] = None, projection: Optional[Dict[str, int]] = None):
        return InMemoryAsyncCursor(self, query or {}, projection)

    async def update_one(self, query: Dict[str, Any], update: Dict[str, Any], upsert: bool = False):
        target = await self.find_one(query)
        if target:
            doc_id = str(target["_id"])
            if "$set" in update:
                self.documents[doc_id].update(update["$set"])
                self.documents[doc_id]["updated_at"] = datetime.datetime.now(datetime.timezone.utc).isoformat()
            if "$push" in update:
                for k, v in update["$push"].items():
                    if k not in self.documents[doc_id] or not isinstance(self.documents[doc_id][k], list):
                        self.documents[doc_id][k] = []
                    self.documents[doc_id][k].append(v)
            class Result:
                matched_count = 1
                modified_count = 1
                upserted_id = None
            return Result()
        elif upsert:
            new_doc = dict(query)
            if "$set" in update:
                new_doc.update(update["$set"])
            res = await self.insert_one(new_doc)
            class Result:
                matched_count = 0
                modified_count = 0
                upserted_id = res.inserted_id
            return Result()
        class Result:
            matched_count = 0
            modified_count = 0
            upserted_id = None
        return Result()

    async def update_many(self, query: Dict[str, Any], update: Dict[str, Any]):
        matched = 0
        modified = 0
        for doc in list(self.documents.values()):
            if self._matches(doc, query):
                doc_id = str(doc["_id"])
                matched += 1
                if "$set" in update:
                    self.documents[doc_id].update(update["$set"])
                    self.documents[doc_id]["updated_at"] = datetime.datetime.now(datetime.timezone.utc).isoformat()
                    modified += 1
                if "$push" in update:
                    for k, v in update["$push"].items():
                        if k not in self.documents[doc_id] or not isinstance(self.documents[doc_id][k], list):
                            self.documents[doc_id][k] = []
                        self.documents[doc_id][k].append(v)
                    modified += 1
        class Result:
            matched_count = matched
            modified_count = modified
        return Result()

    async def delete_one(self, query: Dict[str, Any]):
        target = await self.find_one(query)
        if target:
            del self.documents[str(target["_id"])]
            class Result:
                deleted_count = 1
            return Result()
        class Result:
            deleted_count = 0
        return Result()

    async def delete_many(self, query: Dict[str, Any]):
        keys_to_delete = [doc_id for doc_id, doc in list(self.documents.items()) if self._matches(doc, query)]
        for doc_id in keys_to_delete:
            del self.documents[doc_id]
        class Result:
            deleted_count = len(keys_to_delete)
        return Result()

    async def count_documents(self, query: Optional[Dict[str, Any]] = None) -> int:
        if not query:
            return len(self.documents)
        count = 0
        for doc in self.documents.values():
            if self._matches(doc, query):
                count += 1
        return count

    async def create_index(self, keys, **kwargs):
        return "index_created"

    def _matches(self, doc: Dict[str, Any], query: Dict[str, Any]) -> bool:
        for key, val in query.items():
            if key == "$or" and isinstance(val, list):
                if not any(self._matches(doc, q) for q in val):
                    return False
                continue
            if key not in doc:
                return False
            if isinstance(val, dict):
                # Simple handling for operators like $in, $ne
                if "$in" in val and doc[key] not in val["$in"]:
                    return False
                if "$ne" in val and doc[key] == val["$ne"]:
                    return False
            elif doc[key] != val:
                return False
        return True

    def _project(self, doc: Dict[str, Any], projection: Optional[Dict[str, int]]) -> Dict[str, Any]:
        if not projection:
            return doc
        result = {}
        for k, v in projection.items():
            if v and k in doc:
                result[k] = doc[k]
        return result

class InMemoryAsyncCursor:
    def __init__(self, collection: InMemoryAsyncCollection, query: Dict[str, Any], projection: Optional[Dict[str, int]] = None):
        self.collection = collection
        self.query = query
        self.projection = projection
        self._sort_key = None
        self._sort_dir = 1
        self._skip = 0
        self._limit = 0

    def sort(self, key_or_list, direction=1):
        if isinstance(key_or_list, list):
            self._sort_key, self._sort_dir = key_or_list[0]
        else:
            self._sort_key = key_or_list
            self._sort_dir = direction
        return self

    def skip(self, n: int):
        self._skip = n
        return self

    def limit(self, n: int):
        self._limit = n
        return self

    async def to_list(self, length: Optional[int] = None) -> List[Dict[str, Any]]:
        matches = [
            self.collection._project(dict(doc), self.projection)
            for doc in self.collection.documents.values()
            if self.collection._matches(doc, self.query)
        ]
        if self._sort_key:
            matches.sort(
                key=lambda x: x.get(self._sort_key, ""),
                reverse=(self._sort_dir == -1)
            )
        if self._skip:
            matches = matches[self._skip:]
        if self._limit and self._limit > 0:
            matches = matches[:self._limit]
        if length is not None:
            matches = matches[:length]
        return matches

    def __aiter__(self):
        async def generator():
            items = await self.to_list()
            for item in items:
                yield item
        return generator()

class InMemoryDatabase:
    """In-memory database proxy providing collections."""
    def __init__(self, name: str):
        self.name = name
        self.collections: Dict[str, InMemoryAsyncCollection] = {}

    def __getitem__(self, item: str) -> InMemoryAsyncCollection:
        if item not in self.collections:
            self.collections[item] = InMemoryAsyncCollection(item)
        return self.collections[item]

class DatabaseManager:
    """Manages active connection to MongoDB Atlas or the in-memory fallback."""
    def __init__(self):
        self.client = None
        self.is_connected_to_real_mongo: bool = False
        self.in_memory_db = InMemoryDatabase(settings.DATABASE_NAME)
        self.db = self.in_memory_db

    async def connect(self):
        # Attempt connection to MongoDB if configured
        if settings.MONGODB_URI and not settings.MONGODB_URI.startswith("mock"):
            try:
                import certifi
                from motor.motor_asyncio import AsyncIOMotorClient
                client_kwargs = {
                    "serverSelectionTimeoutMS": 10000,
                    "connectTimeoutMS": 10000,
                }
                if "mongodb+srv://" in settings.MONGODB_URI or "ssl=true" in settings.MONGODB_URI:
                    client_kwargs["tlsCAFile"] = certifi.where()

                client = AsyncIOMotorClient(
                    settings.MONGODB_URI,
                    **client_kwargs
                )
                # Verify ping
                await asyncio.wait_for(client.admin.command('ping'), timeout=10.0)
                self.client = client
                self.db = self.client[settings.DATABASE_NAME]
                self.is_connected_to_real_mongo = True
                logger.info(f"Connected to MongoDB Atlas: {settings.DATABASE_NAME}")
                return
            except Exception as e:
                if not settings.DATABASE_MOCK_FALLBACK:
                    logger.error(f"MongoDB Atlas connection failed with DATABASE_MOCK_FALLBACK=false: {e}")
                    raise RuntimeError(f"Fatal: MongoDB Atlas connection required in production: {e}") from e
                logger.warning(f"MongoDB Atlas connect exception ({e}). Engaging resilient in-memory fallback.")
        elif not settings.DATABASE_MOCK_FALLBACK:
            raise RuntimeError("Fatal: MONGODB_URI is not configured and DATABASE_MOCK_FALLBACK is false.")

        # In-memory fallback (local dev / automated tests only)
        self.is_connected_to_real_mongo = False
        self.db = self.in_memory_db
        logger.info(f"Initialized KishanMitra in-memory store for: {settings.DATABASE_NAME}")

    async def ensure_indexes(self):
        """Creates safe, idempotent performance & uniqueness indexes without altering existing data."""
        if not self.is_connected_to_real_mongo:
            return
        try:
            await self.db["users"].create_index("email", unique=True, background=True)
            await self.db["farms"].create_index("farmer_id", background=True)
            await self.db["disease_analyses"].create_index([("user_id", 1), ("timestamp", -1)], background=True)
            await self.db["research_datasets"].create_index("farmer_id", background=True)
            await self.db["research_experiments"].create_index("farmer_id", background=True)
            await self.db["ocr_documents"].create_index("farmer_id", background=True)
            await self.db["farm_transactions"].create_index("farmer_id", background=True)
            await self.db["inventory_items"].create_index("farmer_id", background=True)
            logger.info("Verified idempotent MongoDB production indexes.")
        except Exception as e:
            logger.warning(f"Non-fatal MongoDB index verification warning: {e}")

    def get_collection(self, collection_name: str):
        return self.db[collection_name]

    async def close(self):
        if self.client and self.is_connected_to_real_mongo:
            self.client.close()

db_manager = DatabaseManager()

def get_database():
    return db_manager.db

def get_collection(name: str):
    return db_manager.get_collection(name)
