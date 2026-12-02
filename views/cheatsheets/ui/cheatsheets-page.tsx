'use client'

import { useCallback, useEffect, useState } from 'react'
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { apiUrl } from '@/lib/api-url'

type Cheatsheet = {
  id: string
  title: string
  content: string
  tags: string
  createdAt: string
  updatedAt: string
}

type FormState = { title: string; content: string; tags: string }

const EMPTY_FORM: FormState = { title: '', content: '', tags: '' }
const CONTENT_PREVIEW_LENGTH = 220

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  const token = localStorage.getItem('auth_token')
  if (!token) throw new Error('Please sign in again.')
  const response = await fetch(apiUrl(path), {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...init?.headers },
  })
  if (response.status === 204) return null
  const data = (await response.json().catch(() => ({}))) as { error?: string }
  if (!response.ok) throw new Error(data.error || 'Request failed.')
  return data as T
}

function parseTags(tags: string): string[] {
  return tags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
}

export function CheatsheetsPage() {
  const [cheatsheets, setCheatsheets] = useState<Cheatsheet[]>([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [editing, setEditing] = useState<Cheatsheet | 'new' | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setPageError('')
    try {
      const data = await request<{ cheatsheets: Cheatsheet[] }>('/api/cheatsheets')
      setCheatsheets(data?.cheatsheets ?? [])
    } catch (error) {
      setPageError(error instanceof Error ? error.message : 'Failed to load cheatsheets.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setFormError('')
    setEditing('new')
  }

  const openEdit = (cheatsheet: Cheatsheet) => {
    setForm({ title: cheatsheet.title, content: cheatsheet.content, tags: cheatsheet.tags })
    setFormError('')
    setEditing(cheatsheet)
  }

  const save = async () => {
    if (!form.title.trim()) return setFormError('Title is required.')
    if (!form.content.trim()) return setFormError('Content is required.')
    setSaving(true)
    setFormError('')
    try {
      const body = JSON.stringify({ title: form.title.trim(), content: form.content.trim(), tags: form.tags.trim() })
      if (editing === 'new') {
        await request('/api/cheatsheets', { method: 'POST', body })
      } else if (editing) {
        await request(`/api/cheatsheets/${editing.id}`, { method: 'PATCH', body })
      }
      setEditing(null)
      await load()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Failed to save cheatsheet.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (cheatsheet: Cheatsheet) => {
    if (!window.confirm(`Delete "${cheatsheet.title}"?`)) return
    try {
      await request(`/api/cheatsheets/${cheatsheet.id}`, { method: 'DELETE' })
      await load()
    } catch (error) {
      setPageError(error instanceof Error ? error.message : 'Failed to delete cheatsheet.')
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-heading">Cheatsheets</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Prepare your answers in advance! Save polished responses and key talking points here so you can access them quickly
            during the interview. Attach them to any assistant on the assistant page. The AI will refer to your cheatsheets when
            generating answers.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Create Cheatsheet
        </Button>
      </div>

      {pageError ? <p className="text-sm text-red-600">{pageError}</p> : null}

      {loading ? (
        <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading cheatsheets...
        </div>
      ) : cheatsheets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No cheatsheets yet. Create your first one.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {cheatsheets.map((cheatsheet) => (
            <article key={cheatsheet.id} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold text-heading">{cheatsheet.title}</h2>
                <div className="flex shrink-0 gap-1">
                  <Button variant="ghost" size="icon" aria-label="Edit cheatsheet" onClick={() => openEdit(cheatsheet)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label="Delete cheatsheet" onClick={() => void remove(cheatsheet)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {parseTags(cheatsheet.tags).length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {parseTags(cheatsheet.tags).map((tag) => (
                    <Badge key={tag} variant="secondary">{tag}</Badge>
                  ))}
                </div>
              ) : null}
              <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                {cheatsheet.content.length > CONTENT_PREVIEW_LENGTH
                  ? `${cheatsheet.content.slice(0, CONTENT_PREVIEW_LENGTH)}...`
                  : cheatsheet.content}
              </p>
            </article>
          ))}
        </div>
      )}

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing === 'new' ? 'Create Cheatsheet' : 'Edit Cheatsheet'}</DialogTitle>
            <DialogDescription>Saved answers and talking points the AI can use when suggesting replies.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cheatsheet-title">Title</Label>
              <Input
                id="cheatsheet-title"
                value={form.title}
                maxLength={200}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cheatsheet-content">Content</Label>
              <Textarea
                id="cheatsheet-content"
                rows={10}
                value={form.content}
                maxLength={20000}
                onChange={(event) => setForm({ ...form, content: event.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cheatsheet-tags">Tags (optional)</Label>
              <Input
                id="cheatsheet-tags"
                value={form.tags}
                maxLength={300}
                placeholder="System design, behavioral, React"
                onChange={(event) => setForm({ ...form, tags: event.target.value })}
              />
            </div>
            {formError ? <p className="text-sm text-red-600">{formError}</p> : null}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={() => void save()} disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
