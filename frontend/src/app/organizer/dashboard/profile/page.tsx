"use client";

import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import type { Organization } from "@/lib/types";
import { ORGANIZATION_TYPES, BD_DIVISIONS } from "@/lib/organization-constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/StatusBadge";
import { useToast } from "@/components/ui/toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function OrganizerProfilePage() {
  const { toast } = useToast();
  const [org, setOrg] = useState<Organization | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [nidNumber, setNidNumber] = useState("");
  const [tradeLicenseNumber, setTradeLicenseNumber] = useState("");
  const [organizationType, setOrganizationType] = useState("");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [websiteOrFacebook, setWebsiteOrFacebook] = useState("");

  useEffect(() => {
    apiFetch("/organizations/mine").then((data: Organization) => {
      setOrg(data);
      setName(data.name);
      setDescription(data.description ?? "");
      setNidNumber(data.nidNumber);
      setTradeLicenseNumber(data.tradeLicenseNumber ?? "");
      setOrganizationType(data.organizationType);
      setDivision(data.division);
      setDistrict(data.district);
      setAddress(data.address);
      setWebsiteOrFacebook(data.websiteOrFacebook ?? "");
    });
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const updated = await apiFetch("/organizations/mine", {
        method: "PATCH",
        body: JSON.stringify({
          name,
          description: description || undefined,
          nidNumber,
          tradeLicenseNumber: tradeLicenseNumber || undefined,
          organizationType,
          division,
          district,
          address,
          websiteOrFacebook: websiteOrFacebook || undefined,
        }),
      });
      setOrg(updated);
      toast({
        title: "Profile updated",
        description:
          updated.status === "pending_verification"
            ? "Your organization is back in review after this change."
            : undefined,
        variant: "success",
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  if (org === null) {
    return (
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Organization Profile
        </h1>
        <Skeleton className="mt-6 h-96 w-full" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Organization Profile
        </h1>
        <StatusBadge status={org.status} />
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Editing your profile while verified sends it back for a quick
        re-review.
      </p>

      <Card className="mt-6">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Organization name</Label>
              <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="nidNumber">NID number</Label>
                <Input
                  id="nidNumber"
                  required
                  value={nidNumber}
                  onChange={(e) => setNidNumber(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="tradeLicenseNumber">
                  Trade license number (optional)
                </Label>
                <Input
                  id="tradeLicenseNumber"
                  value={tradeLicenseNumber}
                  onChange={(e) => setTradeLicenseNumber(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="organizationType">Organization type</Label>
              <Select
                value={organizationType}
                onValueChange={(v) => setOrganizationType(v ?? "")}
              >
                <SelectTrigger id="organizationType" className="w-full">
                  <SelectValue placeholder="Select a type" />
                </SelectTrigger>
                <SelectContent>
                  {ORGANIZATION_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="division">Division</Label>
                <Select value={division} onValueChange={(v) => setDivision(v ?? "")}>
                  <SelectTrigger id="division" className="w-full">
                    <SelectValue placeholder="Select a division" />
                  </SelectTrigger>
                  <SelectContent>
                    {BD_DIVISIONS.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="district">District</Label>
                <Input
                  id="district"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="websiteOrFacebook">
                Facebook page / website (optional)
              </Label>
              <Input
                id="websiteOrFacebook"
                type="url"
                value={websiteOrFacebook}
                onChange={(e) => setWebsiteOrFacebook(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button
              type="submit"
              disabled={saving}
              className="mt-2 h-10 w-fit rounded-full px-8"
            >
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
