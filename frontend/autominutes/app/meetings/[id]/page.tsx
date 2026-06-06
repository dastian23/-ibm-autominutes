'use client'

import { use, useMemo, useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { ChevronLeft, FileText, GripVertical, Loader2, Pencil, Plus, Sparkles, Trash2, UserPlus, Users, X } from 'lucide-react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { toast } from 'sonner'
import { AppShell } from '@/components/templates/AppShell'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { InviteParticipantsDialog } from '@/components/organisms/InviteParticipantsDialog'
import { CustomActionDialog } from '@/components/organisms/CustomActionDialog'
import { TasksList, extractTaskAssignees, renameTaskAssignee, parseTasks, serializeTasks, escapeXml } from '@/components/organisms/TasksList'
import { PeopleSuggestions } from '@/components/organisms/PeopleSuggestions'
import { MeetingChat } from '@/components/organisms/MeetingChat'
import { useMeeting } from '@/hooks/useMeeting'
import { useParticipants } from '@/hooks/useParticipants'
import { useActionResults } from '@/hooks/useActionResults'
import { useAuthStore } from '@/store/authStore'
import { meetingsApi, meetingUsersApi, cardOrderApi, ApiError } from '@/lib/api'
import type { ActionResult, MeetingUser, User } from '@/lib/types'

export default function MeetingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const meetingId = Number(id)
  const router = useRouter()
  const currentUserId = useAuthStore((s) => s.user?.id)
  const { meeting, isLoading, updateFields, refresh: refreshMeeting } = useMeeting(meetingId)
  const { participants, isLoading: participantsLoading, refresh: refreshParticipants, updateRole } =
    useParticipants(meetingId)
  const { results, isLoading: resultsLoading, isProcessing, reprocess, forceReprocess, updateResult, addCustom } =
    useActionResults(meetingId)
  const wasProcessingRef = useRef(isProcessing)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [customOpen, setCustomOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [editingTranscript, setEditingTranscript] = useState(false)
  const [transcriptSaved, setTranscriptSaved] = useState(false)

  const taskAssignees = useMemo(() => {
    const tasksResult = results.find(
      (r) => r.actionType?.name?.toLowerCase() === 'tasks',
    )
    return tasksResult ? extractTaskAssignees(tasksResult.result) : []
  }, [results])

  useEffect(() => {
    if (wasProcessingRef.current && !isProcessing) {
      refreshMeeting()
      refreshParticipants()
    }
    wasProcessingRef.current = isProcessing
  }, [isProcessing, refreshMeeting, refreshParticipants])

  const handleRemoveParticipant = async (meetingUserId: number) => {
    try {
      await meetingUsersApi.remove(meetingUserId)
      refreshParticipants()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not remove participant')
    }
  }

  const handleLinkSuggestion = async (name: string, user: User) => {
    const realName = user.name || user.email
    let meetingUserId: number | null = null
    try {
      const mu = await meetingUsersApi.add({ meetingId, userId: user.id, role: 'Participant' })
      meetingUserId = mu.id
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not invite user')
      return
    }

    if (meetingUserId) {
      const extractRolesResult = results.find(
        (r) => r.actionType?.name?.toLowerCase() === 'extract roles',
      )
      if (extractRolesResult?.result) {
        try {
          const doc = new DOMParser().parseFromString(
            `<root>${extractRolesResult.result}</root>`,
            'text/xml',
          )
          const persons = Array.from(doc.getElementsByTagName('person'))
          for (const p of persons) {
            const pName = p.getElementsByTagName('name')[0]?.textContent?.trim()
            const pRole = p.getElementsByTagName('role')[0]?.textContent?.trim()
            if (pName?.toLowerCase() === name.toLowerCase() && pRole) {
              await meetingUsersApi.update(meetingUserId, { role: pRole })
              break
            }
          }
        } catch {
          // ignore parse errors
        }
      }
    }

    refreshParticipants()
    const tasksResults = results.filter(
      (r) => r.actionType?.name?.toLowerCase() === 'tasks',
    )
    await Promise.all(
      tasksResults.map(async (r) => {
        const newXml = renameTaskAssignee(r.result, name, realName)
        if (newXml !== r.result) {
          try {
            await updateResult(r.id, newXml)
          } catch {
            // toast handled by hook
          }
        }
      }),
    )
  }

  if (isLoading) {
    return (
      <AppShell>
        <DetailSkeleton />
      </AppShell>
    )
  }

  if (!meeting) {
    return (
      <AppShell>
        <NotFound />
      </AppShell>
    )
  }

  const isCreator = currentUserId === meeting.creator?.id
  const excludeUserIds = [meeting.creator.id, ...participants.map((p) => p.user.id)]

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await meetingsApi.delete(meetingId)
      router.push('/meetings')
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not delete meeting')
      setDeleting(false)
      setConfirmOpen(false)
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">
        <Link
          href="/meetings"
          className="text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-1 text-sm"
        >
          <ChevronLeft className="size-4" />
          Back to meetings
        </Link>

        <article className="space-y-8">
          <header className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-3">
              <EditableTitle
                value={meeting.title}
                canEdit={isCreator}
                onSave={(next) => updateFields({ title: next })}
              />
              <p className="text-muted-foreground text-sm">
                Created {format(new Date(meeting.createdAt), 'MMM d, yyyy')}
                {meeting.creator?.name && <> · by {meeting.creator.name}</>}
              </p>
              <div className="flex items-start gap-3">
                <EditableDescription
                  value={meeting.description ?? ''}
                  canEdit={isCreator}
                  onSave={(next) => updateFields({ description: next })}
                />
                {(resultsLoading || isProcessing) && (
                  <Loader2 className="text-primary mt-1 size-5 shrink-0 animate-spin" />
                )}
              </div>
            </div>
            {isCreator && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmOpen(true)}
                className="text-destructive hover:text-destructive shrink-0"
              >
                <Trash2 className="size-4" />
                Delete
              </Button>
            )}
          </header>

          <section className="grid gap-4 md:grid-cols-2">
            <AiResults
              meetingId={meetingId}
              results={results.filter(
                (r) => r.actionType?.name !== 'Super-summarize' && r.actionType?.name !== 'Extract Roles',
              )}
              isLoading={resultsLoading}
              isProcessing={isProcessing}
              canReprocess={isCreator}
              canAddCustom={isCreator}
              onReprocess={reprocess}
              onUpdate={updateResult}
              onAddCustom={() => setCustomOpen(true)}
              currentUserName={
                currentUserId === meeting.creator?.id
                  ? meeting.creator?.name ?? meeting.creator?.email ?? null
                  : participants.find((p) => p.user?.id === currentUserId)?.user?.name ??
                    participants.find((p) => p.user?.id === currentUserId)?.user?.email ??
                    null
              }
              assignableUsers={getAssignableUsers(meeting.creator, participants)}
              isCreator={isCreator}
            />
          </section>

          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="text-muted-foreground size-4" />
                Transcript
              </CardTitle>
              <div className="flex items-center gap-2">
                {transcriptSaved && !editingTranscript && (
                  <Button
                    size="sm"
                    onClick={() => {
                      setTranscriptSaved(false)
                      forceReprocess()
                    }}
                    disabled={isProcessing}
                    className="gap-1.5"
                  >
                    <Sparkles className="size-3.5" />
                    {isProcessing ? 'Processing…' : 'Reprocess with AI'}
                  </Button>
                )}
                {!editingTranscript && isCreator && meeting.transcript && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditingTranscript(true)}
                    className="text-muted-foreground h-8 gap-1.5 text-xs"
                  >
                    <Pencil className="size-3.5" />
                    Edit
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <EditableTranscript
                value={meeting.transcript ?? ''}
                canEdit={isCreator && editingTranscript}
                onSave={async (next) => {
                  await updateFields({ transcript: next })
                  setTranscriptSaved(true)
                  setEditingTranscript(false)
                }}
                onCancel={() => setEditingTranscript(false)}
              />
            </CardContent>
          </Card>

          <Card className="shadow-sm overflow-visible">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="text-muted-foreground size-4" />
                People
              </CardTitle>
              {isCreator && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setInviteOpen(true)}
                  className="h-8"
                >
                  <UserPlus className="size-4" />
                  Invite
                </Button>
              )}
            </CardHeader>
            <CardContent>
              <PeopleList
                creatorName={meeting.creator?.name ?? meeting.creator?.email ?? 'Unknown'}
                creatorEmail={meeting.creator?.email ?? ''}
                participants={participants}
                loading={participantsLoading}
                canRemove={isCreator}
                onRemove={handleRemoveParticipant}
                onUpdateRole={updateRole}
                currentUserId={currentUserId}
              />
              {isCreator && taskAssignees.length > 0 && (
                <PeopleSuggestions
                  assigneeNames={taskAssignees}
                  excludeUserIds={excludeUserIds}
                  onLink={handleLinkSuggestion}
                />
              )}
            </CardContent>
          </Card>
        </article>
      </div>

      <InviteParticipantsDialog
        meetingId={meeting.id}
        excludeUserIds={excludeUserIds}
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        onInvited={refreshParticipants}
        results={results}
      />

      <CustomActionDialog
        open={customOpen}
        onOpenChange={setCustomOpen}
        onSubmit={addCustom}
      />

      <MeetingChat meetingId={meetingId} />

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this meeting?</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting ? 'Deleting…' : 'Delete meeting'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  )
}

function getAssignableUsers(creator: User | undefined, participants: MeetingUser[]): User[] {
  const users: User[] = []
  if (creator) users.push(creator)
  for (const p of participants) {
    if (p.user && !users.some((u) => u.id === p.user.id)) users.push(p.user)
  }
  return users
}

function AiResults({
  meetingId,
  results,
  isLoading,
  isProcessing,
  canReprocess,
  canAddCustom,
  onReprocess,
  onUpdate,
  onAddCustom,
  currentUserName,
  assignableUsers,
  isCreator,
}: {
  meetingId: number
  results: ActionResult[]
  isLoading: boolean
  isProcessing: boolean
  canReprocess: boolean
  canAddCustom: boolean
  onReprocess: () => void
  onUpdate: (id: number, text: string) => Promise<void>
  onAddCustom: () => void
  currentUserName: string | null
  assignableUsers: User[]
  isCreator: boolean
}) {
  const showLoader = isLoading || (isProcessing && results.length === 0)

  const [itemOrder, setItemOrder] = useState<number[]>(() =>
    results.map((r) => r.id),
  )

  useEffect(() => {
    cardOrderApi.get(meetingId).then((res) => {
      if (res.orderedIds) {
        try {
          const parsed = JSON.parse(res.orderedIds)
          if (Array.isArray(parsed)) setItemOrder(parsed)
        } catch {
          /* ignore */
        }
      }
    })
  }, [meetingId])

  const sortedResults = useMemo(() => {
    const map = new Map(results.map((r) => [r.id, r]))
    const ordered: ActionResult[] = []
    const added = new Set<number>()
    for (const id of itemOrder) {
      if (map.has(id)) {
        ordered.push(map.get(id)!)
        added.add(id)
      }
    }
    for (const r of results) {
      if (!added.has(r.id)) ordered.push(r)
    }
    return ordered
  }, [results, itemOrder])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      if (!over || active.id === over.id) return

      const oldIndex = sortedResults.findIndex((r) => r.id === active.id)
      const newIndex = sortedResults.findIndex((r) => r.id === over.id)
      if (oldIndex === -1 || newIndex === -1) return

      const reordered = arrayMove(sortedResults, oldIndex, newIndex)
      const newOrder = reordered.map((r) => r.id)
      setItemOrder(newOrder)
      cardOrderApi.save(meetingId, JSON.stringify(newOrder))
    },
    [sortedResults, meetingId],
  )

  if (showLoader) {
    return (
      <Card className="shadow-sm">
        <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <Loader2 className="text-primary size-6 animate-spin" />
          <p className="text-base font-medium">The AI is summarizing your meeting…</p>
          <p className="text-muted-foreground text-sm">This may take a moment.</p>
        </CardContent>
      </Card>
    )
  }

  if (results.length === 0) {
    return (
      <Card className="shadow-sm">
        <CardContent className="flex flex-col items-center justify-center gap-4 py-12 text-center">
          <div className="bg-primary/10 flex size-12 items-center justify-center rounded-2xl">
            <Sparkles className="text-primary size-6" />
          </div>
          <div>
            <p className="text-base font-medium">AI summary not generated yet</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Generate a summary and action items from the transcript.
            </p>
          </div>
          {canReprocess && (
            <Button onClick={onReprocess} className="mt-2 gap-2">
              <Sparkles className="size-4" />
              Process with AI
            </Button>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={sortedResults.map((r) => r.id)}
        strategy={rectSortingStrategy}
      >
        <div className="grid gap-4 md:grid-cols-2 md:col-span-2">
          {sortedResults.map((result) => (
            <ResultCard
              key={result.id}
              result={result}
              canEdit={canReprocess}
              onUpdate={onUpdate}
              currentUserName={currentUserName}
              assignableUsers={assignableUsers}
              isCreator={isCreator}
            />
          ))}
          {canAddCustom && (
            <div className="md:col-span-2">
              <AddCustomCard onClick={onAddCustom} />
            </div>
          )}
        </div>
      </SortableContext>
    </DndContext>
  )
}

function AddCustomCard({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="border-border hover:border-primary/40 hover:bg-primary/5 text-muted-foreground hover:text-primary group flex min-h-32 flex-col items-center justify-center gap-2 rounded-xl border border-dashed py-8 transition-colors"
    >
      <div className="border-border group-hover:border-primary/40 group-hover:bg-primary/10 flex size-9 items-center justify-center rounded-full border">
        <Plus className="size-4" />
      </div>
      <span className="text-sm font-medium">Add custom action</span>
    </button>
  )
}

function ResultCard({
  result,
  canEdit,
  onUpdate,
  currentUserName,
  assignableUsers,
  isCreator,
}: {
  result: ActionResult
  canEdit: boolean
  onUpdate: (id: number, text: string) => Promise<void>
  currentUserName: string | null
  assignableUsers: User[]
  isCreator: boolean
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [text, setText] = useState(result.result)
  const [saving, setSaving] = useState(false)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: result.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const startEdit = () => {
    if (isTasks) {
      const tasks = parseTasks(result.result)
      setText(tasks.map((t) => t.description).join('\n'))
    } else {
      setText(stripXml(result.result))
    }
    setIsEditing(true)
  }

  const cancel = () => {
    setText(result.result)
    setIsEditing(false)
  }

  const save = async () => {
    setSaving(true)
    try {
      let newXml: string
      if (isTasks) {
        const oldTasks = parseTasks(result.result)
        const descriptions = text.split('\n').filter(Boolean)
        const updatedTasks = oldTasks.map((t, i) => ({
          ...t,
          description: descriptions[i] ?? t.description,
        }))
        while (updatedTasks.length < descriptions.length) {
          updatedTasks.push({
            description: descriptions[updatedTasks.length],
            assignee: null,
            status: 'TODO' as const,
          })
        }
        newXml = serializeTasks(updatedTasks)
      } else {
        newXml = wrapInXml(result.actionType?.name ?? '', text)
      }
      await onUpdate(result.id, newXml)
      setIsEditing(false)
    } catch {
      // toast handled by hook; stay in edit mode
    } finally {
      setSaving(false)
    }
  }

  const title = result.actionType?.name ?? result.customActionType?.name ?? 'Untitled'
  const isTasks = result.actionType?.name?.toLowerCase() === 'tasks'

  return (
    <div ref={setNodeRef} style={style} className={isDragging ? 'opacity-50' : ''}>
      <Card className="shadow-sm max-h-[440px] flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing touch-none self-stretch flex items-center"
              aria-label="Drag to reorder"
              {...attributes}
              {...listeners}
            >
              <GripVertical className="size-4" />
            </button>
            <CardTitle className="text-base truncate">{title}</CardTitle>
          </div>
          {canEdit && !isEditing && (
            <Button
              variant="ghost"
              size="sm"
              onClick={startEdit}
              className="text-muted-foreground hover:text-foreground h-8 shrink-0"
              aria-label="Edit"
            >
              <Pencil className="size-4" />
            </Button>
          )}
        </CardHeader>
        <CardContent className="overflow-y-auto flex-1 min-h-0">
          {isEditing ? (
            <div className="space-y-3">
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={8}
                autoFocus
                className="font-mono text-sm leading-relaxed"
              />
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={save} disabled={saving || text.trim().length === 0}>
                  {saving ? 'Saving…' : 'Save'}
                </Button>
                <Button size="sm" variant="ghost" onClick={cancel} disabled={saving}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : isTasks ? (
            <TasksList
              xml={result.result}
              currentUserName={currentUserName}
              assignableUsers={assignableUsers}
              isCreator={isCreator}
              onSave={(newXml) => onUpdate(result.id, newXml)}
            />
          ) : (
            <RichResult text={result.result} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function stripXml(text: string): string {
  return text.replace(/<[^>]*>/g, '').trim()
}

function wrapInXml(typeName: string, text: string): string {
  const escaped = escapeXml(text)
  switch (typeName?.toLowerCase()) {
    case 'summary':
      return `<result>\n  <summary>\n${escaped}\n  </summary>\n</result>`
    case 'decisions':
      return `<result>\n  <decision>\n${escaped}\n  </decision>\n</result>`
    case 'extract roles':
      return `<result>\n  <person>\n${escaped}\n  </person>\n</result>`
    default:
      return escaped
  }
}

type AiField = { label: string; value: string | AiField[] }

function parseAiResult(text: string): AiField[] | null {
  const trimmed = text.trim()
  if (!trimmed.startsWith('<')) return null
  try {
    const doc = new DOMParser().parseFromString(`<root>${trimmed}</root>`, 'text/xml')
    if (doc.querySelector('parsererror')) return null
    const root = doc.documentElement
    if (!root) return null

    const fields: AiField[] = []
    for (const child of Array.from(root.children)) {
      if (child.tagName.toLowerCase() === 'result') {
        fields.push(...parseChildren(child))
      } else {
        const f = parseElement(child)
        if (f) fields.push(f)
      }
    }
    return fields
  } catch {
    return null
  }
}

function parseElement(el: Element): AiField | null {
  if (el.children.length > 0) {
    return { label: el.tagName, value: parseChildren(el) }
  }
  const text = (el.textContent ?? '').trim()
  if (!text) return null
  return { label: el.tagName, value: text }
}

function parseChildren(el: Element): AiField[] {
  const fields: AiField[] = []
  for (const child of Array.from(el.children)) {
    const f = parseElement(child)
    if (f) fields.push(f)
  }
  return fields
}

function humanizeLabel(tag: string) {
  return tag
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]/g, ' ')
    .trim()
    .toUpperCase()
}

function RichResult({ text }: { text: string }) {
  const parsed = parseAiResult(text)
  if (parsed === null) {
    return (
      <p className="text-foreground/90 whitespace-pre-wrap text-sm leading-relaxed">{text}</p>
    )
  }
  if (parsed.length === 0) {
    const stripped = text.replace(/<[^>]*>/g, '').trim()
    return (
      <p className="text-foreground/90 whitespace-pre-wrap text-sm leading-relaxed">{stripped}</p>
    )
  }
  return <FieldList fields={parsed} />
}

function FieldList({ fields }: { fields: AiField[] }) {
  return (
    <div className="space-y-4">
      {fields.map((f, idx) => (
        <FieldItem key={idx} field={f} />
      ))}
    </div>
  )
}

function FieldItem({ field }: { field: AiField }) {
  const label = humanizeLabel(field.label)
  if (typeof field.value === 'string') {
    return (
      <div className="space-y-1">
        <p className="text-muted-foreground text-[11px] font-medium uppercase tracking-wider">
          {label}
        </p>
        <p className="text-foreground/90 whitespace-pre-wrap text-sm leading-relaxed">
          {field.value}
        </p>
      </div>
    )
  }
  return (
    <div className="space-y-2">
      <p className="text-muted-foreground text-[11px] font-medium uppercase tracking-wider">
        {label}
      </p>
      <div className="border-border space-y-3 border-l-2 pl-3">
        <FieldList fields={field.value} />
      </div>
    </div>
  )
}

function EditableTitle({
  value,
  canEdit,
  onSave,
}: {
  value: string
  canEdit: boolean
  onSave: (next: string) => Promise<void>
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const [saving, setSaving] = useState(false)

  const start = () => {
    setDraft(value)
    setIsEditing(true)
  }

  const cancel = () => setIsEditing(false)

  const save = async () => {
    const trimmed = draft.trim()
    if (trimmed.length === 0 || trimmed === value) {
      setIsEditing(false)
      return
    }
    setSaving(true)
    try {
      await onSave(trimmed)
      setIsEditing(false)
    } catch {
      // toast shown by hook
    } finally {
      setSaving(false)
    }
  }

  if (isEditing) {
    return (
      <div className="space-y-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          autoFocus
          className="!text-3xl !h-auto py-2 font-semibold tracking-tight md:!text-3xl"
        />
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={save} disabled={saving || draft.trim().length === 0}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
          <Button size="sm" variant="ghost" onClick={cancel} disabled={saving}>
            Cancel
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="group flex items-start gap-2">
      <h1 className="text-3xl font-semibold tracking-tight">{value}</h1>
      {canEdit && (
        <Button
          variant="ghost"
          size="sm"
          onClick={start}
          className="text-muted-foreground hover:text-foreground mt-1 h-8"
          aria-label="Edit title"
        >
          <Pencil className="size-4" />
        </Button>
      )}
    </div>
  )
}

function EditableDescription({
  value,
  canEdit,
  onSave,
}: {
  value: string
  canEdit: boolean
  onSave: (next: string) => Promise<void>
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const [saving, setSaving] = useState(false)

  const start = () => {
    setDraft(value)
    setIsEditing(true)
  }

  const cancel = () => setIsEditing(false)

  const save = async () => {
    if (draft === value) {
      setIsEditing(false)
      return
    }
    setSaving(true)
    try {
      await onSave(draft)
      setIsEditing(false)
    } catch {
      // toast shown by hook
    } finally {
      setSaving(false)
    }
  }

  if (isEditing) {
    return (
      <div className="space-y-2">
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={3}
          autoFocus
          className="text-base leading-relaxed"
        />
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
          <Button size="sm" variant="ghost" onClick={cancel} disabled={saving}>
            Cancel
          </Button>
        </div>
      </div>
    )
  }

  if (!value && !canEdit) return null

  return (
    <div className="group flex items-start gap-2">
      <p className="text-foreground flex-1 whitespace-pre-wrap text-base leading-relaxed">
        {value || <span className="text-muted-foreground italic">No description</span>}
      </p>
      {canEdit && (
        <Button
          variant="ghost"
          size="sm"
          onClick={start}
          className="text-muted-foreground hover:text-foreground h-8"
          aria-label="Edit description"
        >
          <Pencil className="size-4" />
        </Button>
      )}
    </div>
  )
}

function EditableTranscript({
  value,
  canEdit,
  onSave,
  onCancel,
}: {
  value: string
  canEdit: boolean
  onSave: (next: string) => Promise<void>
  onCancel: () => void
}) {
  const [draft, setDraft] = useState(value)
  const [saving, setSaving] = useState(false)
  const taRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setDraft(value)
  }, [value])

  const autoResize = (el: HTMLTextAreaElement) => {
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }

  useEffect(() => {
    if (canEdit && taRef.current) autoResize(taRef.current)
  }, [canEdit])

  const save = async () => {
    if (draft === value) {
      onCancel()
      return
    }
    setSaving(true)
    try {
      await onSave(draft)
    } catch {
      // toast handled by hook
    } finally {
      setSaving(false)
    }
  }

  if (canEdit) {
    return (
      <div className="space-y-3">
        <textarea
          ref={taRef}
          value={draft}
          onChange={(e) => { setDraft(e.target.value); autoResize(e.target) }}
          className="border-border bg-muted/30 flex w-full resize-none overflow-hidden rounded-lg border px-4 py-3 font-mono text-sm leading-relaxed outline-none focus:ring-2 focus:ring-primary/30"
          autoFocus
        />
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={save} disabled={saving || draft.trim().length === 0}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
          <Button size="sm" variant="ghost" onClick={onCancel} disabled={saving}>
            Cancel
          </Button>
        </div>
      </div>
    )
  }

  if (!value) return <p className="text-muted-foreground text-sm italic">No transcript</p>

  return (
    <pre className="bg-muted/30 max-h-[400px] overflow-y-auto whitespace-pre-wrap rounded-lg p-4 font-mono text-sm leading-relaxed">
      {value}
    </pre>
  )
}

function PeopleList({
  creatorName,
  creatorEmail,
  participants,
  loading,
  canRemove,
  onRemove,
  onUpdateRole,
  currentUserId,
}: {
  creatorName: string
  creatorEmail: string
  participants: MeetingUser[]
  loading: boolean
  canRemove?: boolean
  onRemove?: (id: number) => void
  onUpdateRole?: (id: number, role: string) => void
  currentUserId?: number
}) {
  return (
    <ul className="divide-border -mx-2 divide-y">
      <li className="flex items-center justify-between px-2 py-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{creatorName}</p>
          {creatorEmail && <p className="text-muted-foreground truncate text-xs">{creatorEmail}</p>}
        </div>
        <span className="text-muted-foreground text-xs">Creator</span>
      </li>
      {loading && (
        <li className="px-2 py-2">
          <Skeleton className="h-5 w-40" />
        </li>
      )}
      {participants.map((p) => (
        <ParticipantRow
          key={p.id}
          participant={p}
          canRemove={canRemove}
          onRemove={onRemove}
          onUpdateRole={onUpdateRole}
          currentUserId={currentUserId}
        />
      ))}
    </ul>
  )
}

function ParticipantRow({
  participant,
  canRemove,
  onRemove,
  onUpdateRole,
  currentUserId,
}: {
  participant: MeetingUser
  canRemove?: boolean
  onRemove?: (id: number) => void
  onUpdateRole?: (id: number, role: string) => void
  currentUserId?: number
}) {
  const isSelf = participant.user?.id === currentUserId
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [editingRole, setEditingRole] = useState(false)
  const [roleDraft, setRoleDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const displayName = participant.user?.name || participant.user?.email || 'Unknown user'

  const handleConfirmRemove = async () => {
    setRemoving(true)
    try {
      await onRemove?.(participant.id)
      setConfirmOpen(false)
    } finally {
      setRemoving(false)
    }
  }

  const startEditing = () => {
    setRoleDraft(participant.role || '')
    setEditingRole(true)
  }

  const saveRole = () => {
    if (roleDraft !== (participant.role || '') && roleDraft.trim()) {
      onUpdateRole?.(participant.id, roleDraft.trim())
    }
    setEditingRole(false)
  }

  const cancelEditing = () => {
    setEditingRole(false)
  }

  useEffect(() => {
    if (editingRole && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [editingRole])

  return (
    <>
      <li className="group flex items-center justify-between gap-2 px-2 py-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{displayName}</p>
          {participant.user?.name && participant.user?.email && (
            <p className="text-muted-foreground truncate text-xs">{participant.user.email}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {editingRole ? (
            <Input
              ref={inputRef}
              value={roleDraft}
              onChange={(e) => setRoleDraft(e.target.value)}
              onBlur={saveRole}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveRole()
                if (e.key === 'Escape') cancelEditing()
              }}
              className="h-7 w-40 text-xs"
            />
          ) : isSelf ? (
            <button
              onClick={startEditing}
              className="text-muted-foreground hover:text-foreground shrink-0 text-xs underline decoration-dotted underline-offset-2 cursor-pointer"
              title="Click to edit your role"
            >
              {participant.role || 'Participant'}
            </button>
          ) : (
            <span className="text-muted-foreground shrink-0 text-xs">
              {participant.role || 'Participant'}
            </span>
          )}
          {canRemove && !editingRole && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmOpen(true)}
              className="text-muted-foreground/60 hover:text-destructive hover:bg-destructive/10 size-7 shrink-0 p-0"
              aria-label="Remove participant"
            >
              <X className="size-3.5" />
            </Button>
          )}
        </div>
      </li>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {displayName}?</AlertDialogTitle>
            <AlertDialogDescription>
              They will no longer have access to this meeting.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={removing}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmRemove}
              disabled={removing}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {removing ? 'Removing…' : 'Remove'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Skeleton className="h-4 w-32" />
      <div className="space-y-3">
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-4 w-40" />
      </div>
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-32 w-full rounded-xl" />
    </div>
  )
}

function NotFound() {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
      <h2 className="text-xl font-semibold tracking-tight">Meeting not found</h2>
      <p className="text-muted-foreground mt-2 text-sm">
        It may have been deleted or you don&apos;t have access to it.
      </p>
    </div>
  )
}
