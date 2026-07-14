"""
crud.py — Database helper functions (Create, Read, Update, Delete)

These functions talk directly to the database.
Routes call these functions instead of writing SQL/SQLAlchemy in the route files.
This keeps routes clean and this file focused on data operations.
"""

from sqlalchemy.orm import Session
from app import models, schemas


# ─────────────────────────────────────────────
# HCP CRUD
# ─────────────────────────────────────────────

def get_all_hcps(db: Session, skip: int = 0, limit: int = 100):
    """Return a list of all HCPs, newest first"""
    return db.query(models.HCP).order_by(models.HCP.created_at.desc()).offset(skip).limit(limit).all()


def get_hcp_by_id(db: Session, hcp_id: int):
    """Return one HCP by their ID"""
    return db.query(models.HCP).filter(models.HCP.id == hcp_id).first()


def search_hcps_by_name(db: Session, name: str):
    """Search HCPs by partial name match (case-insensitive)"""
    return db.query(models.HCP).filter(
        models.HCP.name.ilike(f"%{name}%")  # ilike = case-insensitive LIKE
    ).all()


def create_hcp(db: Session, hcp: schemas.HCPCreate):
    """Create a new HCP record in the database"""
    # Convert Pydantic schema to SQLAlchemy model
    new_hcp = models.HCP(**hcp.model_dump())
    db.add(new_hcp)
    db.commit()
    db.refresh(new_hcp)  # Reload from DB to get generated ID and timestamps
    return new_hcp


def get_or_create_hcp_by_name(db: Session, name: str):
    """
    Find an HCP by name, or create a new one if not found.
    Used by the AI chat to handle unknown doctors.
    """
    # Try to find existing HCP
    hcp = db.query(models.HCP).filter(
        models.HCP.name.ilike(f"%{name}%")
    ).first()

    if not hcp:
        # Create a minimal HCP record with just the name
        hcp = models.HCP(name=name)
        db.add(hcp)
        db.commit()
        db.refresh(hcp)

    return hcp


# ─────────────────────────────────────────────
# Interaction CRUD
# ─────────────────────────────────────────────

def get_all_interactions(db: Session, skip: int = 0, limit: int = 100):
    """Return all interactions, newest first"""
    return db.query(models.Interaction).order_by(
        models.Interaction.created_at.desc()
    ).offset(skip).limit(limit).all()


def get_interaction_by_id(db: Session, interaction_id: int):
    """Return one interaction by its ID"""
    return db.query(models.Interaction).filter(
        models.Interaction.id == interaction_id
    ).first()


def get_interactions_for_hcp(db: Session, hcp_id: int):
    """Return all interactions for a specific HCP"""
    return db.query(models.Interaction).filter(
        models.Interaction.hcp_id == hcp_id
    ).order_by(models.Interaction.created_at.desc()).all()


def create_interaction(db: Session, interaction: schemas.InteractionCreate):
    """Create a new interaction record"""
    new_interaction = models.Interaction(**interaction.model_dump())
    db.add(new_interaction)
    db.commit()
    db.refresh(new_interaction)
    return new_interaction


def update_interaction(db: Session, interaction_id: int, updates: schemas.InteractionUpdate):
    """
    Update an existing interaction.
    Only updates fields that are provided (not None).
    """
    interaction = get_interaction_by_id(db, interaction_id)

    if not interaction:
        return None

    # Get only the fields that were actually provided (exclude None values)
    update_data = updates.model_dump(exclude_unset=True)

    # Apply each update to the model
    for field, value in update_data.items():
        setattr(interaction, field, value)

    db.commit()
    db.refresh(interaction)
    return interaction


def delete_interaction(db: Session, interaction_id: int):
    """Delete an interaction by ID. Returns True if deleted, False if not found."""
    interaction = get_interaction_by_id(db, interaction_id)

    if not interaction:
        return False

    db.delete(interaction)
    db.commit()
    return True


def search_interactions_by_hcp_name(db: Session, hcp_name: str):
    """Search interactions by HCP name — used by the HCPLookupTool"""
    return db.query(models.Interaction).filter(
        models.Interaction.hcp_name.ilike(f"%{hcp_name}%")
    ).order_by(models.Interaction.created_at.desc()).all()
