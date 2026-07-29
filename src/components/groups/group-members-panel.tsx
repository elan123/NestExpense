"use client";

import { useState, useTransition } from "react";
import { UserPlus, X, Mail } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getInitials, formatDate } from "@/lib/utils";
import { addGroupMember, removeGroupMember } from "@/actions/group";
import { sendInvite } from "@/actions/invite";

interface GroupMember {
  id: string;
  userId: string;
  joinedAt: string;
  user: { id: string; name: string | null; email: string | null; image: string | null };
}

interface HouseholdMember {
  userId: string;
  user: { id: string; name: string | null; email: string | null; image: string | null };
}

interface Props {
  groupId: string;
  groupCreatorId: string;
  members: GroupMember[];
  householdMembers: HouseholdMember[];
  currentUserId: string;
  isHouseholdOwner: boolean;
}

export function GroupMembersPanel({
  groupId,
  groupCreatorId,
  members,
  householdMembers,
  currentUserId,
  isHouseholdOwner,
}: Props) {
  const [pending, startTransition] = useTransition();
  const [selectedUserId, setSelectedUserId] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");

  const canManage = groupCreatorId === currentUserId || isHouseholdOwner;
  const memberUserIds = new Set(members.map((m) => m.userId));
  const addableMembers = householdMembers.filter((hm) => !memberUserIds.has(hm.userId));

  function handleAdd() {
    if (!selectedUserId) return;
    startTransition(async () => {
      const r = await addGroupMember(groupId, selectedUserId);
      if (r.success) {
        toast.success("Member added");
        setSelectedUserId("");
      } else {
        toast.error(r.error);
      }
    });
  }

  function handleRemove(userId: string, name: string) {
    if (!confirm(`Remove ${name} from this group?`)) return;
    startTransition(async () => {
      const r = await removeGroupMember(groupId, userId);
      if (r.success) toast.success("Member removed");
      else toast.error(r.error);
    });
  }

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    startTransition(async () => {
      const r = await sendInvite({ email: inviteEmail.trim() });
      if (r.success) {
        toast.success(`Household invite sent to ${inviteEmail}. Once they join, you can add them to this group.`);
        setInviteEmail("");
      } else {
        toast.error(r.error);
      }
    });
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Members ({members.length})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2">
          {members.map((m) => (
            <li key={m.id} className="flex items-center gap-3">
              <Avatar className="size-8">
                {m.user.image && <AvatarImage src={m.user.image} alt="" />}
                <AvatarFallback className="text-xs">{getInitials(m.user.name)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {m.user.name ?? m.user.email}
                  {m.userId === currentUserId && (
                    <span className="text-muted-foreground font-normal"> (you)</span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">
                  joined {formatDate(m.joinedAt, "MMM d")}
                </p>
              </div>
              {canManage && m.userId !== currentUserId && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 hover:text-destructive"
                  disabled={pending}
                  onClick={() => handleRemove(m.userId, m.user.name ?? "this member")}
                >
                  <X className="size-3.5" />
                </Button>
              )}
            </li>
          ))}
        </ul>

        {canManage && (
          <>
            {addableMembers.length > 0 && (
              <div className="space-y-2 pt-2 border-t">
                <Label className="text-xs text-muted-foreground flex items-center gap-1">
                  <UserPlus className="size-3" /> Add household member
                </Label>
                <div className="flex gap-2">
                  <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                    <SelectTrigger className="flex-1 h-8 text-sm">
                      <SelectValue placeholder="Select member…" />
                    </SelectTrigger>
                    <SelectContent>
                      {addableMembers.map((hm) => (
                        <SelectItem key={hm.userId} value={hm.userId}>
                          <div className="flex items-center gap-2">
                            <Avatar className="size-5">
                              {hm.user.image && <AvatarImage src={hm.user.image} alt="" />}
                              <AvatarFallback className="text-[10px]">{getInitials(hm.user.name)}</AvatarFallback>
                            </Avatar>
                            {hm.user.name ?? hm.user.email}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    size="sm"
                    className="h-8"
                    disabled={!selectedUserId || pending}
                    onClick={handleAdd}
                  >
                    Add
                  </Button>
                </div>
              </div>
            )}

            <div className="space-y-2 pt-2 border-t">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <Mail className="size-3" /> Invite someone not in household
              </Label>
              <form onSubmit={handleInvite} className="flex gap-2">
                <Input
                  type="email"
                  placeholder="email@example.com"
                  className="flex-1 h-8 text-sm"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
                <Button type="submit" size="sm" className="h-8" disabled={pending}>
                  Invite
                </Button>
              </form>
              <p className="text-xs text-muted-foreground">
                They&apos;ll receive a household invite. Once they join, add them to this group.
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
