'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { UserPlus } from 'lucide-react'
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import { actionAddToRoster } from '@/lib/actions/roster-actions'

interface InvitePlayerSheetProps {
  teamId: string
}

type RosterRole = 'ASSISTANT_COACH' | 'PLAYER'

export function InvitePlayerSheet({ teamId }: InvitePlayerSheetProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  const [clerkId, setClerkId] = useState('')
  const [role, setRole] = useState<RosterRole>('PLAYER')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  function handleClose() {
    setOpen(false)
    setClerkId('')
    setRole('PLAYER')
    setName('')
    setEmail('')
    setError('')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    startTransition(async () => {
      const result = await actionAddToRoster(teamId, {
        clerkId,
        role,
        name,
        email: email || undefined,
      })
      if (result.success) {
        toast({ title: 'Member added!', description: `${result.data.name} joined the team.` })
        handleClose()
        router.refresh()
      } else {
        if ('code' in result && result.code === 'CONFLICT') {
          setError('This user is already a member of this team.')
        } else {
          setError(result.error)
        }
      }
    })
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="sm" variant="outline">
          <UserPlus className="h-4 w-4 mr-1" />
          Add Member
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Add a Roster Member</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <div className="space-y-2">
            <Label htmlFor="clerk-id">Clerk User ID *</Label>
            <Input
              id="clerk-id"
              value={clerkId}
              onChange={(e) => setClerkId(e.target.value)}
              placeholder="user_2abc..."
              required
            />
            <p className="text-xs text-slate-500">
              Ask the member to share their Clerk User ID from their profile settings.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="member-name">Display Name *</Label>
            <Input
              id="member-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Alex Johnson"
              required
              minLength={1}
              maxLength={80}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="member-role">Role *</Label>
            <Select value={role} onValueChange={(v) => setRole(v as RosterRole)}>
              <SelectTrigger id="member-role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PLAYER">Player</SelectItem>
                <SelectItem value="ASSISTANT_COACH">Assistant Coach</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="member-email">Email (optional)</Label>
            <Input
              id="member-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.com"
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={isPending} className="flex-1 bg-amber-500 hover:bg-amber-600 text-white">
              {isPending ? 'Adding...' : 'Add Member'}
            </Button>
            <SheetClose asChild>
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
            </SheetClose>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
