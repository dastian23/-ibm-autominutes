'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Lock, Eye, EyeOff } from 'lucide-react'
import { authApi, ApiError } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const resetSchema = z.object({
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
})

type ResetFormData = z.infer<typeof resetSchema>

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [done, setDone] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetFormData>({ resolver: zodResolver(resetSchema) })

  const onSubmit = async (data: ResetFormData) => {
    if (!token) {
      toast.error('Invalid or missing reset token')
      return
    }

    setSubmitting(true)
    try {
      await authApi.resetPassword({ token, newPassword: data.newPassword })
      setDone(true)
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Could not reach the server'
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  if (!token) {
    return (
      <div className="text-center space-y-4">
        <p className="text-muted-foreground text-sm">Invalid or missing reset token.</p>
        <Link href="/forgot-password" className="mt-4 inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium hover:bg-muted">
          Request a new reset link
        </Link>
      </div>
    )
  }

  if (done) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm">Your password has been reset successfully.</p>
        <Link href="/login" className="mt-2 inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-primary px-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/80">
          Sign in
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="newPassword">New password</Label>
        <div className="relative">
          <Lock className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" />
          <Input
            id="newPassword"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            className="pl-9 pr-9"
            {...register('newPassword')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="text-muted-foreground hover:text-foreground absolute right-3 top-1/2 -translate-y-1/2"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            tabIndex={-1}
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {errors.newPassword && (
          <p className="text-destructive text-sm">{errors.newPassword.message}</p>
        )}
      </div>

      <Button type="submit" className="mt-2 w-full" disabled={submitting}>
        {submitting ? 'Resetting…' : 'Reset password'}
      </Button>
    </form>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Autominutes</h1>
          <p className="text-muted-foreground mt-2 text-sm">Set a new password</p>
        </div>

        <Card className="shadow-sm">
          <CardContent className="p-6">
            <Suspense fallback={<p className="text-muted-foreground text-sm">Loading…</p>}>
              <ResetPasswordForm />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
