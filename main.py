from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from dotenv import load_dotenv
import google.generativeai as genai
import os

# Load .env for API key
load_dotenv()
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

app = FastAPI(title="Generative AI Chatbot with Memory")

# Initialize Gemini model
model = genai.GenerativeModel("gemini-2.0-flash")

# Store chat history (temporary in memory)
chat_history = []

# Define request schema
class ChatRequest(BaseModel):
    message: str

@app.post("/chat")
def chat(req: ChatRequest):
    """
    Generate a chatbot response with memory.
    """
    global chat_history

    # Add user's message to history
    chat_history.append({"role": "user", "content": req.message})

    # Build the prompt with history
    conversation = ""
    for turn in chat_history:
        role = turn["role"]
        content = turn["content"]
        conversation += f"{role.upper()}: {content}\n"

    # Send to Gemini
    try:
        response = model.generate_content(conversation)
        reply = response.text

        # Add model's reply to history
        chat_history.append({"role": "model", "content": reply})

        return {
            "bot_reply": reply,
            "history": chat_history
        }

    except Exception as e:
        return {"error": str(e)}

@app.post("/clear")
def clear_chat():
    """Clear chat history."""
    global chat_history
    chat_history = []
    return {"message": "Chat history cleared."}

# ✅ ADD THESE BELOW THIS LINE 👇

# Mount the static frontend folder
app.mount("/static", StaticFiles(directory="static"), name="static")

# Serve index.html when user visits the root URL
@app.get("/")
def serve_home():
    return FileResponse(os.path.join("static", "index.html"))
