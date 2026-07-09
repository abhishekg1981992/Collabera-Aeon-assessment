import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type Brand = 'BB' | 'PB'

const STORAGE_KEY = 'dummybank.brand'

function loadInitialBrand(): Brand {
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored === 'PB' ? 'PB' : 'BB'
}

interface ThemeState {
  brand: Brand
}

const initialState: ThemeState = {
  brand: loadInitialBrand(),
}

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setBrand(state, action: PayloadAction<Brand>) {
      state.brand = action.payload
      localStorage.setItem(STORAGE_KEY, action.payload)
    },
  },
})

export const { setBrand } = themeSlice.actions
export default themeSlice.reducer
