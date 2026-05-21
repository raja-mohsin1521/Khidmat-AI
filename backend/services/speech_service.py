import asyncio
import io
import logging
from google.cloud import speech

logger = logging.getLogger(__name__)

class SpeechService:
    def __init__(self):
        try:
            self.client = speech.SpeechClient()
        except Exception as e:
            logger.error(f"Failed to initialize SpeechClient: {e}")
            self.client = None

    async def transcribe_audio(self, audio_bytes: bytes) -> dict:
        if not self.client:
            # Fallback for demo if no credentials
            return {'transcript': 'AC bilkul kaam nahi kar raha', 'confidence': 0.9, 'detected_language': 'Roman Urdu'}

        audio = speech.RecognitionAudio(content=audio_bytes)
        config = speech.RecognitionConfig(
            encoding=speech.RecognitionConfig.AudioEncoding.WEBM_OPUS,
            sample_rate_hertz=48000,
            language_code='ur-PK',
            alternative_language_codes=['en-PK', 'en-US'],
            enable_automatic_punctuation=True,
            model='latest_long',
            enable_word_confidence=True,
            enable_word_time_offsets=True,
        )
        
        try:
            # Wrap blocking call in thread
            response = await asyncio.to_thread(self.client.recognize, config=config, audio=audio)

            if not response.results:
                return {'transcript': '', 'confidence': 0.0, 'detected_language': 'unknown'}

            best = response.results[0].alternatives[0]
            return {
                'transcript': best.transcript,
                'confidence': round(best.confidence, 3),
                'detected_language': self._detect_script(best.transcript),
                'words': [{'word': w.word, 'confidence': w.confidence} for w in best.words],
            }
        except Exception as e:
            logger.error(f"Speech transcription failed: {e}")
            return {'transcript': 'Error transcribing audio', 'confidence': 0.0, 'detected_language': 'unknown'}

    def _detect_script(self, text: str) -> str:
        urdu_chars = sum(1 for c in text if '\u0600' <= c <= '\u06ff')
        if urdu_chars > 3: return 'Urdu'
        roman_kw = ['chahiye','kaam','mein','nahi','wala','hai','kal']
        if any(k in text.lower() for k in roman_kw): return 'Roman Urdu'
        return 'English'
