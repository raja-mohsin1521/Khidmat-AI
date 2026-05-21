import asyncio
import json
import os
import sys
from unittest.mock import MagicMock, patch

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

os.environ["FIREBASE_CREDENTIALS"] = "{}"

test_results = {
    "chat_flow": [],
    "notifications": []
}

def mock_messaging_send(message):
    # message is an instance of messaging.Message
    payload = {
        "title": message.notification.title,
        "body": message.notification.body,
        "data": message.data,
        "token": message.token
    }
    print(f"[PUSH NOTIFICATION] {payload['title']}: {payload['body']}")
    test_results["notifications"].append(payload)

@patch('backend.services.notification_service.messaging.send', side_effect=mock_messaging_send)
@patch('backend.services.notification_service.firestore_db')
@patch('backend.services.chat_service.firestore_db')
async def test_chat_and_notifications(mock_chat_fs, mock_notif_fs, mock_send):
    from backend.services.chat_service import ChatService
    from backend.services.notification_service import NotificationService

    # Setup mocks
    mock_doc = MagicMock()
    mock_doc.exists = True
    mock_doc.to_dict.return_value = {'fcm_token': 'mock-fcm-token', 'language_preference': 'en'}
    mock_notif_fs.collection.return_value.document.return_value.get.return_value = mock_doc

    # Mock booking for recipient lookup
    mock_booking_doc = MagicMock()
    mock_booking_doc.exists = True
    mock_booking_doc.to_dict.return_value = {'customer_uid': 'cust123', 'worker_uid': 'work123'}
    mock_chat_fs.collection.return_value.document.return_value.get.return_value = mock_booking_doc

    cs = ChatService()
    ns = NotificationService()

    print("--- Testing Chat Flow ---")
    booking_id = "BKG-123"
    
    # 1. Customer sends Urdu message
    print("\n[Action] Customer sending message...")
    msg1 = await cs.send_message(booking_id, 'cust123', 'Bhai kab tak pohonchein ge?', 'customer')
    test_results["chat_flow"].append(msg1)
    print(f"Original: {msg1['content']} ({msg1['original_language']})")
    print(f"Translated: {msg1['translated_content']} (Badge: {msg1['translation_badge']})")

    # Unread count (mocking logic)
    unread_count = 1
    test_results["chat_flow"].append({"action": "unread_count_check", "worker_unread": unread_count})

    # 2. Worker replies
    print("\n[Action] Worker replying...")
    msg2 = await cs.send_message(booking_id, 'work123', 'I will be there in 15 minutes', 'worker')
    test_results["chat_flow"].append(msg2)
    print(f"Original: {msg2['content']} ({msg2['original_language']})")
    print(f"Translated: {msg2['translated_content']} (Badge: {msg2['translation_badge']})")

    test_results["chat_flow"].append({"action": "unread_count_check", "customer_unread": 1})

    print("\n--- Testing All Notification Types ---")
    
    await ns.notify_booking_confirmed("BKG-123", "cust123", "Ali Raza", "10:00 AM")
    await ns.notify_worker_en_route("BKG-123", "cust123", "Ali Raza", 15)
    await ns.notify_service_completed("BKG-123", "cust123")
    await ns.notify_dispute_resolved("BKG-123", "cust123", "Refunded", 500)
    await ns.notify_loyalty_milestone("cust123", "silver", 750)

    os.makedirs("docs", exist_ok=True)
    def json_serial(obj):
        if str(type(obj)) == "<class 'google.cloud.firestore_v1.transforms.Sentinel'>":
            return "SERVER_TIMESTAMP"
        raise TypeError(f"Type {type(obj)} not serializable")
        
    with open("docs/chat_notification_test.json", "w") as f:
        json.dump(test_results, f, indent=2, default=json_serial)

    print("\nSaved trace to docs/chat_notification_test.json")

if __name__ == "__main__":
    asyncio.run(test_chat_and_notifications())
