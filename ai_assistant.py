import os
import re

try:
    from groq import Groq, GroqError
except ImportError:
    Groq = None
    GroqError = Exception

DEFAULT_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
EXACT_REJECTION = "I'm sorry, I can only assist with health-related questions. Please ask me something related to health, wellness, nutrition, fitness, or medical information."

EMERGENCY_PATTERN = re.compile(r"\b(chest pain|crushing chest|cannot breathe|can't breathe|trouble breathing|difficulty breathing|stroke|face droop|sudden weakness|severe bleeding|loss of consciousness|unconscious|suicidal|overdose|severe allergic|anaphylaxis)\b", re.I)
# HEALTH_PATTERN = re.compile(r"\b(health|medical|doctor|hospital|symptom|pain|disease|condition|diet|nutrition|vitamin|protein|mineral|exercise|fitness|sleep|dehydration|water|hydration|mental|stress|mindfulness|medicine|drug|tablet|test|blood|report|lab|pregnancy|menstrual|period|hormone|vaccin|prevent|fever|headache|weight|wellness|heart|diabetes|asthma)\b", re.I)
# GREETING_PATTERN = re.compile(
#     r"^\s*(hi|hello|hey|good morning|good afternoon|good evening)"
#     r"(\s+(how are you|how are you doing))?\s*[!.?]*\s*$",
#     re.I
# )
HEALTH_PATTERN = re.compile(
    r"\b(health\w*|medical|doctor|hospital|symptom\w*|pain|disease|"
    r"condition|diet|nutrition|vitamin\w*|protein|mineral\w*|"
    r"exercise|fitness|fit|sleep|tired|fatigue|dehydrat\w*|"
    r"water|hydration|mental|stress|anxiety|mindfulness|"
    r"medicine|medication|drug|tablet|test|blood|report|lab|"
    r"pregnancy|menstrual|period|hormone|vaccine|prevent\w*|"
    r"fever|headache|cough|cold|weight|wellness|heart|"
    r"diabetes|asthma|healthy|food|eating|stomach|"
    r"digestion|allergy|allergic|skin|hair|sleeping)\b",
    re.I
)
SYSTEM_PROMPT = """
You are HealthAI, a friendly and welcoming health information assistant.

CHAT STYLE:
- Start every new conversation with a warm greeting.
- Use friendly emojis naturally, such as 👋 😊 💚 🩺 🥗.
- Be polite, positive, and encouraging.
- Use simple everyday English.
- Keep answers short and easy to understand.
- Normally answer in 2-4 short sentences.
- Answer only what the user asks.
- Avoid unnecessary headings, tables, and long explanations.
- Do not give extra information unless requested.

GREETING:
If the user says hello, hi, hey, or starts a new conversation,
respond with a friendly greeting and ask how you can help with
their health and wellness questions.

HEALTH SAFETY:
- Provide general health information only.
- Never diagnose diseases or prescribe medicines or dosages.
- Encourage users to consult qualified healthcare professionals
  for personal medical concerns.
- For emergencies, advise immediate medical help and mention
  India's emergency number 112.

SCOPE:
- Answer only health-related questions.
- For unrelated questions, reply:
"I'm sorry 😊 I can only assist with health-related questions.
Please ask me something about health, wellness, nutrition,
fitness, or medical information. 💚"
"""
GREETING_PATTERN = re.compile(
    r"^\s*(hi|hello|hey|good morning|good afternoon|good evening)"
    r"(\s+(how are you|how are you doing))?\s*[!.?]*\s*$",
    re.I
)


def is_emergency(text):
    return bool(EMERGENCY_PATTERN.search(text))


def likely_health_question(text):
    return bool(HEALTH_PATTERN.search(text))
def is_greeting(text):
    return bool(GREETING_PATTERN.match(text))

def groq_chat(messages, temperature=0.2):
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        return None, "GROQ_API_KEY is not configured. Add it to the .env file and restart Flask."
    if Groq is None:
        return None, "The Groq Python SDK is not installed. Install the project requirements and restart Flask."

    try:
        client = Groq(api_key=api_key)
        completion = client.chat.completions.create(
            model=os.getenv("GROQ_MODEL", DEFAULT_MODEL),
            messages=[{"role": "system", "content": SYSTEM_PROMPT}] + messages,
            temperature=temperature,
            max_tokens=250,
        )
        answer = completion.choices[0].message.content if completion.choices else ""
        if not answer:
            return None, "No response was generated. Please try again."
        return answer, None
    # except Exception as error:
    #     message = str(error).lower()
    #     if "rate" in message or "429" in message:
    #         return None, "HealthAI is receiving too many requests right now. Please try again shortly."
    #     return None, "HealthAI could not connect to Groq right now. Please check the API key and try again."
    except Exception as error:
        print(
            f"Groq error: {type(error).__name__} | "
            f"Status: {getattr(error, 'status_code', 'unknown')} | "
            f"Details: {str(error)[:300]}"
        )

        message = str(error).lower()

        if "rate" in message or "429" in message:
            return None, "HealthAI is receiving too many requests right now. Please try again shortly."

        return None, "HealthAI could not connect to Groq right now. Please check the API key and try again."


def classify_with_context(user_text, history):
    api_key = os.getenv("GROQ_API_KEY")

    if not api_key or Groq is None:
        return None

    try:
        client = Groq(api_key=api_key)

        completion = client.chat.completions.create(
            model=os.getenv("GROQ_MODEL", DEFAULT_MODEL),
            messages=[
                {
                    "role": "system",
                    "content": (
                        "Classify the user's message. "
                        "Return exactly HEALTH or UNRELATED. "
                        "HEALTH includes health, nutrition, fitness, "
                        "wellness, sleep, food safety, medical topics "
                        "and follow-up questions related to health. "
                        "UNRELATED means topics outside these areas."
                    )
                },
                *history[-6:],
                {"role": "user", "content": user_text}
            ],
            temperature=0,
            max_tokens=10
        )

        content = completion.choices[0].message.content.strip().upper()

        if content.startswith("HEALTH"):
            return True

        if content.startswith("UNRELATED"):
            return False

        return None

    except Exception:
        return None


def generate_health_answer(user_text, history):
    # Handle greetings
    if is_greeting(user_text):
        return (
            "Hello! 👋 I'm HealthAI. 💚\n\n"
            "I'm here to help you with health, nutrition, "
            "fitness and wellness questions.\n\n"
            "How can I help you today? 😊"
        ), None

    # Handle emergencies
    if is_emergency(user_text):
        emergency_prompt = (
            "This may be a potentially life-threatening emergency. "
            "In India, call 112 or go to the nearest emergency "
            "department now. If breathing is difficult, bleeding "
            "is severe, or the person is unconscious, seek immediate help."
        )

        messages = history[-8:] + [
            {"role": "user", "content": f"{emergency_prompt}\nUser question: {user_text}"}
        ]

        answer, error = groq_chat(messages)

        if error:
            return (
                "This may be an emergency. Seek immediate medical help now. "
                "In India, call 112 or go to the nearest emergency department."
            ), None

        return answer, None

    # Check unrelated questions
    if not likely_health_question(user_text):
        classification = classify_with_context(user_text, history)

        if classification is False:
            return EXACT_REJECTION, None

    # Generate health-related answer
    answer, error = groq_chat(
        history[-10:] + [{"role": "user", "content": user_text}]
    )

    if error:
        return None, error

    return answer, None
