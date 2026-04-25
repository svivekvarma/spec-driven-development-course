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
import { actionCreateDrill } from '@/lib/actions/drill-actions'
import { DRILL_TYPE_LABELS } from '@/lib/constants'
import type { DrillType, TeamMember } from '@prisma/client'

interface CreateDrillSheetProps {
  seasonId: string
  rosterMembers: TeamMember[]
}

export function CreateDrillSheet({ seasonId, rosterMembers }: CreateDrillSheetProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  const [title, setTitle] = useState('')
  const [type, setType] = useState<DrillType | ''>('')
  const [description, setDescription] = useState('')
  const [durationMin, setDurationMin] = useState('')
  const [assigneeId, setAssigneeId] = useState('__none__')
  const [error, setError] = useState('')

  function handleClose() {
    setOpen(false)
    setTitle('')
    setType('')
    setDescription('')
    setDurationMin('')
    setAssigneeId('__none__')
    setError('')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!type) {
      setError('Please select a drill type')
      return
    }

    startTransition(async () => {
      const result = await actionCreateDrill({
        seasonId,
        title,
        type: type as DrillType,
        description: description || undefined,
        durationMin: durationMin ? parseInt(durationMin, 10) : undefined,
        assigneeId: assigneeId !== '__none__' ? assigneeId : undefined,
      })
      if (result.success) {
        toast({ title: 'Drill created!' })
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
          Add Drill
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Create a New Drill</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <div className="space-y-2">
            <Label htmlFor="drill-title">Title *</Label>
            <Input
              id="drill-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Passing Routes"
              required
              minLength={3}
              maxLength={80}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="drill-type">Type *</Label>
            <Select value={type} onValueChange={(v) => setType(v as DrillType)}>
              <SelectTrigger id="drill-type">
                <SelectValue placeholder="Select type..." />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(DRILL_TYPE_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="drill-description">Description</Label>
            <Textarea
              id="drill-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the drill..."
              maxLength={500}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="drill-duration">Duration (minutes)</Label>
            <Input
              id="drill-duration"
              type="number"
              value={durationMin}
              onChange={(e) => setDurationMin(e.target.value)}
              placeholder="e.g., 15"
              min={1}
              max={180}
            />
          </div>
          {rosterMembers.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="drill-assignee">Assign To</Label>
              <Select value={assigneeId} onValueChange={setAssigneeId}>
                <SelectTrigger id="drill-assignee">
                  <SelectValue placeholder="Select player..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Unassigned</SelectItem>
                  {rosterMembers.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={isPending} className="flex-1 bg-amber-500 hover:bg-amber-600 text-white">
              {isPending ? 'Creating...' : 'Create Drill'}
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
