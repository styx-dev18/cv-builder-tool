import { useState } from 'react'
import { useCVStore } from '@/store/cvStore'
import type { SectionItemMap, SectionType } from '@/types/cv'
import { createEmptyItem } from '@/utils/cvFactory'
import { hasAnyErrors, validateItems, type FieldErrors } from '@/schemas/cvSchemas'

export function useSectionDraft<T extends SectionType>(
  sectionId: string,
  sectionType: T,
  savedItems: SectionItemMap[T][],
  isEditing: boolean,
  onStopEdit: () => void,
) {
  const setItems = useCVStore((s) => s.setItems)

  const [draftItems, setDraftItems] = useState<SectionItemMap[T][]>(savedItems)
  const [wasEditing, setWasEditing] = useState(isEditing)
  const [errors, setErrors] = useState<FieldErrors<SectionItemMap[T]>[]>([])

  if (isEditing && !wasEditing) {
    setWasEditing(true)
    setDraftItems(savedItems)
    setErrors([])
  } else if (!isEditing && wasEditing) {
    setWasEditing(false)
  }

  function patchDraft(itemId: string, patch: Partial<SectionItemMap[T]>) {
    setDraftItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
    )
    setErrors((prev) =>
      prev.length === 0
        ? prev
        : draftItems.map((item, index) =>
            item.id === itemId ? {} : (prev[index] ?? {}),
          ),
    )
  }

  function addDraftItem() {
    setDraftItems((prev) => [...prev, createEmptyItem(sectionType)])
  }

  function removeDraftItem(itemId: string) {
    setDraftItems((prev) => prev.filter((item) => item.id !== itemId))
    setErrors((prev) =>
      prev.length === 0
        ? prev
        : draftItems
            .filter((item) => item.id !== itemId)
            .map((_, index) => prev[index] ?? {}),
    )
  }

  function handleSave() {
    const nextErrors = validateItems(sectionType, draftItems)
    if (hasAnyErrors(nextErrors)) {
      setErrors(nextErrors)
      return
    }

    // Write the whole draft back, not item-by-item updates: an item added
    // with "Add more" doesn't exist in the store yet, so updating it by id
    // would silently drop it.
    setItems(sectionId, draftItems)
    setErrors([])
    onStopEdit()
  }

  function handleCancel() {
    setDraftItems(savedItems)
    setErrors([])
    onStopEdit()
  }

  return {
    draftItems,
    errors,
    patchDraft,
    addDraftItem,
    removeDraftItem,
    handleSave,
    handleCancel,
  }
}
