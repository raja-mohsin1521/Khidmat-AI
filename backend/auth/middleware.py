from fastapi import Header, HTTPException, Depends
from firebase_admin import auth
from backend.config.firebase_config import firestore_db

async def verify_firebase_token(authorization: str = Header(...)):
    try:
        token = authorization.replace('Bearer ', '')
        decoded = auth.verify_id_token(token)
        return decoded
    except Exception:
        raise HTTPException(401, detail={
            'error': True,
            'error_code': 'INVALID_TOKEN',
            'message': 'Login karein pehle. Please login first.',
        })

async def require_customer(token=Depends(verify_firebase_token)):
    doc = firestore_db.collection('users').document(token['uid']).get()
    if not doc.exists:
        raise HTTPException(403, detail='Customer profile not found')
    return doc.to_dict()

async def require_worker(token=Depends(verify_firebase_token)):
    doc = firestore_db.collection('workers').document(token['uid']).get()
    if not doc.exists:
        raise HTTPException(403, detail='Worker profile not found')
    
    worker_data = doc.to_dict()
    if not worker_data.get('is_verified'):
        raise HTTPException(403, detail={
            'error': True,
            'error_code': 'WORKER_NOT_VERIFIED',
            'message': 'Aapka account abhi approve nahi hua. Please wait for admin verification.'
        })
    return worker_data
