
from openai import OpenAI
from dotenv import load_dotenv
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

client = OpenAI()

try:
    response = client.responses.create(
        model="gpt-4.1-mini",
        input="Reply with: HealthAI API connection successful!"
    )

    print(response.output_text)

except Exception as error:
    print("API test failed.")
    print(type(error).__name__, str(error))
