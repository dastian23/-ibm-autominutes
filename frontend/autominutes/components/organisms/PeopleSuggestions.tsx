'use client'

import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { usersApi } from '@/lib/api'
import type { User } from '@/lib/types'

type Suggestion = | { kind: 'matched'; name: string; user: User } | { kind: 'unmatched'; name: string }

export function PeopleSuggestions({
  assigneeNames,
  excludeUserIds,
  onLink,
}: {
  assigneeNames: string[]
  excludeUserIds: number[]
  onLink: (name: string, user: User) => Promise<void>
}) {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [invitingKey, setInvitingKey] = useState<string | null>(null)
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (assigneeNames.length === 0) {
      setUsers([])
      return
    }
    setLoading(true)
    usersApi
      .list()
      .then(setUsers)
      .catch(() => setUsers([]))
      .finally(() => setLoading(false))
  }, [assigneeNames.join('|')])

  const excludedSet = useMemo(() => new Set(excludeUserIds), [excludeUserIds])

  const suggestions = useMemo<Suggestion[]>(() => {
    const result: Suggestion[] = []
    const usedUserIds = new Set<number>()
    const seenNameKeys = new Set<string>()

    for (const rawName of assigneeNames) {
      const name = rawName.trim()
      const key = name.toLowerCase()
      if (!key || seenNameKeys.has(key) || dismissed.has(key)) continue
      seenNameKeys.add(key)

      const { invitable, hasParticipantMatch } = collectCandidates(
        name,
        users,
        excludedSet,
        usedUserIds,
      )

      if (invitable.length === 1) {
        const matched = invitable[0]
        usedUserIds.add(matched.id)
        result.push({ kind: 'matched', name, user: matched })
      } else if (invitable.length === 0 && hasParticipantMatch) {
        continue
      } else {
        result.push({ kind: 'unmatched', name })
      }
    }
    return result
  }, [assigneeNames, users, excludedSet, dismissed])

  const pickerUsers = useMemo(
    () => users.filter((u) => !excludedSet.has(u.id)),
    [users, excludedSet],
  )

  if (loading || suggestions.length === 0) return null

  const invite = async (name: string, user: User, key: string) => {
    setInvitingKey(key)
    try {
      await onLink(name, user)
    } finally {
      setInvitingKey(null)
    }
  }

  const dismiss = (key: string) => {
    setDismissed((prev) => {
      const next = new Set(prev)
      next.add(key)
      return next
    })
  }

  return (
    <div className="border-border/60 -mx-2 mt-3 border-t px-2 pt-3">
      <p className="text-muted-foreground mb-2 text-[11px] font-medium uppercase tracking-wider">
        Suggested from meeting
      </p>
      <ul className="space-y-1">
        {suggestions.map((s) => {
          const key = s.name.toLowerCase()
          if (s.kind === 'matched') {
            return (
              <li
                key={`m-${s.user.id}`}
                className="hover:bg-muted/40 flex items-center justify-between gap-2 rounded-md px-1 py-1.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{s.user.name || s.user.email}</p>
                  {s.user.name && (
                    <p className="text-muted-foreground truncate text-xs">{s.user.email}</p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => invite(s.name, s.user, `m-${s.user.id}`)}
                    disabled={invitingKey === `m-${s.user.id}`}
                    className="text-primary hover:text-primary hover:bg-primary/10 h-8 gap-1 px-2 text-xs"
                  >
                    <UserPlus className="size-3.5" />
                    {invitingKey === `m-${s.user.id}` ? 'Adding…' : 'Add'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => dismiss(key)}
                    className="text-muted-foreground/60 hover:text-foreground h-8 px-2 text-xs"
                  >
                    Skip
                  </Button>
                </div>
              </li>
            )
          }
          return (
            <UnmatchedRow
              key={`u-${key}`}
              name={s.name}
              users={pickerUsers}
              inviting={invitingKey === `u-${key}`}
              onLink={(user) => invite(s.name, user, `u-${key}`)}
              onSkip={() => dismiss(key)}
            />
          )
        })}
      </ul>
    </div>
  )
}

function UnmatchedRow({
  name,
  users,
  inviting,
  onLink,
  onSkip,
}: {
  name: string
  users: User[]
  inviting: boolean
  onLink: (user: User) => void
  onSkip: () => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <li className="hover:bg-muted/40 flex items-center justify-between gap-2 rounded-md px-1 py-1.5">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{name}</p>
        <p className="text-muted-foreground truncate text-xs">Mentioned in meeting</p>
      </div>
      <div className="flex items-center gap-1">
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setOpen((v) => !v)}
            disabled={inviting || users.length === 0}
            className="text-primary hover:text-primary hover:bg-primary/10 h-8 gap-1 px-2 text-xs"
          >
            {inviting ? 'Linking…' : 'Link to user'}
            <ChevronDown className="size-3" />
          </Button>
          {open && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
              <div className="border-border bg-popover absolute right-0 top-9 z-20 max-h-80 min-w-48 overflow-y-auto rounded-md border p-1 shadow-md">
                {users.length === 0 ? (
                  <p className="text-muted-foreground px-2 py-1.5 text-xs">No users available.</p>
                ) : (
                  users.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setOpen(false)
                        onLink(u)
                      }}
                      className="hover:bg-muted text-foreground flex w-full flex-col items-start gap-0.5 rounded px-2 py-1.5 text-left text-xs"
                    >
                      <span className="font-medium">{u.name || u.email}</span>
                      {u.name && (
                        <span className="text-muted-foreground">{u.email}</span>
                      )}
                    </button>
                  ))
                )}
              </div>
            </>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onSkip}
          className="text-muted-foreground/60 hover:text-foreground h-8 px-2 text-xs"
        >
          Skip
        </Button>
      </div>
    </li>
  )
}

function collectCandidates(
  name: string,
  users: User[],
  excluded: Set<number>,
  usedUserIds: Set<number>,
): { invitable: User[]; hasParticipantMatch: boolean } {
  const needle = name.toLowerCase().trim()
  if (!needle) return { invitable: [], hasParticipantMatch: false }

  const invitable: User[] = []
  let hasParticipantMatch = false

  for (const user of users) {
    if (usedUserIds.has(user.id)) continue
    if (!isSameName(user, needle)) continue
    if (excluded.has(user.id)) {
      hasParticipantMatch = true
    } else {
      invitable.push(user)
    }
  }
  return { invitable, hasParticipantMatch }
}

function isSameName(user: User, needle: string): boolean {
  const userName = (user.name ?? '').toLowerCase()
  const userEmail = user.email.toLowerCase()
  if (userName && (userName.includes(needle) || needle.includes(userName))) return true
  if (userEmail.startsWith(needle.replace(/\s+/g, ''))) return true
  return false
}
