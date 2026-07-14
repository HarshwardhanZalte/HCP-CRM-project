"""
routes/hcp.py — HCP (Healthcare Professional) API routes

GET  /hcp          - List all HCPs
GET  /hcp/{id}     - Get one HCP
GET  /hcp/search   - Search HCPs by name
POST /hcp          - Create new HCP
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app import crud, schemas

# Create a router — this gets registered in main.py
router = APIRouter(prefix="/hcp", tags=["HCP"])


@router.get("", response_model=List[schemas.HCPResponse])
def list_hcps(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Return a list of all HCPs"""
    return crud.get_all_hcps(db, skip=skip, limit=limit)


@router.get("/search", response_model=List[schemas.HCPResponse])
def search_hcps(name: str, db: Session = Depends(get_db)):
    """Search HCPs by name (partial match)"""
    return crud.search_hcps_by_name(db, name=name)


@router.get("/{hcp_id}", response_model=schemas.HCPResponse)
def get_hcp(hcp_id: int, db: Session = Depends(get_db)):
    """Return one HCP by ID"""
    hcp = crud.get_hcp_by_id(db, hcp_id)
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    return hcp


@router.post("", response_model=schemas.HCPResponse, status_code=201)
def create_hcp(hcp: schemas.HCPCreate, db: Session = Depends(get_db)):
    """Create a new HCP record"""
    return crud.create_hcp(db, hcp)
