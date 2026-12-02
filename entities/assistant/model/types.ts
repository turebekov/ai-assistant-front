import type { FontSizePx } from '@/lib/font-size'

export type AssistantCheatsheet = {
  id: string
  title: string
  content: string
}

export type AssistantProfile = {
  id: string
  name: string
  interviewType?: string
  roleName?: string
  company: string
  details: string
  language: string
  translateEnabled?: boolean
  translateLanguage?: string
  resumeText?: string
  resume_text?: string
  resumeStorageKey?: string
  resumeFileName?: string
  contextText?: string
  context_text?: string
  contextStorageKey?: string
  contextFileName?: string
  cheatsheets?: AssistantCheatsheet[]
  tone: string
  promptStyle: string
  fontSize?: number
  font_size?: number
  codingAssistant: boolean
  createdAt?: string
}

export type AssistantSettingsForm = {
  interviewType: string
  roleName: string
  companyName: string
  details: string
  interviewLanguage: string
  translateEnabled: boolean
  translateLanguage: string
  profileName: string
  suggestionTone: string
  promptStyle: string
  fontSize: FontSizePx
  codingAssistant: boolean
}

/** Client-side validation for Create Assistant modal */
export type AssistantFormFieldErrorKey =
  | 'profileName'
  | 'interviewType'
  | 'roleName'
  | 'companyName'
  | 'details'

export type AssistantFormFieldErrors = Partial<Record<AssistantFormFieldErrorKey, string>>
