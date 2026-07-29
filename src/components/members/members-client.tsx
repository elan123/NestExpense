"use client";

import { useState, useTransition } from "react";
import { Mail, X, Crown, User } from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate, getInitials } from "@/lib/utils";
import { sendInvite, revokeInvite } from "@/actions/invite";
import { removeMember } from "@/actions/member";

interface Member {
  id: string;
  role: "OWNER" | "MEMBER";
  joinedAt: string;
  user: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
  };
}

interface Invitation {
  id: string;
  email: string;
  expiresAt: string;
}

interface Props {
  members: Member[];
  invitations: Invitation[];
  isOwner: boolean;
  currentUserId: string;
}

export function MembersClient({
  members,
  invitations,
  isOwner,
  currentUserId,
}: Props) {
  const [email, setEmail] = useState("");
  const [pending, startTransition] = useTransition();

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    startTransition(async () => {
      const r = await sendInvite({ email: email.trim() });
      if (r.success) {
        toast.success(`Invite sent to ${email}`);
        setEmail("");
      } else {
        toast.error(r.error);
      }
    });
  }

  function handleRevoke(id: string) {
    startTransition(async () => {
      const r = await revokeInvite(id);
      if (r.success) toast.success("Invitation revoked");
      else toast.error(r.error);
    });
  }

  function handleRemove(id: string, name: string) {
    if (!confirm(`Remove ${name} from this household?`)) return;
    startTransition(async () => {
      const r = await removeMember(id);
      if (r.success) toast.success("Member removed");
      else toast.error(r.error);
    });
  }

  return (
    <>
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Members</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage who has access to your household
        </p>
      </div>

      {isOwner && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Invite a member</CardTitle>
            <CardDescription>
              They&apos;ll get an email with a link to join.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleInvite} className="flex gap-2">
              <div className="flex-1 space-y-1">
                <Label htmlFor="email" className="sr-only">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="member@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" disabled={pending}>
                <Mail className="size-4" />
                Send Invite
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Members ({members.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ul className="divide-y">
            {members.map((m) => (
              <li
                key={m.id}
                className="flex items-center gap-3 px-6 py-3"
              >
                <Avatar>
                  {m.user.image && <AvatarImage src={m.user.image} alt="" />}
                  <AvatarFallback>{getInitials(m.user.name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">
                    {m.user.name}
                    {m.user.id === currentUserId && (
                      <span className="text-muted-foreground text-xs font-normal">
                        {" "}
                        (you)
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {m.user.email}
                  </p>
                </div>
                <Badge variant={m.role === "OWNER" ? "default" : "secondary"}>
                  {m.role === "OWNER" ? (
                    <Crown className="size-3 mr-1" />
                  ) : (
                    <User className="size-3 mr-1" />
                  )}
                  {m.role}
                </Badge>
                <span className="hidden md:block text-xs text-muted-foreground">
                  joined {formatDate(m.joinedAt)}
                </span>
                {isOwner && m.user.id !== currentUserId && m.role !== "OWNER" && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 hover:text-destructive"
                    disabled={pending}
                    onClick={() =>
                      handleRemove(m.id, m.user.name || "this member")
                    }
                  >
                    <X className="size-4" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {invitations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Pending Invitations ({invitations.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y">
              {invitations.map((inv) => (
                <li
                  key={inv.id}
                  className="flex items-center gap-3 px-6 py-3"
                >
                  <div className="size-10 rounded-full bg-muted flex items-center justify-center">
                    <Mail className="size-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{inv.email}</p>
                    <p className="text-xs text-muted-foreground">
                      expires {formatDate(inv.expiresAt)}
                    </p>
                  </div>
                  <Badge variant="outline">Pending</Badge>
                  {isOwner && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={pending}
                      onClick={() => handleRevoke(inv.id)}
                    >
                      Revoke
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </>
  );
}
