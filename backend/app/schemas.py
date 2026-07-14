"""
schemas.py — Pydantic request/response schemas

These classes define what data looks like when:
- Coming IN from the client (request body)
- Going OUT to the client (response body)

They also handle validation automatically.
"""

from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel


# ─────────────────────────────────────────────
# HCP Schemas
# ─────────────────────────────────────────────

class HCPCreate(BaseModel):
    """Schema for creating a new HCP (request body)"""
    name: str
    specialty: Optional[str] = None
    hospital: Optional[str] = None
    city: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None


class HCPResponse(BaseModel):
    """Schema for returning HCP data (response body)"""
    id: int
    name: str
    specialty: Optional[str] = None
    hospital: Optional[str] = None
    city: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True  # Allows reading from SQLAlchemy model objects


# ─────────────────────────────────────────────
# Interaction Schemas
# ─────────────────────────────────────────────

class InteractionCreate(BaseModel):
    """Schema for creating a new interaction (request body)"""
    hcp_id: Optional[int] = None
    hcp_name: str
    interaction_type: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    attendees: Optional[str] = None
    topics_discussed: Optional[str] = None
    materials_shared: Optional[str] = None
    samples_distributed: Optional[str] = None
    sentiment: Optional[str] = None
    outcomes: Optional[str] = None
    follow_up_actions: Optional[str] = None
    meeting_summary: Optional[str] = None
    ai_suggestions: Optional[str] = None


class InteractionUpdate(BaseModel):
    """Schema for updating an existing interaction (all fields optional)"""
    hcp_name: Optional[str] = None
    interaction_type: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    attendees: Optional[str] = None
    topics_discussed: Optional[str] = None
    materials_shared: Optional[str] = None
    samples_distributed: Optional[str] = None
    sentiment: Optional[str] = None
    outcomes: Optional[str] = None
    follow_up_actions: Optional[str] = None
    meeting_summary: Optional[str] = None
    ai_suggestions: Optional[str] = None


class InteractionResponse(BaseModel):
    """Schema for returning interaction data (response body)"""
    id: int
    hcp_id: Optional[int] = None
    hcp_name: str
    interaction_type: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    attendees: Optional[str] = None
    topics_discussed: Optional[str] = None
    materials_shared: Optional[str] = None
    samples_distributed: Optional[str] = None
    sentiment: Optional[str] = None
    outcomes: Optional[str] = None
    follow_up_actions: Optional[str] = None
    meeting_summary: Optional[str] = None
    ai_suggestions: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
# Material Schemas
# ─────────────────────────────────────────────

class MaterialCreate(BaseModel):
    name: str
    category: Optional[str] = None
    description: Optional[str] = None


class MaterialResponse(BaseModel):
    id: int
    name: str
    category: Optional[str] = None
    description: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
# Sample Schemas
# ─────────────────────────────────────────────

class SampleCreate(BaseModel):
    product_name: str
    batch_number: Optional[str] = None
    quantity: Optional[int] = 0


class SampleResponse(BaseModel):
    id: int
    product_name: str
    batch_number: Optional[str] = None
    quantity: int
    created_at: datetime

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
# Chat Schemas
# ─────────────────────────────────────────────

class ChatRequest(BaseModel):
    """What the user sends when they type in the AI chat"""
    message: str
    conversation_history: Optional[List[dict]] = []  # Previous messages for context


class ChatResponse(BaseModel):
    """What the AI sends back after processing the message"""
    message: str                          # AI's reply text to show in chat
    extracted_data: Optional[dict] = None  # Structured data to auto-fill the form
    meeting_summary: Optional[str] = None  # AI-generated summary
    follow_up_suggestions: Optional[str] = None  # AI follow-up recommendations
    action_taken: Optional[str] = None    # Which tool was used: "log", "edit", "lookup", etc.
    interaction_id: Optional[int] = None  # ID of saved interaction (if created)
