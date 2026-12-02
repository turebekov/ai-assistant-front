'use client'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type {
  AssistantCheatsheet,
  AssistantFormFieldErrors,
  AssistantFormFieldErrorKey,
  AssistantSettingsForm,
} from '@/entities/assistant/model/types'
import { LanguageSelect } from '@/components/language-select'
import { PROMPT_STYLES, SUGGESTION_TONES } from '@/lib/suggestion-preferences'
import { FontSizePicker } from '@/features/assistant-settings/ui/font-size-picker'
import { cn } from '@/lib/utils'

interface AssistantSettingsModalProps {
  open: boolean
  form: AssistantSettingsForm
  onChange: (next: AssistantSettingsForm) => void
  fieldErrors?: AssistantFormFieldErrors
  /** Clear server/client error for one field after user edits it */
  onClearFieldError?: (key: AssistantFormFieldErrorKey) => void
  resumeStatus: string
  resumeFileName?: string
  isSaving: boolean
  mode: 'create' | 'edit'
  assistantKind: 'interview' | 'meeting'
  onResumeFileChange: (file: File | null) => void
  onDownloadResume?: () => void
  cheatsheetOptions?: AssistantCheatsheet[]
  selectedCheatsheetIds?: string[]
  onSelectedCheatsheetIdsChange?: (ids: string[]) => void
  onClose: () => void
  onSave: () => void
}

function fieldLabel(text: string, required: boolean) {
  return (
    <label className="block text-xs font-medium text-slate-700">
      {text}
      {required ? <span className="text-red-600"> *</span> : null}
    </label>
  )
}

export function AssistantSettingsModal({
  open,
  form,
  onChange,
  fieldErrors = {},
  onClearFieldError,
  resumeStatus,
  resumeFileName = '',
  isSaving,
  mode,
  assistantKind,
  onResumeFileChange,
  onDownloadResume = () => {},
  cheatsheetOptions = [],
  selectedCheatsheetIds = [],
  onSelectedCheatsheetIdsChange = () => {},
  onClose,
  onSave,
}: AssistantSettingsModalProps) {
  if (!open) return null

  const req = mode === 'create'

  const inputCn = (key: AssistantFormFieldErrorKey) =>
    cn(
      'h-10 w-full rounded-md border px-3',
      fieldErrors[key] ? 'border-red-500 ring-1 ring-red-500/30' : 'border-slate-200',
    )

  const textareaCn = (key: AssistantFormFieldErrorKey) =>
    cn(
      'min-h-[92px] w-full rounded-md border p-3',
      fieldErrors[key] ? 'border-red-500 ring-1 ring-red-500/30' : 'border-slate-200',
    )

  const Err = ({ field }: { field: AssistantFormFieldErrorKey }) =>
    fieldErrors[field] ? <p className="text-xs font-medium text-red-600">{fieldErrors[field]}</p> : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-5xl rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-slate-900">
            {mode === 'edit' ? 'Edit Assistant' : 'Create Assistant'}
          </h2>
          <button type="button" className="text-slate-500 hover:text-slate-800" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">
              {assistantKind === 'meeting' ? 'Meeting Setup' : 'Interview'}
            </p>
            <div className="space-y-1">
              {fieldLabel(
                assistantKind === 'meeting' ? 'Meeting Type' : 'Interview Type',
                req,
              )}
              <input
                className={inputCn('interviewType')}
                placeholder={assistantKind === 'meeting' ? 'Meeting Type' : 'Interview Type'}
                value={form.interviewType}
                onChange={(e) => {
                  onClearFieldError?.('interviewType')
                  onChange({ ...form, interviewType: e.target.value })
                }}
              />
              <Err field="interviewType" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                {fieldLabel('Role Name', req)}
                <input
                  className={inputCn('roleName')}
                  placeholder="Role Name"
                  value={form.roleName}
                  onChange={(e) => {
                    onClearFieldError?.('roleName')
                    onChange({ ...form, roleName: e.target.value })
                  }}
                />
                <Err field="roleName" />
              </div>
              <div className="space-y-1">
                {fieldLabel('Company Name', false)}
                <input
                  className={inputCn('companyName')}
                  placeholder="Company Name"
                  value={form.companyName}
                  onChange={(e) => {
                    onClearFieldError?.('companyName')
                    onChange({ ...form, companyName: e.target.value })
                  }}
                />
                <Err field="companyName" />
              </div>
            </div>
            <div className="space-y-1">
              {fieldLabel(
                assistantKind === 'meeting'
                  ? 'Meeting context & goals'
                  : 'Interview background',
                false,
              )}
              <textarea
                className={textareaCn('details')}
                placeholder={
                  assistantKind === 'meeting'
                    ? 'Details about your meeting context and goals'
                    : 'Details about the background and situation of your interview'
                }
                value={form.details}
                onChange={(e) => {
                  onClearFieldError?.('details')
                  onChange({ ...form, details: e.target.value })
                }}
              />
              <Err field="details" />
            </div>
            <div className="space-y-1">
              {fieldLabel('Interview / session language', false)}
              <LanguageSelect
                variant="session"
                value={form.interviewLanguage}
                onChange={(interviewLanguage) => onChange({ ...form, interviewLanguage })}
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.translateEnabled}
                onChange={(e) => onChange({ ...form, translateEnabled: e.target.checked })}
              />
              Enable Translate
            </label>
            {form.translateEnabled ? (
              <LanguageSelect
                variant="translate"
                value={form.translateLanguage}
                onChange={(translateLanguage) => onChange({ ...form, translateLanguage })}
              />
            ) : null}
          </div>
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">
              {assistantKind === 'meeting' ? 'Meeting Context' : 'Answer Suggestions'}
            </p>
            <div className="space-y-1">
              {fieldLabel('Assistant name', req)}
              <input
                className={inputCn('profileName')}
                placeholder="My Profile / Assistant name"
                value={form.profileName}
                onChange={(e) => {
                  onClearFieldError?.('profileName')
                  onChange({ ...form, profileName: e.target.value })
                }}
              />
              <Err field="profileName" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                {fieldLabel('Suggestions Tone', false)}
                <Select
                  value={form.suggestionTone}
                  onValueChange={(suggestionTone) => onChange({ ...form, suggestionTone })}
                >
                  <SelectTrigger className="h-10 w-full">
                    <SelectValue placeholder="Suggestions Tone" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUGGESTION_TONES.map((tone) => (
                      <SelectItem key={tone} value={tone}>
                        {tone}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                {fieldLabel('Prompt Style', false)}
                <Select
                  value={form.promptStyle}
                  onValueChange={(promptStyle) => onChange({ ...form, promptStyle })}
                >
                  <SelectTrigger className="h-10 w-full">
                    <SelectValue placeholder="Prompt Style" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROMPT_STYLES.map((style) => (
                      <SelectItem key={style} value={style}>
                        {style}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.promptStyle === 'Detailed' ? (
                  <p className="text-xs text-slate-500">Generates a concise answer followed by a detailed answer using two requests.</p>
                ) : null}
              </div>
            </div>
            <FontSizePicker
              value={form.fontSize}
              onChange={(fontSize) => onChange({ ...form, fontSize })}
            />
            <div className="rounded-md border border-dashed border-slate-300 p-4 text-sm text-slate-600">
              <p className="mb-2">
                {assistantKind === 'meeting'
                  ? 'Meeting context file'
                  : 'Resume file'}
              </p>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                className="block w-full text-xs"
                onChange={(e) =>
                  onResumeFileChange(e.target.files?.[0] || null)
                }
              />
              {mode === 'edit' && resumeFileName ? (
                <button
                  type="button"
                  className="mt-2 block text-xs font-medium text-primary underline underline-offset-2 hover:text-primary-hover"
                  onClick={onDownloadResume}
                >
                  {resumeFileName}
                </button>
              ) : (
                <p className="mt-2 text-xs text-slate-500">{resumeStatus}</p>
              )}
            </div>
            <div className="rounded-md border border-dashed border-slate-300 p-4 text-sm text-slate-600">
              <p className="mb-2">Cheatsheets</p>
              {cheatsheetOptions.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No cheatsheets yet. Create them on the Cheatsheets page.
                </p>
              ) : (
                <div className="space-y-2">
                  {cheatsheetOptions.map((sheet) => (
                    <label key={sheet.id} className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={selectedCheatsheetIds.includes(sheet.id)}
                        onChange={(e) =>
                          onSelectedCheatsheetIdsChange(
                            e.target.checked
                              ? [...selectedCheatsheetIds, sheet.id]
                              : selectedCheatsheetIds.filter((id) => id !== sheet.id),
                          )
                        }
                      />
                      {sheet.title}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-2">
          <Button
            variant="neutral"
            className="min-w-24"
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            variant="outline"
            className="min-w-24"
            onClick={onSave}
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : mode === 'edit' ? 'Update' : 'Save'}
          </Button>
        </div>
      </div>
    </div>
  )
}
