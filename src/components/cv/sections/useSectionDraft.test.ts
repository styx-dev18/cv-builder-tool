import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useCVStore } from '@/store/cvStore'
import { createEmptyCV, createSection } from '@/utils/cvFactory'
import type { SectionItemMap } from '@/types/cv'
import { useSectionDraft } from './useSectionDraft'

type SkillsItem = SectionItemMap['skills']

function loadSkillsSection(items: SkillsItem[]) {
  const section = { ...createSection('skills'), items } as ReturnType<typeof createSection>
  useCVStore.getState().loadCV({ ...createEmptyCV(), sections: [section] })
  return section.id
}

function storedItems(sectionId: string) {
  return useCVStore.getState().cv.sections.find((s) => s.id === sectionId)!.items as SkillsItem[]
}

function renderDraft(sectionId: string) {
  return renderHook(() =>
    useSectionDraft(sectionId, 'skills', storedItems(sectionId), true, () => {}),
  )
}

describe('useSectionDraft', () => {
  const first: SkillsItem = { id: 'item-1', category: 'Frontend', skills: 'React' }

  beforeEach(() => {
    useCVStore.setState(useCVStore.getInitialState(), true)
  })

  it('saves an item added with "Add more", not only the existing ones', () => {
    const sectionId = loadSkillsSection([first])
    const { result } = renderDraft(sectionId)

    act(() => result.current.addDraftItem())
    const newId = result.current.draftItems[1].id
    act(() => result.current.patchDraft(newId, { category: 'Backend', skills: 'Rails' }))
    act(() => result.current.handleSave())

    expect(storedItems(sectionId)).toEqual([
      first,
      { id: newId, category: 'Backend', skills: 'Rails' },
    ])
  })

  it('saves edits and removals together', () => {
    const second: SkillsItem = { id: 'item-2', category: 'Backend', skills: 'Rails' }
    const sectionId = loadSkillsSection([first, second])
    const { result } = renderDraft(sectionId)

    act(() => result.current.patchDraft('item-2', { skills: 'Rails, Node' }))
    act(() => result.current.removeDraftItem('item-1'))
    act(() => result.current.handleSave())

    expect(storedItems(sectionId)).toEqual([{ ...second, skills: 'Rails, Node' }])
  })
})
