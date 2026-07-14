// redux/store.js — Redux store configuration
//
// Combines all slices into one store.
// Wrap your app with <Provider store={store}> in main.jsx

import { configureStore } from '@reduxjs/toolkit'
import interactionReducer from './interactionSlice'
import hcpReducer from './hcpSlice'
import chatReducer from './chatSlice'

const store = configureStore({
  reducer: {
    interactions: interactionReducer,
    hcps: hcpReducer,
    chat: chatReducer,
  },
})

export default store
