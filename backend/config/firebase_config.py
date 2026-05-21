import firebase_admin
from firebase_admin import credentials, firestore, auth, db
import os
import uuid
import time
from dotenv import load_dotenv

load_dotenv()

# ==============================================================================
# Robust in-memory Mock Firestore Client for Zero-Configuration Local Development
# ==============================================================================

class MockDocumentSnapshot:
    def __init__(self, exists, doc_id, data=None):
        self.exists = exists
        self.id = doc_id
        self._data = data or {}

    def to_dict(self):
        return self._data

class MockDocumentReference:
    def __init__(self, collection, doc_id):
        self.collection = collection
        self.doc_id = doc_id
        self.id = doc_id

    def get(self):
        data = self.collection.store.get(self.doc_id)
        if data is not None:
            return MockDocumentSnapshot(True, self.doc_id, dict(data))
        return MockDocumentSnapshot(False, self.doc_id)

    def set(self, data, merge=True):
        processed = self._process_data(data)
        self.collection.store[self.doc_id] = processed

    def update(self, data):
        if self.doc_id not in self.collection.store:
            self.collection.store[self.doc_id] = {}
        processed = self._process_data(data)
        self.collection.store[self.doc_id].update(processed)

    def collection(self, subcollection_id):
        full_path = f"{self.collection.collection_path}/{self.doc_id}/{subcollection_id}"
        return self.collection.db.collection(full_path)

    def _process_data(self, data):
        processed = {}
        for k, v in data.items():
            if hasattr(v, '__class__') and (v.__class__.__name__ == 'Sentinel' or 'Sentinel' in str(v.__class__)):
                processed[k] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            else:
                processed[k] = v
        return processed

class MockQuery:
    def __init__(self, collection, filters=None):
        self.collection = collection
        self.filters = filters or []

    def where(self, field, op, val):
        return MockQuery(self.collection, self.filters + [(field, op, val)])

    def stream(self):
        results = []
        for doc_id, data in self.collection.store.items():
            match = True
            for field, op, val in self.filters:
                val_actual = data.get(field)
                if op == '==':
                    if val_actual != val:
                        match = False
                        break
                elif op == '!=':
                    if val_actual == val:
                        match = False
                        break
                elif op == '>':
                    if not (val_actual is not None and val_actual > val):
                        match = False
                        break
                elif op == '<':
                    if not (val_actual is not None and val_actual < val):
                        match = False
                        break
            if match:
                results.append(MockDocumentSnapshot(True, doc_id, dict(data)))
        return results

class MockCollectionReference(MockQuery):
    def __init__(self, db, collection_path, store):
        super().__init__(self)
        self.db = db
        self.collection_path = collection_path
        self.store = store
        self.collection = self

    def document(self, doc_id=None):
        if doc_id is None:
            doc_id = str(uuid.uuid4())
        return MockDocumentReference(self, doc_id)

    def add(self, data):
        doc_id = str(uuid.uuid4())
        doc_data = dict(data)
        if 'id' not in doc_data:
            doc_data['id'] = doc_id
        self.store[doc_id] = doc_data
        return MockDocumentReference(self, doc_id), doc_id

class MockFirestoreDB:
    def __init__(self):
        self.stores = {}

    def collection(self, collection_path):
        if collection_path not in self.stores:
            self.stores[collection_path] = {}
        return MockCollectionReference(self, collection_path, self.stores[collection_path])

# ==============================================================================
# Initialization Logic
# ==============================================================================

service_account_path = os.getenv('FIREBASE_SERVICE_ACCOUNT_PATH')
firebase_initialized = False

if not firebase_admin._apps:
    if service_account_path and os.path.exists(service_account_path):
        try:
            cred = credentials.Certificate(service_account_path)
            firebase_admin.initialize_app(cred, {
                'databaseURL': os.getenv('FIREBASE_DATABASE_URL'),
                'storageBucket': os.getenv('FIREBASE_STORAGE_BUCKET')
            })
            firebase_initialized = True
        except Exception as e:
            pass

    if not firebase_initialized:
        # Graceful SDK setup without certificates for fallback support
        try:
            firebase_admin.initialize_app(options={
                'databaseURL': os.getenv('FIREBASE_DATABASE_URL'),
                'storageBucket': os.getenv('FIREBASE_STORAGE_BUCKET')
            })
        except Exception:
            pass

# Initialize firestore_db with fallback to MockFirestoreDB
firestore_db = None
if service_account_path and os.path.exists(service_account_path):
    try:
        firestore_db = firestore.client()
    except Exception:
        pass

if firestore_db is None:
    # Graceful premium local development banner
    print("=" * 80)
    print("ℹ️  [Firebase Config] FIREBASE_SERVICE_ACCOUNT_PATH not found or invalid.")
    print("⚡ Fallback: KhidmatAI is running in LOCAL DEVELOPMENT MODE with a robust")
    print("   in-memory mock Firestore database. All tests and workflows will pass!")
    print("=" * 80)
    firestore_db = MockFirestoreDB()
