'use client'

import { useState, useTransition, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Sheet,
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
import { actionPatchDrill } from '@/lib/actions/drill-actions'
import { DRILL_TYPE_LABELS } from '@/lib/constants'
import type { DrillType, TeamMember } from '@prisma/client'

interface Drill {
  id: string
  title: string
  type: DrillType
  description: string | null
  durationMin: number | null
  assigneeId: string | null
}

interface EditDrillSheetProps {
  drill: Drill
  rosterMembers: TeamMember[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditDrillSheet({ drill, rosterMembers, open, onOpenChange }: EditDrillSheetProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isPending, startTransition] = useTransition()

  const [title, setTitle] = useState(drill.title)
  const [type, setType] = useState<DrillType>(drill.type)
  const [description, setDescription] = useState(drill.description ?? '')
  const [durationMin, setDurationMin] = useState(drill.durationMin?.toString() ?? '')
  const [assigneeId, setAssigneeId] = useState(drill.assigneeId ?? '__none__')
  const [error, setError] = useState('')

  // Reset form when drill changes
  useEffect(() => {
    setTitle(drill.title)
    setType(drill.type)
    setDescription(drill.description ?? '')
    setDurationMin(drill.durationMin?.toString() ?? '')
    setAssigneeId(drill.assigneeId ?? '__none__')
    setError('')
  }, [drill])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    startTransition(async () => {
      const result = await actionPatchDrill(drill.id, {
        title,
        type,
        description: description || null,
        durationMin: durationMin ? parseInt(durationMin, 10) : null,
        assigneeId: assigneeId !== '__none__' ? assigneeId : null,
      })
      if (result.success) {
        toast({ title: 'Drill updated!' })
        onOpenChange(false)
        router.refresh()
      } else {
        setError(result.error)
      }
    })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Edit Drill</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <div className="space-y-2">
            <Label htmlFor="edit-drill-title">Title *</Label>
            <Input
              id="edit-drill-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              minLength={3}
              maxLength={80}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-drill-type">Type *</Label>
            <Select value={type} onValueChange={(v) => setType(v as DrillType)}>
              <SelectTrigger id="edit-drill-type">
                <SelectValue />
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
            <Label htmlFor="edit-drill-description">Description</Label>
            <Textarea
              id="edit-drill-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-drill-duration">Duration (minutes)</Label>
            <Input
              id="edit-drill-duration"
              type="number"
              value={durationMin}
              onChange={(e) => setDurationMin(e.target.value)}
              min={1}
              max={180}
            />
          </div>
          {rosterMembers.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="edit-drill-assignee">Assign To</Label>
              <Select value={assigneeId} onValueChange={setAssigneeId}>
                <SelectTrigger id="edit-drill-assignee">
                  <SelectValue />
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
              {isPending ? 'Saving...' : 'Save Changes'}
            </Button>
            <SheetClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </SheetClose>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
