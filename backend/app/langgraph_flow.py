"""
langgraph_flow.py — Simple 4-node LangGraph agent

Flow:
  START
    ↓
  understand_input   (classify what the user wants)
    ↓
  select_and_run_tool (pick and run the right tool)
    ↓
  format_response    (format the final response)
    ↓
  END

This is kept intentionally simple — no loops, no complex branching.
"""

import json
from typing import TypedDict, Optional, List
from langgraph.graph import StateGraph, END
from langchain_core.messages import HumanMessage, SystemMessage


# ─────────────────────────────────────────────
# State — the data that flows through the graph
# ─────────────────────────────────────────────

class AgentState(TypedDict):
    """
    This is the shared state passed between all nodes in the graph.
    Each node can read and write to this state.
    """
    user_message: str                    # The original user message
    intent: str                          # What the user wants: "log", "edit", "lookup", "followup", "sentiment"
    extracted_data: Optional[dict]       # Data extracted from the message
    tool_result: Optional[str]           # Raw result from the tool
    final_response: str                  # The polished response to show the user
    follow_up_suggestions: Optional[str] # Follow-up action suggestions
    interaction_id: Optional[int]        # ID of interaction if one was created/updated
    conversation_history: List[dict]     # Previous messages in the conversation


# ─────────────────────────────────────────────
# Node 1: Understand User Input
# ─────────────────────────────────────────────

def understand_input(state: AgentState, llm) -> AgentState:
    """
    Node 1: Figure out what the user wants to do.
    
    This node classifies the user's intent into one of five categories:
    - log: User wants to log a new interaction
    - edit: User wants to update an existing interaction  
    - lookup: User wants to find info about an HCP
    - followup: User wants follow-up suggestions
    - sentiment: User wants sentiment analysis only
    """
    
    classify_prompt = """You are an AI assistant for a Healthcare CRM.

Classify the user's message into one of these intents:
- "log": User is describing a new doctor meeting/interaction to record
- "edit": User wants to update/change an existing interaction record
- "lookup": User wants to find information about a specific doctor/HCP
- "followup": User is asking what to do next / wants follow-up suggestions
- "sentiment": User only wants to analyze the sentiment of a meeting

Reply with ONLY one word (the intent). Nothing else.

User message: {message}""".format(message=state["user_message"])
    
    response = llm.invoke(classify_prompt)
    intent = response.content.strip().lower()
    
    # Validate intent — default to "log" if unknown
    valid_intents = ["log", "edit", "lookup", "followup", "sentiment"]
    if intent not in valid_intents:
        intent = "log"
    
    return {**state, "intent": intent}


# ─────────────────────────────────────────────
# Node 2: Select and Run the Right Tool
# ─────────────────────────────────────────────

def select_and_run_tool(state: AgentState, llm, tools_list) -> AgentState:
    """
    Node 2: Based on the intent, run the appropriate tool.
    
    Each intent maps to one tool:
    - log → log_interaction_tool (extract data + save)
    - edit → edit_interaction_tool
    - lookup → hcp_lookup_tool
    - followup → followup_suggestion_tool
    - sentiment → sentiment_analysis_tool
    """
    from app.ai import extract_interaction_data
    
    intent = state["intent"]
    user_message = state["user_message"]
    tool_result = None
    extracted_data = None
    
    # Create a dict for quick tool lookup by name
    tools_by_name = {t.name: t for t in tools_list}
    
    if intent == "log":
        # Step 1: Extract structured data from the message
        extracted_data = extract_interaction_data(user_message, llm)
        
        # Step 2: Run the log tool with the extracted data
        tool = tools_by_name.get("log_interaction_tool")
        if tool:
            tool_result = tool.invoke(json.dumps(extracted_data))
    
    elif intent == "edit":
        # Try to extract an interaction ID and changes from the message
        extract_prompt = f"""Extract the interaction ID and fields to update from this message.
Reply with ONLY a JSON object with 'interaction_id' and the fields to change.
Message: {user_message}"""
        response = llm.invoke(extract_prompt)
        try:
            update_data = json.loads(response.content.strip())
        except:
            update_data = {"error": "Could not extract update data"}
        
        tool = tools_by_name.get("edit_interaction_tool")
        if tool and "interaction_id" in update_data:
            tool_result = tool.invoke(json.dumps(update_data))
        else:
            tool_result = json.dumps({"error": "Please specify which interaction to edit and what to change."})
    
    elif intent == "lookup":
        # Extract doctor name from message
        extract_prompt = f"""Extract the doctor/HCP name from this message.
Reply with ONLY the name, nothing else.
Message: {user_message}"""
        response = llm.invoke(extract_prompt)
        hcp_name = response.content.strip()
        
        tool = tools_by_name.get("hcp_lookup_tool")
        if tool:
            tool_result = tool.invoke(hcp_name)
    
    elif intent == "followup":
        # Extract context for follow-up
        extracted_data = extract_interaction_data(user_message, llm) if not extracted_data else extracted_data
        
        tool = tools_by_name.get("followup_suggestion_tool")
        if tool:
            tool_result = tool.invoke(json.dumps(extracted_data))
    
    elif intent == "sentiment":
        tool = tools_by_name.get("sentiment_analysis_tool")
        if tool:
            tool_result = tool.invoke(user_message)
    
    return {**state, "tool_result": tool_result, "extracted_data": extracted_data}


# ─────────────────────────────────────────────
# Node 3: Format the Final Response
# ─────────────────────────────────────────────

def format_response(state: AgentState, llm) -> AgentState:
    """
    Node 3: Take the tool result and format it into a friendly response.
    Also extract follow-up suggestions if this was a "log" intent.
    """
    tool_result = state.get("tool_result", "{}")
    intent = state["intent"]
    interaction_id = None
    follow_up_suggestions = None
    
    # Parse the tool result
    try:
        result_data = json.loads(tool_result) if tool_result else {}
    except:
        result_data = {}
    
    # Get interaction ID if a new one was created
    if "interaction_id" in result_data:
        interaction_id = result_data["interaction_id"]
    
    # Build a human-friendly response using the LLM
    format_prompt = f"""You are a helpful CRM assistant. 

Based on this tool result, write a friendly, concise response to the user (2-3 sentences max).
Be specific about what was done. If an interaction was saved, mention the doctor's name.

Intent: {intent}
Tool Result: {json.dumps(result_data, indent=2)[:500]}

Write only the response text, no JSON."""
    
    response = llm.invoke(format_prompt)
    final_message = response.content.strip()
    
    # If it was a log action, also generate follow-up suggestions
    if intent == "log" and state.get("extracted_data"):
        extracted = state["extracted_data"]
        
        followup_prompt = f"""For this HCP interaction, suggest 3 specific follow-up actions:

Doctor: {extracted.get('hcp_name', 'Unknown')}
Topics: {extracted.get('topics_discussed', 'N/A')}
Sentiment: {extracted.get('sentiment', 'Neutral')}
Follow-up noted: {extracted.get('follow_up_actions', 'None')}

List 3 numbered follow-up actions. Be specific and actionable."""
        
        followup_response = llm.invoke(followup_prompt)
        follow_up_suggestions = followup_response.content.strip()
    
    elif intent == "followup" and "suggestions" in result_data:
        follow_up_suggestions = result_data["suggestions"]
    
    return {
        **state,
        "final_response": final_message,
        "follow_up_suggestions": follow_up_suggestions,
        "interaction_id": interaction_id,
    }


# ─────────────────────────────────────────────
# Build the LangGraph
# ─────────────────────────────────────────────

def build_graph(llm, tools_list):
    """
    Assemble the four nodes into a LangGraph StateGraph.
    Returns a compiled graph ready to invoke.
    """
    
    # Wrap node functions with the dependencies they need
    def node_understand(state):
        return understand_input(state, llm)
    
    def node_run_tool(state):
        return select_and_run_tool(state, llm, tools_list)
    
    def node_format(state):
        return format_response(state, llm)
    
    # Create the graph
    graph = StateGraph(AgentState)
    
    # Add nodes
    graph.add_node("understand_input", node_understand)
    graph.add_node("select_and_run_tool", node_run_tool)
    graph.add_node("format_response", node_format)
    
    # Connect nodes: START → understand → run_tool → format → END
    graph.set_entry_point("understand_input")
    graph.add_edge("understand_input", "select_and_run_tool")
    graph.add_edge("select_and_run_tool", "format_response")
    graph.add_edge("format_response", END)
    
    # Compile the graph (this validates the structure)
    return graph.compile()


def run_agent(user_message: str, conversation_history: list, db, llm, tools_list) -> dict:
    """
    Main entry point to run the AI agent.
    
    Args:
        user_message: The user's typed message
        conversation_history: Previous messages for context
        db: Database session
        llm: The Groq LLM instance
        tools_list: List of tool functions
    
    Returns:
        Dict with message, extracted_data, meeting_summary, follow_up_suggestions, etc.
    """
    # Build the graph
    graph = build_graph(llm, tools_list)
    
    # Set the initial state
    initial_state = {
        "user_message": user_message,
        "intent": "",
        "extracted_data": None,
        "tool_result": None,
        "final_response": "",
        "follow_up_suggestions": None,
        "interaction_id": None,
        "conversation_history": conversation_history,
    }
    
    # Run the graph (synchronous invocation)
    final_state = graph.invoke(initial_state)
    
    # Return what the chat endpoint needs
    return {
        "message": final_state["final_response"],
        "extracted_data": final_state.get("extracted_data"),
        "meeting_summary": final_state.get("extracted_data", {}).get("meeting_summary") if final_state.get("extracted_data") else None,
        "follow_up_suggestions": final_state.get("follow_up_suggestions"),
        "action_taken": final_state.get("intent"),
        "interaction_id": final_state.get("interaction_id"),
    }
