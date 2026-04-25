'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Plus } from 'lucide-react'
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
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import { actionCreateTeam } from '@/lib/actions/team-actions'
import { SPORT_TYPE_LABELS } from '@/lib/constants'
import { SportType } from '@prisma/client'

export function CreateTeamSheet() {
  const router = useRouter()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  const [name, setName] = useState('')
  const [sportType, setSportType] = useState<SportType | ''>('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  function handleClose() {
    setOpen(false)
    setName('')
    setSportType('')
    setDescription('')
    setError('')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!sportType) {
      setError('Please select a sport type')
      return
    }

    startTransition(async () => {
      const result = await actionCreateTeam({
        name,
        sportType: sportType as SportType,
        description: description || undefined,
      })
      if (result.success) {
        toast({ title: 'Team created!', description: `${result.data.name} is ready.` })
        handleClose()
        router.refresh()
      } else {
        setError(result.error)
      }
    })
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="bg-amber-500 hover:bg-amber-600 text-white">
          <Plus className="h-4 w-4 mr-2" />
          New Team
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Create a New Team</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <div className="space-y-2">
            <Label htmlFor="name">Team Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Thunder Hawks"
              required
              minLength={2}
              maxLength={80}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sportType">Sport *</Label>
            <Select value={sportType} onValueChange={(v) => setSportType(v as SportType)}>
              <SelectTrigger id="sportType">
                <SelectValue placeholder="Select sport..." />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(SPORT_TYPE_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional team description..."
              maxLength={200}
              rows={3}
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={isPending} className="flex-1 bg-amber-500 hover:bg-amber-600 text-white">
              {isPending ? 'Creating...' : 'Create Team'}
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
