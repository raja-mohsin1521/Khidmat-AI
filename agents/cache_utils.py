import time

class SharedGeminiCache:
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(SharedGeminiCache, cls).__new__(cls)
            cls._instance.cache = {}
            cls._instance.ttl = 300 # 5 minutes
        return cls._instance
    
    def get(self, key):
        if key in self.cache:
            data, timestamp = self.cache[key]
            if time.time() - timestamp < self.ttl:
                return data
        return None
    
    def set(self, key, data):
        self.cache[key] = (data, time.time())

gemini_cache = SharedGeminiCache()
