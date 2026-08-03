"use client";

import { useEffect, useState } from "react";
import { apiFetch, resolveImageUrl } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { ORGANIZATION_TYPES } from "@/lib/organization-constants";
import type { Organization } from "@/lib/types";
import { FileText } from "lucide-react";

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

export default function AdminOrganizationsPage() {
  const [orgs, setOrgs] = useState<Organization[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setOrgs(await apiFetch("/organizations"));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleReview(id: string, approve: boolean) {
    setBusyId(id);
    try {
      const reason = approve
        ? undefined
        : (window.prompt("Rejection reason (optional):") ?? undefined);
      await apiFetch(`/organizations/${id}/review`, {
        method: "PATCH",
        body: JSON.stringify({ approve, reason }),
      });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  if (orgs === null) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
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
                      onClick={() => handleReview(org._id, true)}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      disabled={busyId === org._id}
                      onClick={() => handleReview(org._id, false)}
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
                <StatusBadge status={org.status} />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
