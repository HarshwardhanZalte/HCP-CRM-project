"""
database.py — PostgreSQL connection setup using SQLAlchemy

This creates a database engine and a session factory.
Every API endpoint will use get_db() to get a database session.
"""

import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Get the database URL from .env
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL not found in .env file")

# Create the SQLAlchemy engine
# connect_args is needed for some PostgreSQL setups
engine = create_engine(DATABASE_URL)

# SessionLocal is a factory for creating database sessions
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for all SQLAlchemy models
Base = declarative_base()


def get_db():
    """
    Dependency function for FastAPI endpoints.
    Creates a new DB session for each request, then closes it when done.
    
    Usage in routes:
        def my_route(db: Session = Depends(get_db)):
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
