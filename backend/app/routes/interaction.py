"""
routes/interaction.py — Interaction log API routes

GET    /interaction          - List all interactions
GET    /interaction/{id}     - Get one interaction
POST   /interaction          - Create new interaction
PUT    /interaction/{id}     - Update interaction
DELETE /interaction/{id}     - Delete interaction
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app import crud, schemas

router = APIRouter(prefix="/interaction", tags=["Interaction"])


@router.get("", response_model=List[schemas.InteractionResponse])
def list_interactions(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Return all interactions, newest first"""
    return crud.get_all_interactions(db, skip=skip, limit=limit)


@router.get("/{interaction_id}", response_model=schemas.InteractionResponse)
def get_interaction(interaction_id: int, db: Session = Depends(get_db)):
    """Return one interaction by ID"""
    interaction = crud.get_interaction_by_id(db, interaction_id)
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return interaction


@router.post("", response_model=schemas.InteractionResponse, status_code=201)
def create_interaction(interaction: schemas.InteractionCreate, db: Session = Depends(get_db)):
    """
    Create a new interaction record.
    Called both from the form submit and the AI chat.
    """
    return crud.create_interaction(db, interaction)


@router.put("/{interaction_id}", response_model=schemas.InteractionResponse)
def update_interaction(
    interaction_id: int,
    updates: schemas.InteractionUpdate,
    db: Session = Depends(get_db)
):
    """Update an existing interaction — only provided fields are changed"""
    interaction = crud.update_interaction(db, interaction_id, updates)
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return interaction


@router.delete("/{interaction_id}")
def delete_interaction(interaction_id: int, db: Session = Depends(get_db)):
    """Delete an interaction by ID"""
    success = crud.delete_interaction(db, interaction_id)
    if not success:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return {"message": "Interaction deleted successfully"}
