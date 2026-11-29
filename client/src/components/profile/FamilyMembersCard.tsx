import { Lock, Pencil, Plus, Trash2, Users } from 'lucide-react';

import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AGE_GROUP_LABELS, ROLE_LABELS, type FamilyMemberModel } from '@/models/family.model';

interface FamilyMembersCardProps {
  hasFamily: boolean;
  members: FamilyMemberModel[];
  onAdd: () => void;
  onEdit: (member: FamilyMemberModel) => void;
  onRemove: (memberId: string) => Promise<void>;
}

export function FamilyMembersCard({
  hasFamily,
  members,
  onAdd,
  onEdit,
  onRemove,
}: FamilyMembersCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Household Members ({members.length})
            </CardTitle>
            <CardDescription>
              Add parents, school-going children, or elderly relatives so risk rules apply
              sensitive-group protection automatically.
            </CardDescription>
          </div>
          <Button type="button" size="sm" disabled={!hasFamily} onClick={onAdd}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Member
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {!hasFamily ? (
          <Alert variant="neutral">
            Save your Household Profile above first, then add family members here.
          </Alert>
        ) : members.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-zinc-400">
            No family members added yet. Add a school-going child, working parent, or elderly member
            to personalize your Daily Plan.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {members.map((member) => (
              <div
                key={member.memberId}
                className="flex items-start justify-between gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-zinc-950 dark:text-zinc-50">
                      {member.nickname}
                    </p>
                    <Badge variant="default">{ROLE_LABELS[member.role]}</Badge>
                    <Badge variant="outline">{AGE_GROUP_LABELS[member.ageGroup]}</Badge>
                  </div>
                  {member.schedule?.leaveHomeTime || member.schedule?.returnHomeTime ? (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      Schedule: {member.schedule?.leaveHomeTime || '—'} →{' '}
                      {member.schedule?.returnHomeTime || '—'}
                    </p>
                  ) : null}
                  {member.optionalHealthProfile ? (
                    <p className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      Private sensitivity flags active
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Edit ${member.nickname}`}
                    onClick={() => onEdit(member)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${member.nickname}`}
                    onClick={() => void onRemove(member.memberId)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-500 hover:bg-red-100 hover:text-red-700 dark:text-zinc-400 dark:hover:bg-red-950/60 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
