'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Mail } from 'lucide-react'
import { authApi, ApiError } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const forgotSchema = z.object({
  email: z.string().email('Enter a valid email address'),
})

type ForgotFormData = z.infer<typeof forgotSchema>

export default function ForgotPasswordPage() {
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormData>({ resolver: zodResolver(forgotSchema) })

  const onSubmit = async (data: ForgotFormData) => {
    setSubmitting(true)
    try {
      await authApi.forgotPassword(data)
      setSent(true)
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Could not reach the server'
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Autominutes</h1>
          <p className="text-muted-foreground mt-2 text-sm">Reset your password</p>
        </div>

        <Card className="shadow-sm">
          <CardContent className="p-6">
            {sent ? (
              <div className="space-y-4 text-center">
                <p className="text-sm">
                  If an account with that email exists, we have sent a password reset link.
                </p>
                <p className="text-muted-foreground text-sm">
                  Check your inbox and follow the instructions.
                </p>
                <Link href="/login" className="mt-2 inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium hover:bg-muted">
                  Back to sign in
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      className="pl-9"
                      {...register('email')}
                    />
                  </div>
                  {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
                </div>

                <Button type="submit" className="mt-2 w-full" disabled={submitting}>
                  {submitting ? 'Sending…' : 'Send reset link'}
                </Button>

                <p className="text-muted-foreground text-center text-sm">
                  Remember your password?{' '}
                  <Link href="/login" className="text-foreground underline underline-offset-4 hover:no-underline">
                    Sign in
                  </Link>
                </p>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
