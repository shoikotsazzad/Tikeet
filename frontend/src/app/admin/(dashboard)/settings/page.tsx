"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import type { EmailTemplate, Settings } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";

export default function SettingsPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [commissionRatePercent, setCommissionRatePercent] = useState("10");
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch("/settings").then((data: Settings) => {
      setSettings(data);
      setCommissionRatePercent(String(data.commissionRatePercent));
      setTemplates(data.emailTemplates);
    });
  }, []);

  function updateTemplate(index: number, patch: Partial<EmailTemplate>) {
    setTemplates((rows) =>
      rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  }

  function addTemplate() {
    setTemplates((rows) => [...rows, { key: "", subject: "", body: "" }]);
  }

  function removeTemplate(index: number) {
    setTemplates((rows) => rows.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const updated = await apiFetch("/settings", {
        method: "PATCH",
        body: JSON.stringify({
          commissionRatePercent: Number(commissionRatePercent),
          emailTemplates: templates,
        }),
      });
      setSettings(updated);
      toast({ title: "Settings saved", variant: "success" });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  if (settings === null) {
    return (
      <div>
        <h2 className="text-lg font-semibold">Settings</h2>
        <Skeleton className="mt-4 h-64 w-full" />
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-semibold">Platform Settings</h2>
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-8">
        <Card>
          <CardContent className="flex flex-col gap-4 pt-6">
            <h3 className="font-medium">Commission</h3>
            <div className="flex flex-col gap-1.5 sm:max-w-xs">
              <Label htmlFor="commission">Platform commission rate (%)</Label>
              <Input
                id="commission"
                type="number"
                min={0}
                max={100}
                required
                value={commissionRatePercent}
                onChange={(e) => setCommissionRatePercent(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-medium">Email Templates</h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={addTemplate}
            >
              <Plus /> Add template
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Stored for future use — outgoing email isn&apos;t configured yet.
          </p>
          <div className="mt-4 flex flex-col gap-3">
            {templates.map((template, index) => (
              <Card key={index}>
                <CardContent className="flex flex-col gap-3 pt-6">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <Label className="text-xs">Key</Label>
                      <Input
                        required
                        placeholder="e.g. order_verified"
                        value={template.key}
                        onChange={(e) =>
                          updateTemplate(index, { key: e.target.value })
                        }
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="mt-5"
                      onClick={() => removeTemplate(index)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <div>
                    <Label className="text-xs">Subject</Label>
                    <Input
                      required
                      value={template.subject}
                      onChange={(e) =>
                        updateTemplate(index, { subject: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Body</Label>
                    <Textarea
                      required
                      rows={3}
                      value={template.body}
                      onChange={(e) =>
                        updateTemplate(index, { body: e.target.value })
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={saving} className="h-10 w-fit rounded-full px-8">
          {saving ? "Saving…" : "Save settings"}
        </Button>
      </form>
    </div>
  );
}
