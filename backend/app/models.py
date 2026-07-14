"""
models.py — SQLAlchemy database models (tables)

Each class here maps to one table in the PostgreSQL database.
Relationships are kept simple — interactions link to HCPs.
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float
from sqlalchemy.orm import relationship
from app.database import Base


class HCP(Base):
    """
    Healthcare Professional (HCP) — a doctor, nurse, or specialist.
    This is the main entity that sales reps interact with.
    """
    __tablename__ = "hcps"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, index=True)
    specialty = Column(String(100))           # e.g., "Cardiology"
    hospital = Column(String(200))            # Hospital or clinic name
    city = Column(String(100))
    email = Column(String(200), unique=True)
    phone = Column(String(20))
    created_at = Column(DateTime, default=datetime.utcnow)

    # One HCP can have many interactions
    interactions = relationship("Interaction", back_populates="hcp")


class Interaction(Base):
    """
    An interaction log — records one meeting/visit with an HCP.
    This is the core record in the CRM.
    """
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    hcp_id = Column(Integer, ForeignKey("hcps.id"), nullable=True)  # nullable so we can create HCP on the fly
    hcp_name = Column(String(200), nullable=False)   # Store name directly for quick access

    # Interaction details
    interaction_type = Column(String(50))   # e.g., "In-Person", "Phone Call", "Email"
    date = Column(String(20))               # Store as string "YYYY-MM-DD" for simplicity
    time = Column(String(10))               # Store as string "HH:MM"
    attendees = Column(Text)                # Comma-separated list of attendees
    topics_discussed = Column(Text)
    materials_shared = Column(Text)
    samples_distributed = Column(Text)
    sentiment = Column(String(20))          # "Positive", "Neutral", "Negative"
    outcomes = Column(Text)
    follow_up_actions = Column(Text)

    # AI-generated fields
    meeting_summary = Column(Text)          # AI-generated summary of the meeting
    ai_suggestions = Column(Text)           # AI follow-up suggestions

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationship back to HCP
    hcp = relationship("HCP", back_populates="interactions")


class Material(Base):
    """
    Marketing materials that can be shared with HCPs.
    e.g., brochures, clinical trial data, product sheets.
    """
    __tablename__ = "materials"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    category = Column(String(100))          # e.g., "Brochure", "Study", "Video"
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


class Sample(Base):
    """
    Product samples that can be distributed to HCPs.
    """
    __tablename__ = "samples"

    id = Column(Integer, primary_key=True, index=True)
    product_name = Column(String(200), nullable=False)
    batch_number = Column(String(100))
    quantity = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
