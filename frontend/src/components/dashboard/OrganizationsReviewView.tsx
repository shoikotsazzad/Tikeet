"use client";

import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { apiFetch, resolveImageUrl } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { StatusBadge } from "@/components/StatusBadge";
import { ORGANIZATION_TYPES } from "@/lib/organization-constants";
import type { Organization } from "@/lib/types";

function organizationTypeLabel(value: string) {
  return ORGANIZATION_TYPES.find((t) => t.value === value)?.label ?? value;
}

function VerificationDetails({ org }: { org: Organization }) {
  return (
    <div className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1 text-sm text-muted-foreground sm:grid-cols-2">
      <p>NID: {org.nidNumber}</p>
      {org.tradeLicenseNumber && (
        <p>Trade license: {org.tradeLicenseNumber}</p>
      )}
      <p>Type: {organizationTypeLabel(org.organizationType)}</p>
      <p>
        {org.division}, {org.district}
      </p>
      <p className="sm:col-span-2">{org.address}</p>
      {org.websiteOrFacebook && (
        <a
          href={org.websiteOrFacebook}
          target="_blank"
          rel="noreferrer"
          className="text-primary hover:underline"
        >
          {org.websiteOrFacebook}
        </a>
      )}
      {org.verificationDocuments.length > 0 && (
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          {org.verificationDocuments.map((doc, i) => (
            <a
              key={doc}
              href={resolveImageUrl(doc)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs font-medium text-foreground hover:bg-muted/70"
            >
              <FileText className="size-3.5" />
              Document {i + 1}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export function OrganizationsReviewView({
  canSuspend = false,
}: {
  canSuspend?: boolean;
}) {
  const { toast } = useToast();
  const [orgs, setOrgs] = useState<Organization[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Organization | null>(null);
  const [reason, setReason] = useState("");

  async function load() {
    setOrgs(await apiFetch("/organizations"));
  }

  useEffect(() => {
    load();
  }, []);

  async function approve(org: Organization) {
    setBusyId(org._id);
    try {
      await apiFetch(`/organizations/${org._id}/review`, {
        method: "PATCH",
        body: JSON.stringify({ approve: true }),
      });
      toast({
        title: "Organization approved",
        description: org.name,
        variant: "success",
      });
      await load();
    } catch {
      toast({ title: "Something went wrong", variant: "error" });
    } finally {
      setBusyId(null);
    }
  }

  async function toggleSuspend(org: Organization) {
    const suspended = org.status !== "suspended";
    setBusyId(org._id);
    try {
      await apiFetch(`/organizations/${org._id}/suspend`, {
        method: "PATCH",
        body: JSON.stringify({ suspended }),
      });
      toast({
        title: suspended ? "Organization suspended" : "Organization reactivated",
        description: org.name,
      });
      await load();
    } catch {
      toast({ title: "Something went wrong", variant: "error" });
    } finally {
      setBusyId(null);
    }
  }

  function closeRejectDialog() {
    setRejectTarget(null);
    setReason("");
  }

  async function confirmReject() {
    if (!rejectTarget) return;
    setBusyId(rejectTarget._id);
    try {
      await apiFetch(`/organizations/${rejectTarget._id}/review`, {
        method: "PATCH",
        body: JSON.stringify({ approve: false, reason: reason || undefined }),
      });
      toast({
        title: "Organization rejected",
        description: rejectTarget.name,
      });
      closeRejectDialog();
      await load();
    } catch {
      toast({ title: "Something went wrong", variant: "error" });
    } finally {
      setBusyId(null);
    }
  }

  if (orgs === null) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  }

  const pending = orgs.filter((o) => o.status === "pending_verification");
  const resolved = orgs.filter((o) => o.status !== "pending_verification");

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h2 className="text-lg font-semibold">Pending Verification</h2>
        {pending.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No organizations waiting on review.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {pending.map((org) => (
              <Card key={org._id}>
                <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-medium">{org.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {org.ownerUser.name} ({org.ownerUser.email})
                    </p>
                    {org.description && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {org.description}
                      </p>
                    )}
                    <VerificationDetails org={org} />
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      size="sm"
                      className="rounded-full"
                      disabled={busyId === org._id}
                      onClick={() => approve(org)}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      disabled={busyId === org._id}
                      onClick={() => setRejectTarget(org)}
                    >
                      Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-lg font-semibold">All Organizations</h2>
        <div className="mt-4 flex flex-col gap-2">
          {resolved.map((org) => (
            <Card key={org._id}>
              <CardContent className="flex items-start justify-between gap-3 pt-6">
                <div className="min-w-0">
                  <p className="font-medium">{org.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {org.ownerUser.name}
                  </p>
                  <VerificationDetails org={org} />
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <StatusBadge status={org.status} />
                  {canSuspend &&
                    (org.status === "verified" || org.status === "suspended") && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                        disabled={busyId === org._id}
                        onClick={() => toggleSuspend(org)}
                      >
                        {org.status === "suspended" ? "Reactivate" : "Suspend"}
                      </Button>
                    )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Dialog
        open={!!rejectTarget}
        onOpenChange={(o) => {
          if (!o) closeRejectDialog();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject organization</DialogTitle>
            <DialogDescription>
              {rejectTarget?.name} will be notified. You can add a reason
              (optional).
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex flex-col gap-1.5">
            <Label htmlFor="reject-reason">Rejection reason</Label>
            <Textarea
              id="reject-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" className="rounded-full" />}>
              Cancel
            </DialogClose>
            <Button
              className="rounded-full"
              disabled={busyId === rejectTarget?._id}
              onClick={confirmReject}
            >
              Confirm reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
