import { create } from 'zustand'

export interface MissingSection {
  section: string
  fields: string[]
  reason: 'no_items' | 'incomplete_item'
}

interface PdfErrorStore {
  open: boolean
  /** Sections the CV must fill in before it can be exported (empty for generic failures). */
  missing: MissingSection[]
  /** Fallback message for a non-completeness download failure. */
  message: string | null

  showIncomplete: (missing: MissingSection[]) => void
  showFailure: (message: string) => void
  dismiss: () => void
}

export const usePdfErrorStore = create<PdfErrorStore>((set) => ({
  open: false,
  missing: [],
  message: null,

  showIncomplete: (missing) => set({ open: true, missing, message: null }),
  showFailure: (message) => set({ open: true, missing: [], message }),
  dismiss: () => set({ open: false }),
}))
