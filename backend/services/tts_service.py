from google.cloud import texttospeech
import uuid, os
import logging

logger = logging.getLogger(__name__)

class TTSService:
    def __init__(self):
        try:
            self.client = texttospeech.TextToSpeechClient()
        except Exception as e:
            logger.error(f"Failed to initialize TTS Client: {e}")
            self.client = None
            
        self.voices = {
            'ur': texttospeech.VoiceSelectionParams(
                language_code='ur-PK',
                name='ur-PK-Standard-A',
                ssml_gender=texttospeech.SsmlVoiceGender.FEMALE
            ),
            'en': texttospeech.VoiceSelectionParams(
                language_code='en-IN',
                name='en-IN-Standard-A',
                ssml_gender=texttospeech.SsmlVoiceGender.FEMALE
            )
        }

    async def synthesize(self, text: str, language: str = 'ur') -> dict:
        if not self.client:
            # Fallback for demo
            return {
                'audio_url': '/static/tts/mock-audio.mp3',
                'text_spoken': text,
                'language': language,
                'file_size_bytes': 0
            }

        synthesis_input = texttospeech.SynthesisInput(text=text)
        audio_config = texttospeech.AudioConfig(
            audio_encoding=texttospeech.AudioEncoding.MP3,
            speaking_rate=0.90,   # slightly slower for clarity
            pitch=0.0
        )
        
        try:
            response = self.client.synthesize_speech(
                input=synthesis_input,
                voice=self.voices.get(language, self.voices['ur']),
                audio_config=audio_config
            )
            filename = f'{uuid.uuid4()}.mp3'
            # Using relative path for writing, but static serving will handle it
            filepath = os.path.join('backend', 'static', 'tts', filename)
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            
            with open(filepath, 'wb') as f:
                f.write(response.audio_content)
                
            return {
                'audio_url': f'/static/tts/{filename}',
                'text_spoken': text,
                'language': language,
                'file_size_bytes': len(response.audio_content)
            }
        except Exception as e:
            logger.error(f"TTS Synthesis failed: {e}")
            return {'error': str(e), 'text_spoken': text}
