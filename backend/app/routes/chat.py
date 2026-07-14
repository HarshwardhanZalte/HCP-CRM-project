"""
routes/chat.py — AI Chat endpoint

POST /chat  - Send a message to the AI agent
POST /voice - Placeholder for voice input (treated as text)
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import ChatRequest, ChatResponse
from app.ai import get_llm
from app.tools import make_tools
from app.langgraph_flow import run_agent

router = APIRouter(tags=["AI Chat"])


@router.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest, db: Session = Depends(get_db)):
    """
    Main AI chat endpoint.
    
    The user sends a natural language message.
    The LangGraph agent processes it and returns:
    - A friendly reply message
    - Extracted form data (to auto-fill the form)
    - Meeting summary
    - Follow-up suggestions
    """
    try:
        # Initialize the LLM and tools for this request
        llm = get_llm()
        tools_list = make_tools(db, llm)
        
        # Run the LangGraph agent
        result = run_agent(
            user_message=request.message,
            conversation_history=request.conversation_history or [],
            db=db,
            llm=llm,
            tools_list=tools_list,
        )
        
        return ChatResponse(
            message=result["message"],
            extracted_data=result.get("extracted_data"),
            meeting_summary=result.get("meeting_summary"),
            follow_up_suggestions=result.get("follow_up_suggestions"),
            action_taken=result.get("action_taken"),
            interaction_id=result.get("interaction_id"),
        )
    
    except Exception as e:
        # Return a graceful error response instead of crashing
        raise HTTPException(
            status_code=500,
            detail=f"AI processing error: {str(e)}"
        )


@router.post("/voice")
def voice_input(request: ChatRequest, db: Session = Depends(get_db)):
    """
    Voice input endpoint — currently treats transcribed text same as chat.
    In a full implementation, this would accept audio and transcribe it first.
    """
    # For now, route directly to the chat handler
    return chat(request, db)
