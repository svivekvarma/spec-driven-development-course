import { DrillStatus, DrillType, SeasonStatus, SportType } from '@prisma/client'

export const SPORT_TYPE_LABELS: Record<SportType, string> = {
  FOOTBALL: 'Football',
  BASKETBALL: 'Basketball',
  SOCCER: 'Soccer',
  BASEBALL: 'Baseball',
  VOLLEYBALL: 'Volleyball',
  OTHER: 'Other',
}

export const DRILL_TYPE_LABELS: Record<DrillType, string> = {
  CONDITIONING: 'Conditioning',
  SKILL: 'Skill',
  TACTICAL: 'Tactical',
  SCRIMMAGE: 'Scrimmage',
  WARMUP: 'Warm-Up',
  COOLDOWN: 'Cool-Down',
  OTHER: 'Other',
}

export const SEASON_STATUS_LABELS: Record<SeasonStatus, string> = {
  UPCOMING: 'Upcoming',
  ACTIVE: 'Active',
  COMPLETED: 'Completed',
  ARCHIVED: 'Archived',
}

export const DRILL_STATUS_LABELS: Record<DrillStatus, string> = {
  PLANNED: 'Planned',
  ACTIVE: 'Active',
  DONE: 'Done',
}

export const DRILL_STATUS_BADGE_CLASSES: Record<DrillStatus, string> = {
  PLANNED: 'bg-slate-100 text-slate-700',
  ACTIVE: 'bg-amber-100 text-amber-700',
  DONE: 'bg-green-100 text-green-700',
}

export const SEASON_STATUS_ORDER: SeasonStatus[] = [
  'UPCOMING',
  'ACTIVE',
  'COMPLETED',
  'ARCHIVED',
]
