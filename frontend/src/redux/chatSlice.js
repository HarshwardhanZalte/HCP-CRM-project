// redux/chatSlice.js — Redux state for the AI chat panel

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { chatApi } from '../services/api'

// Send a message to the AI and get a response
export const sendChatMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ message, history }, { rejectWithValue }) => {
    try {
      const res = await chatApi.sendMessage(message, history)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'AI is unavailable. Please try again.')
    }
  }
)

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    // List of chat messages: { role: "user"|"assistant", content: "..." }
    messages: [
      {
        role: 'assistant',
        content: "Hi! I'm your AI assistant. Tell me about your doctor visit and I'll log it for you. For example: \"I met Dr. Sharma today, discussed Product X, shared brochure, doctor is very interested.\""
      }
    ],
    loading: false,
    error: null,
    lastExtractedData: null,       // Last AI-extracted form data
    lastFollowUpSuggestions: null, // Last AI follow-up suggestions
    lastMeetingSummary: null,      // Last AI meeting summary
  },
  reducers: {
    // Add a user message immediately (before AI responds)
    addUserMessage: (state, action) => {
      state.messages.push({ role: 'user', content: action.payload })
    },
    
    // Clear the chat history
    clearChat: (state) => {
      state.messages = [state.messages[0]]  // Keep the welcome message
      state.lastExtractedData = null
      state.lastFollowUpSuggestions = null
      state.lastMeetingSummary = null
      state.error = null
    },
    
    // Clear error
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendChatMessage.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.loading = false
        const response = action.payload
        
        // Add AI response to chat messages
        state.messages.push({
          role: 'assistant',
          content: response.message,
          meeting_summary: response.meeting_summary,
          follow_up_suggestions: response.follow_up_suggestions,
          action_taken: response.action_taken,
          interaction_id: response.interaction_id,
        })
        
        // Store extracted data (for form auto-fill)
        if (response.extracted_data) {
          state.lastExtractedData = response.extracted_data
        }
        if (response.follow_up_suggestions) {
          state.lastFollowUpSuggestions = response.follow_up_suggestions
        }
        if (response.meeting_summary) {
          state.lastMeetingSummary = response.meeting_summary
        }
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
        state.messages.push({
          role: 'assistant',
          content: '⚠️ Sorry, I encountered an error. Please try again.',
          isError: true,
        })
      })
  },
})

export const { addUserMessage, clearChat, clearError } = chatSlice.actions
export default chatSlice.reducer
