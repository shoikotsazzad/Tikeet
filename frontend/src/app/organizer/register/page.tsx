"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ORGANIZATION_TYPES, BD_DIVISIONS } from "@/lib/organization-constants";

export default function OrganizerRegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [organizationDescription, setOrganizationDescription] = useState("");
  const [nidNumber, setNidNumber] = useState("");
  const [tradeLicenseNumber, setTradeLicenseNumber] = useState("");
  const [organizationType, setOrganizationType] = useState("");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [websiteOrFacebook, setWebsiteOrFacebook] = useState("");
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!organizationType) {
      setError("Please select an organization type.");
      return;
    }
    if (!division) {
      setError("Please select a division.");
      return;
    }
    if (!documentFile) {
      setError("Please attach a verification document (NID or trade license).");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      if (phone) formData.append("phone", phone);
      formData.append("password", password);
      formData.append("organizationName", organizationName);
      if (organizationDescription)
        formData.append("organizationDescription", organizationDescription);
      formData.append("nidNumber", nidNumber);
      if (tradeLicenseNumber)
        formData.append("tradeLicenseNumber", tradeLicenseNumber);
      formData.append("organizationType", organizationType);
      formData.append("division", division);
      formData.append("district", district);
      formData.append("address", address);
      if (websiteOrFacebook)
        formData.append("websiteOrFacebook", websiteOrFacebook);
      formData.append("document", documentFile);

      await apiFetch("/auth/organizer-register", {
        method: "POST",
        body: formData,
      });
      router.push("/organizer/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-6 py-16">
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        Register as an Organizer
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Submit your details for review — you can create events once your
        organization is verified.
      </p>
      <Card className="mt-6">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="name">Your name</Label>
                <Input
                  id="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="phone">Phone (optional)</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="organizationName">Organization name</Label>
              <Input
                id="organizationName"
                required
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="organizationDescription">
                What does your organization do? (optional)
              </Label>
              <Textarea
                id="organizationDescription"
                rows={3}
                value={organizationDescription}
                onChange={(e) => setOrganizationDescription(e.target.value)}
              />
            </div>

            <div className="mt-2 border-t border-border pt-4">
              <p className="text-sm font-medium">Verification details</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Required for us to review and approve your organization.
              </p>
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
                <Select
                  value={division}
                  onValueChange={(v) => setDivision(v ?? "")}
                >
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
                placeholder="https://facebook.com/yourpage"
                value={websiteOrFacebook}
                onChange={(e) => setWebsiteOrFacebook(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="document">
                Verification document (NID or trade license copy)
              </Label>
              <input
                id="document"
                type="file"
                required
                accept="image/*,application/pdf"
                onChange={(e) => setDocumentFile(e.target.files?.[0] ?? null)}
                className="rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-sm file:font-medium hover:file:bg-muted/70"
              />
              <p className="text-xs text-muted-foreground">
                Accepted formats: image or PDF, up to 5MB.
              </p>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button
              type="submit"
              disabled={loading}
              className="mt-2 h-10 rounded-full"
            >
              {loading ? "Submitting…" : "Submit for review"}
            </Button>
          </form>
        </CardContent>
      </Card>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link href="/organizer/login" className="font-medium text-primary hover:underline">
          Log in
        </Link>
      </p>
    </main>
  );
}
