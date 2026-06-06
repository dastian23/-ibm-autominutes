'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { UserPlus } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { usersApi, meetingUsersApi, ApiError } from '@/lib/api'
import type { ActionResult, User } from '@/lib/types'

export function InviteParticipantsDialog({
  meetingId,
  excludeUserIds,
  open,
  onOpenChange,
  onInvited,
  results,
}: {
  meetingId: number
  excludeUserIds: number[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onInvited: () => void
  results?: ActionResult[]
}) {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<number[]>([])
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    setSelected([])
    setLoading(true)
    usersApi
      .list()
      .then((all) => setUsers(all.filter((u) => !excludeUserIds.includes(u.id))))
      .catch((err) => {
        toast.error(err instanceof ApiError ? err.message : 'Could not load users')
      })
      .finally(() => setLoading(false))
  }, [open, excludeUserIds])

  const toggle = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  const handleInvite = async () => {
    setSubmitting(true)
    try {
      const meetingUsers = await Promise.all(
        selected.map((userId) =>
          meetingUsersApi.add({ meetingId, userId, role: 'Participant' }),
        ),
      )

      const extractRolesResult = results?.find(
        (r) => r.actionType?.name?.toLowerCase() === 'extract roles',
      )

      if (extractRolesResult?.result && meetingUsers.length > 0) {
        try {
          const doc = new DOMParser().parseFromString(
            `<root>${extractRolesResult.result}</root>`,
            'text/xml',
          )
          const persons = Array.from(doc.getElementsByTagName('person'))

          for (const mu of meetingUsers) {
            const userName = mu.user?.name
            if (!userName) continue
            for (const p of persons) {
              const pName = p.getElementsByTagName('name')[0]?.textContent?.trim()
              const pRole = p.getElementsByTagName('role')[0]?.textContent?.trim()
              if (pName?.toLowerCase() === userName.toLowerCase() && pRole) {
                await meetingUsersApi.update(mu.id, { role: pRole })
                break
              }
            }
          }
        } catch {
          // ignore parse errors
        }
      }

      onInvited()
      onOpenChange(false)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not invite users')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Invite people</DialogTitle>
        </DialogHeader>

        <div className="max-h-72 overflow-y-auto">
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : users.length === 0 ? (
            <p className="text-muted-foreground py-6 text-center text-sm">
              No more people to invite.
            </p>
          ) : (
            <ul className="divide-border divide-y">
              {users.map((user) => (
                <li key={user.id}>
                  <label className="hover:bg-muted/40 flex cursor-pointer items-center gap-3 rounded-md px-2 py-2">
                    <div
                      onClick={() => toggle(user.id)}
                      className={`size-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        selected.includes(user.id)
                          ? 'bg-primary border-primary'
                          : 'border-muted-foreground'
                      }`}
                    >
                      {selected.includes(user.id) && (
                        <div className="size-2 rounded-full bg-white" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{user.name || user.email}</p>
                      {user.name && (
                        <p className="text-muted-foreground truncate text-xs">{user.email}</p>
                      )}
                    </div>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button
            onClick={handleInvite}
            disabled={selected.length === 0 || submitting}
          >
            <UserPlus className="size-4" />
            {submitting ? 'Inviting…' : selected.length > 0 ? `Invite (${selected.length})` : 'Invite'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
