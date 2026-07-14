"""
main.py — FastAPI application entry point

This file:
1. Creates the FastAPI app
2. Configures CORS (so React frontend can talk to it)
3. Creates database tables on startup
4. Registers all route modules
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base
from app.routes import hcp, interaction, chat

# Create the FastAPI app instance
app = FastAPI(
    title="HCP CRM API",
    description="AI-First CRM for Healthcare Professional Interaction Logging",
    version="1.0.0",
)

# ─────────────────────────────────────────────
# CORS Configuration
# ─────────────────────────────────────────────
# This allows the React frontend (running on port 5173) to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite dev server
        "http://localhost:3000",  # In case React runs on 3000
    ],
    allow_credentials=True,
    allow_methods=["*"],    # Allow GET, POST, PUT, DELETE, etc.
    allow_headers=["*"],    # Allow all headers
)


# ─────────────────────────────────────────────
# Create Database Tables on Startup
# ─────────────────────────────────────────────
# This automatically creates tables if they don't exist.
# In production, you'd use Alembic migrations instead.
Base.metadata.create_all(bind=engine)


# ─────────────────────────────────────────────
# Register Routes
# ─────────────────────────────────────────────
app.include_router(hcp.router)
app.include_router(interaction.router)
app.include_router(chat.router)


# ─────────────────────────────────────────────
# Health Check
# ─────────────────────────────────────────────
@app.get("/")
def root():
    """Simple health check endpoint"""
    return {"status": "ok", "message": "HCP CRM API is running"}


@app.get("/health")
def health():
    """Health check with version info"""
    return {"status": "healthy", "version": "1.0.0"}
