'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import type { User } from '@/lib/types'

type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE'

interface ParsedTask {
  description: string
  assignee: string | null
  status: TaskStatus
}

const STATUS_ORDER: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE']

const STATUS_LABEL: Record<TaskStatus, string> = {
  TODO: 'To do',
  IN_PROGRESS: 'In progress',
  DONE: 'Done',
}

export function TasksList({
  xml,
  currentUserName,
  assignableUsers,
  isCreator,
  onSave,
}: {
  xml: string
  currentUserName: string | null
  assignableUsers: User[]
  isCreator: boolean
  onSave: (newXml: string) => Promise<void>
}) {
  const parsed = useMemo(() => parseTasks(xml), [xml])
  const [tasks, setTasks] = useState<ParsedTask[]>(parsed)

  useEffect(() => {
    setTasks(parsed)
  }, [parsed])

  if (parsed.length === 0) {
    return (
      <p className="text-muted-foreground py-4 text-center text-sm">No tasks yet.</p>
    )
  }

  const visible = isCreator
    ? tasks
    : tasks.filter((t) => matchesUser(t.assignee, currentUserName))

  if (visible.length === 0) {
    return (
      <p className="text-muted-foreground py-4 text-center text-sm">
        No tasks assigned to you.
      </p>
    )
  }

  const handleChange = (originalIndex: number, next: Partial<ParsedTask>) => {
    const updated = tasks.map((t, i) => (i === originalIndex ? { ...t, ...next } : t))
    setTasks(updated)
    onSave(serializeTasks(updated)).catch(() => {
      setTasks(tasks)
    })
  }

  return (
    <ul className="divide-border -mx-1 divide-y">
      {tasks.map((task, idx) => {
        const isVisible = isCreator || matchesUser(task.assignee, currentUserName)
        if (!isVisible) return null
        return (
          <TaskRow
            key={idx}
            task={task}
            assignableUsers={assignableUsers}
            canEditAssignee={isCreator}
            onCycleStatus={() => {
              const next = nextStatus(task.status)
              handleChange(idx, { status: next })
            }}
            onAssigneeChange={(name) => handleChange(idx, { assignee: name })}
          />
        )
      })}
    </ul>
  )
}

function TaskRow({
  task,
  assignableUsers,
  canEditAssignee,
  onCycleStatus,
  onAssigneeChange,
}: {
  task: ParsedTask
  assignableUsers: User[]
  canEditAssignee: boolean
  onCycleStatus: () => void
  onAssigneeChange: (name: string | null) => void
}) {
  const done = task.status === 'DONE'

  return (
    <li className="flex items-start gap-3 px-1 py-3">
      <button
        type="button"
        onClick={onCycleStatus}
        aria-label={`Status: ${STATUS_LABEL[task.status]}. Click to change.`}
        className="mt-0.5 shrink-0"
      >
        <StatusCircle status={task.status} />
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`text-sm leading-relaxed ${
            done ? 'text-muted-foreground line-through' : 'text-foreground'
          }`}
        >
          {task.description}
        </p>
        <div className="text-muted-foreground mt-1 flex items-center gap-1.5 text-xs">
          {canEditAssignee ? (
            <AssigneeSelect
              users={assignableUsers}
              current={task.assignee}
              onChange={onAssigneeChange}
            />
          ) : (
            <span>{task.assignee || 'Unassigned'}</span>
          )}
          <span>·</span>
          <span>{STATUS_LABEL[task.status]}</span>
        </div>
      </div>
    </li>
  )
}

function StatusCircle({ status }: { status: TaskStatus }) {
  if (status === 'DONE') {
    return (
      <span className="bg-primary text-primary-foreground flex size-5 items-center justify-center rounded-full">
        <Check className="size-3" strokeWidth={3} />
      </span>
    )
  }
  if (status === 'IN_PROGRESS') {
    return (
      <span className="border-primary relative flex size-5 items-center justify-center rounded-full border-2">
        <span className="bg-primary block size-2 rounded-full" />
      </span>
    )
  }
  return <span className="border-muted-foreground/40 block size-5 rounded-full border-2" />
}

function AssigneeSelect({
  users,
  current,
  onChange,
}: {
  users: User[]
  current: string | null
  onChange: (name: string | null) => void
}) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const label = current || 'Unassigned'

  const handlePick = (name: string | null) => {
    onChange(name)
    setOpen(false)
  }

  return (
    <div className="relative inline-block">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="hover:text-foreground inline-flex items-center gap-0.5 bg-transparent focus:outline-none"
      >
        <span className="truncate">{label}</span>
        <ChevronDown className="size-3 opacity-60" />
      </button>
      {open && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setOpen(false)}
          />
          <div className="border-border bg-popover absolute left-0 top-5 z-20 min-w-36 rounded-md border p-1 shadow-md">
            <button
              type="button"
              onClick={() => handlePick(null)}
              className="hover:bg-muted text-foreground/80 flex w-full items-center gap-2 rounded px-2 py-1.5 text-xs"
            >
              {current === null && <Check className="size-3" />}
              <span className={current === null ? '' : 'ml-5'}>Unassigned</span>
            </button>
            {users.map((u) => {
              const name = displayName(u)
              const selected = current ? matchesUser(current, name) : false
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handlePick(name)}
                  className="hover:bg-muted text-foreground flex w-full items-center gap-2 rounded px-2 py-1.5 text-xs"
                >
                  {selected && <Check className="size-3" />}
                  <span className={selected ? '' : 'ml-5'}>{name}</span>
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

function displayName(u: User): string {
  return u.name || u.email
}

function matchesUser(taskAssignee: string | null, userName: string | null): boolean {
  if (!taskAssignee || !userName) return false
  return (
    taskAssignee.toLowerCase().includes(userName.toLowerCase()) ||
    userName.toLowerCase().includes(taskAssignee.toLowerCase())
  )
}

function nextStatus(current: TaskStatus): TaskStatus {
  const idx = STATUS_ORDER.indexOf(current)
  return STATUS_ORDER[(idx + 1) % STATUS_ORDER.length]
}

export function extractTaskAssignees(xml: string): string[] {
  const tasks = parseTasks(xml)
  const seen = new Set<string>()
  const out: string[] = []
  for (const t of tasks) {
    if (!t.assignee) continue
    const key = t.assignee.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(t.assignee)
  }
  return out
}

export function renameTaskAssignee(xml: string, fromName: string, toName: string): string {
  const tasks = parseTasks(xml)
  if (tasks.length === 0) return xml
  const needle = fromName.toLowerCase().trim()
  if (!needle) return xml
  let changed = false
  const updated = tasks.map((t) => {
    if (t.assignee && t.assignee.toLowerCase().includes(needle)) {
      changed = true
      return { ...t, assignee: toName }
    }
    return t
  })
  return changed ? serializeTasks(updated) : xml
}

function parseTasks(xml: string): ParsedTask[] {
  const trimmed = xml.trim()
  if (!trimmed.startsWith('<')) return []
  try {
    const doc = new DOMParser().parseFromString(`<root>${trimmed}</root>`, 'text/xml')
    if (doc.querySelector('parsererror')) return []
    const taskNodes = Array.from(doc.getElementsByTagName('task'))
    return taskNodes.map((node) => ({
      description: textOf(node, 'description') ?? '',
      assignee: textOf(node, 'assignee'),
      status: normalizeStatus(textOf(node, 'status')),
    }))
  } catch {
    return []
  }
}

function textOf(parent: Element, tag: string): string | null {
  const found = parent.getElementsByTagName(tag)
  if (found.length === 0) return null
  const t = (found[0].textContent ?? '').trim()
  return t.length === 0 ? null : t
}

function normalizeStatus(raw: string | null): TaskStatus {
  if (!raw) return 'TODO'
  const cleaned = raw.trim().toUpperCase().replace(/[\s-]+/g, '_')
  if (cleaned === 'IN_PROGRESS' || cleaned === 'INPROGRESS') return 'IN_PROGRESS'
  if (cleaned === 'DONE' || cleaned === 'COMPLETE' || cleaned === 'COMPLETED') return 'DONE'
  return 'TODO'
}

function serializeTasks(tasks: ParsedTask[]): string {
  const lines = tasks.map((t) => {
    const parts = [`    <description>${escapeXml(t.description)}</description>`]
    if (t.assignee) parts.push(`    <assignee>${escapeXml(t.assignee)}</assignee>`)
    parts.push(`    <status>${t.status}</status>`)
    return `  <task>\n${parts.join('\n')}\n  </task>`
  })
  return `<result>\n${lines.join('\n')}\n</result>`
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}
