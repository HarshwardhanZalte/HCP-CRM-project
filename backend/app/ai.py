"""
ai.py — LLM setup and extraction prompt

This file sets up the Groq LLM client.
It also has a helper function to extract structured data from user messages.
"""

import os
import json
from dotenv import load_dotenv
from langchain_groq import ChatGroq

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
MODEL_NAME = "llama-3.3-70b-versatile"


def get_llm():
    """
    Create and return the Groq LLM instance.
    Using llama-3.3-70b-versatile for fast, accurate responses.
    """
    if not GROQ_API_KEY:
        raise ValueError("GROQ_API_KEY not found in .env file")
    
    return ChatGroq(
        api_key=GROQ_API_KEY,
        model=MODEL_NAME,
        temperature=0.1,    # Low temperature = more deterministic/consistent responses
        max_tokens=2048,
        stop_sequences=[],
    )


# Extraction prompt that tells the AI how to extract form fields
EXTRACTION_PROMPT = """You are an AI assistant for a Healthcare CRM system.

Your job is to extract structured information from a sales rep's message about their meeting with a doctor.

Extract the following fields from the message:
- hcp_name: Doctor/HCP's full name (e.g., "Dr. Sharma", "Dr. Priya Mehta")
- interaction_type: Type of meeting - one of: "In-Person", "Phone Call", "Email", "Video Call", "Conference"
- date: Date in YYYY-MM-DD format (use today's date if not specified)
- time: Time in HH:MM format (use empty string if not mentioned)
- attendees: Who was present besides the doctor (comma-separated)
- topics_discussed: What was discussed (products, studies, etc.)
- materials_shared: Brochures, studies, or documents shared
- samples_distributed: Product samples given
- sentiment: Doctor's attitude - one of: "Positive", "Neutral", "Negative"
- outcomes: What was agreed upon or what happened
- follow_up_actions: What needs to happen next
- meeting_summary: A 2-3 sentence professional summary of the meeting

Today's date: {today_date}

User message:
{user_message}

Respond with ONLY a valid JSON object. No explanation, no markdown, just JSON.
Example:
{{
  "hcp_name": "Dr. Sharma",
  "interaction_type": "In-Person",
  "date": "2024-01-15",
  "time": "",
  "attendees": "",
  "topics_discussed": "Product X efficacy, Phase III trial data",
  "materials_shared": "Product X brochure",
  "samples_distributed": "",
  "sentiment": "Positive",
  "outcomes": "Doctor requested Phase III study",
  "follow_up_actions": "Follow up after two weeks with Phase III data",
  "meeting_summary": "Met with Dr. Sharma to discuss Product X. Shared brochure. Doctor showed interest and requested Phase III study data."
}}"""


def extract_interaction_data(user_message: str, llm) -> dict:
    """
    Use the LLM to extract structured interaction data from a natural language message.
    Returns a dictionary with all interaction fields.
    """
    from datetime import date
    
    today = date.today().strftime("%Y-%m-%d")
    
    # Format the prompt with today's date and user message
    prompt = EXTRACTION_PROMPT.format(
        today_date=today,
        user_message=user_message
    )
    
    response = llm.invoke(prompt)
    response_text = response.content.strip()
    
    # Try to parse the JSON response
    try:
        # Sometimes the LLM adds markdown code blocks — strip them
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0].strip()
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0].strip()
        
        extracted = json.loads(response_text)
        return extracted
    except json.JSONDecodeError:
        # If parsing fails, return minimal data with what we have
        return {
            "hcp_name": "Unknown",
            "interaction_type": "In-Person",
            "date": today,
            "topics_discussed": user_message[:200],
            "sentiment": "Neutral",
            "meeting_summary": user_message[:300]
        }
