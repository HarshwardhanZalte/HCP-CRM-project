// redux/interactionSlice.js — Redux state for interactions
//
// Manages: list of interactions, the current form data, loading/error states

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { interactionApi } from '../services/api'

// ─────────────────────────────────────────────
// Async Thunks (API calls)
// ─────────────────────────────────────────────

// Fetch all interactions from the API
export const fetchInteractions = createAsyncThunk(
  'interactions/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await interactionApi.getAll()
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to load interactions')
    }
  }
)

// Save a new interaction
export const saveInteraction = createAsyncThunk(
  'interactions/save',
  async (formData, { rejectWithValue }) => {
    try {
      const res = await interactionApi.create(formData)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to save interaction')
    }
  }
)

// Update an existing interaction
export const updateInteraction = createAsyncThunk(
  'interactions/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await interactionApi.update(id, data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to update interaction')
    }
  }
)

// Delete an interaction
export const deleteInteraction = createAsyncThunk(
  'interactions/delete',
  async (id, { rejectWithValue }) => {
    try {
      await interactionApi.delete(id)
      return id  // Return the ID so we can remove it from the list
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to delete interaction')
    }
  }
)

// ─────────────────────────────────────────────
// Empty form — default state for a new interaction
// ─────────────────────────────────────────────

const emptyForm = {
  hcp_name: '',
  interaction_type: 'In-Person',
  date: new Date().toISOString().split('T')[0],  // Today's date
  time: '',
  attendees: '',
  topics_discussed: '',
  materials_shared: '',
  samples_distributed: '',
  sentiment: 'Neutral',
  outcomes: '',
  follow_up_actions: '',
  meeting_summary: '',
  ai_suggestions: '',
}

// ─────────────────────────────────────────────
// Slice
// ─────────────────────────────────────────────

const interactionSlice = createSlice({
  name: 'interactions',
  initialState: {
    list: [],           // All interaction records
    formData: { ...emptyForm },  // Current form values
    editingId: null,    // ID of interaction being edited (null = creating new)
    loading: false,
    saving: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    // Update a single form field
    updateFormField: (state, action) => {
      const { field, value } = action.payload
      state.formData[field] = value
    },
    
    // Fill multiple form fields at once (used by AI auto-fill)
    fillFormFromAI: (state, action) => {
      const aiData = action.payload
      // Merge AI-extracted data into the form, keeping existing values if AI didn't find them
      Object.keys(aiData).forEach(key => {
        if (aiData[key] && aiData[key] !== '' && key in state.formData) {
          state.formData[key] = aiData[key]
        }
      })
    },
    
    // Reset form to empty state
    resetForm: (state) => {
      state.formData = { ...emptyForm, date: new Date().toISOString().split('T')[0] }
      state.editingId = null
      state.error = null
      state.successMessage = null
    },
    
    // Load an existing interaction into the form for editing
    loadForEdit: (state, action) => {
      state.formData = { ...emptyForm, ...action.payload }
      state.editingId = action.payload.id
    },
    
    // Clear error and success messages
    clearMessages: (state) => {
      state.error = null
      state.successMessage = null
    },
  },
  extraReducers: (builder) => {
    // Fetch all interactions
    builder
      .addCase(fetchInteractions.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      })
      .addCase(fetchInteractions.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
    
    // Save new interaction
    builder
      .addCase(saveInteraction.pending, (state) => {
        state.saving = true
        state.error = null
      })
      .addCase(saveInteraction.fulfilled, (state, action) => {
        state.saving = false
        state.list.unshift(action.payload)  // Add to front of list
        state.successMessage = `Interaction logged for ${action.payload.hcp_name}`
        state.formData = { ...emptyForm, date: new Date().toISOString().split('T')[0] }
      })
      .addCase(saveInteraction.rejected, (state, action) => {
        state.saving = false
        state.error = action.payload
      })
    
    // Update interaction
    builder
      .addCase(updateInteraction.fulfilled, (state, action) => {
        const index = state.list.findIndex(i => i.id === action.payload.id)
        if (index !== -1) {
          state.list[index] = action.payload
        }
        state.successMessage = 'Interaction updated successfully'
        state.editingId = null
      })
      .addCase(updateInteraction.rejected, (state, action) => {
        state.error = action.payload
      })
    
    // Delete interaction
    builder
      .addCase(deleteInteraction.fulfilled, (state, action) => {
        state.list = state.list.filter(i => i.id !== action.payload)
        state.successMessage = 'Interaction deleted'
      })
      .addCase(deleteInteraction.rejected, (state, action) => {
        state.error = action.payload
      })
  },
})

export const { updateFormField, fillFormFromAI, resetForm, loadForEdit, clearMessages } = interactionSlice.actions
export default interactionSlice.reducer
