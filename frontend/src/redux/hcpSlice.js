// redux/hcpSlice.js — Redux state for HCPs

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { hcpApi } from '../services/api'

// Fetch all HCPs
export const fetchHCPs = createAsyncThunk(
  'hcps/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await hcpApi.getAll()
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to load HCPs')
    }
  }
)

// Create a new HCP
export const createHCP = createAsyncThunk(
  'hcps/create',
  async (data, { rejectWithValue }) => {
    try {
      const res = await hcpApi.create(data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to create HCP')
    }
  }
)

// Search HCPs by name
export const searchHCPs = createAsyncThunk(
  'hcps/search',
  async (name, { rejectWithValue }) => {
    try {
      const res = await hcpApi.search(name)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Search failed')
    }
  }
)

const hcpSlice = createSlice({
  name: 'hcps',
  initialState: {
    list: [],
    searchResults: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearSearch: (state) => {
      state.searchResults = []
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHCPs.pending, (state) => { state.loading = true })
      .addCase(fetchHCPs.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      })
      .addCase(fetchHCPs.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(createHCP.fulfilled, (state, action) => {
        state.list.unshift(action.payload)
      })
      .addCase(searchHCPs.fulfilled, (state, action) => {
        state.searchResults = action.payload
      })
  },
})

export const { clearSearch } = hcpSlice.actions
export default hcpSlice.reducer
