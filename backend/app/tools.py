"""
tools.py — Five LangChain tools for the AI agent

Each tool is a function decorated with @tool.
The LangGraph agent picks which tool to call based on the user's message.

Tools:
1. log_interaction_tool       - Extract + save a new interaction
2. edit_interaction_tool      - Update an existing interaction
3. hcp_lookup_tool            - Search an HCP's history
4. followup_suggestion_tool   - Suggest next steps
5. sentiment_analysis_tool    - Detect meeting sentiment
"""

import json
from langchain_core.tools import tool
from sqlalchemy.orm import Session

# We pass db as a parameter since tools need database access
# The agent runner in langgraph_flow.py passes the db session through


def make_tools(db: Session, llm):
    """
    Create all tools with a database session injected.
    We use a factory function so each request gets its own DB session.
    """

    @tool
    def log_interaction_tool(extracted_json: str) -> str:
        """
        Save a new doctor interaction to the database.
        
        Input: A JSON string with interaction fields extracted from user message.
        Fields: hcp_name, interaction_type, date, time, attendees,
                topics_discussed, materials_shared, samples_distributed,
                sentiment, outcomes, follow_up_actions, meeting_summary
        
        Returns: Confirmation with the saved interaction ID.
        """
        try:
            data = json.loads(extracted_json)
        except json.JSONDecodeError:
            return "Error: Could not parse the extracted data as JSON."

        from app import models
        
        # Create the interaction record
        interaction = models.Interaction(
            hcp_name=data.get("hcp_name", "Unknown"),
            interaction_type=data.get("interaction_type", "In-Person"),
            date=data.get("date", ""),
            time=data.get("time", ""),
            attendees=data.get("attendees", ""),
            topics_discussed=data.get("topics_discussed", ""),
            materials_shared=data.get("materials_shared", ""),
            samples_distributed=data.get("samples_distributed", ""),
            sentiment=data.get("sentiment", "Neutral"),
            outcomes=data.get("outcomes", ""),
            follow_up_actions=data.get("follow_up_actions", ""),
            meeting_summary=data.get("meeting_summary", ""),
            ai_suggestions=data.get("ai_suggestions", ""),
        )
        
        db.add(interaction)
        db.commit()
        db.refresh(interaction)
        
        return json.dumps({
            "success": True,
            "message": f"Interaction logged successfully for {interaction.hcp_name}.",
            "interaction_id": interaction.id,
            "extracted_data": data
        })

    @tool
    def edit_interaction_tool(update_json: str) -> str:
        """
        Update an existing interaction in the database.
        
        Input: A JSON string with 'interaction_id' and the fields to update.
        Example: {"interaction_id": 5, "follow_up_actions": "Call next Monday"}
        
        Returns: Confirmation of what was updated.
        """
        try:
            data = json.loads(update_json)
        except json.JSONDecodeError:
            return "Error: Could not parse update data as JSON."
        
        interaction_id = data.pop("interaction_id", None)
        if not interaction_id:
            return "Error: interaction_id is required to edit an interaction."
        
        from app import models
        
        interaction = db.query(models.Interaction).filter(
            models.Interaction.id == interaction_id
        ).first()
        
        if not interaction:
            return f"Error: No interaction found with ID {interaction_id}."
        
        # Update only provided fields
        for field, value in data.items():
            if hasattr(interaction, field):
                setattr(interaction, field, value)
        
        db.commit()
        db.refresh(interaction)
        
        return json.dumps({
            "success": True,
            "message": f"Interaction {interaction_id} updated successfully.",
            "updated_fields": list(data.keys())
        })

    @tool
    def hcp_lookup_tool(hcp_name: str) -> str:
        """
        Look up a Healthcare Professional and return their interaction history.
        
        Input: The name of the HCP (doctor/specialist) to search for.
        Returns: Their profile and list of past interactions.
        """
        from app import models
        
        # Search for the HCP
        hcps = db.query(models.HCP).filter(
            models.HCP.name.ilike(f"%{hcp_name}%")
        ).all()
        
        # Also search by name in interactions
        interactions = db.query(models.Interaction).filter(
            models.Interaction.hcp_name.ilike(f"%{hcp_name}%")
        ).order_by(models.Interaction.created_at.desc()).limit(5).all()
        
        result = {
            "hcp_found": len(hcps) > 0,
            "hcps": [{"id": h.id, "name": h.name, "specialty": h.specialty, "hospital": h.hospital} for h in hcps],
            "recent_interactions": [
                {
                    "id": i.id,
                    "date": i.date,
                    "type": i.interaction_type,
                    "topics": i.topics_discussed,
                    "sentiment": i.sentiment,
                    "follow_up": i.follow_up_actions
                }
                for i in interactions
            ],
            "total_interactions": len(interactions)
        }
        
        return json.dumps(result)

    @tool
    def followup_suggestion_tool(context_json: str) -> str:
        """
        Generate intelligent follow-up suggestions based on the meeting context.
        
        Input: JSON string with fields like topics_discussed, sentiment, outcomes, hcp_name.
        Returns: Suggested next meeting date, brochures to share, and reminders.
        """
        try:
            context = json.loads(context_json)
        except json.JSONDecodeError:
            context = {"raw": context_json}
        
        # Build a prompt for the LLM to generate suggestions
        prompt = f"""Based on this HCP interaction, suggest specific follow-up actions:

HCP Name: {context.get('hcp_name', 'Unknown')}
Topics Discussed: {context.get('topics_discussed', 'N/A')}
Sentiment: {context.get('sentiment', 'Neutral')}
Outcomes: {context.get('outcomes', 'N/A')}

Please provide:
1. Recommended next meeting timeframe
2. Materials or brochures to bring
3. Key talking points for next visit
4. Any urgent reminders

Keep suggestions brief and actionable."""
        
        response = llm.invoke(prompt)
        
        return json.dumps({
            "success": True,
            "suggestions": response.content,
            "context_used": context
        })

    @tool
    def sentiment_analysis_tool(text: str) -> str:
        """
        Analyze the sentiment of a meeting description or conversation.
        
        Input: Text describing the meeting or doctor's response.
        Returns: Sentiment (Positive/Neutral/Negative) with a brief explanation.
        """
        prompt = f"""Analyze the sentiment of this HCP interaction description:

"{text}"

Reply in this exact format:
SENTIMENT: [Positive/Neutral/Negative]
CONFIDENCE: [High/Medium/Low]
REASON: [One sentence explaining why]"""
        
        response = llm.invoke(prompt)
        response_text = response.content.strip()
        
        # Extract sentiment from response
        sentiment = "Neutral"  # default
        if "SENTIMENT: Positive" in response_text:
            sentiment = "Positive"
        elif "SENTIMENT: Negative" in response_text:
            sentiment = "Negative"
        
        return json.dumps({
            "sentiment": sentiment,
            "full_analysis": response_text,
            "input_text": text[:100] + "..." if len(text) > 100 else text
        })

    # Return all five tools as a list
    return [
        log_interaction_tool,
        edit_interaction_tool,
        hcp_lookup_tool,
        followup_suggestion_tool,
        sentiment_analysis_tool,
    ]
