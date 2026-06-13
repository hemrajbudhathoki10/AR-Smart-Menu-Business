import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRestaurant } from "@/lib/RestaurantContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "./DashboardLayout";

export function SettingsPage() {
  const { restaurant, refresh, canWrite } = useRestaurant();

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Update your restaurant profile and password."
      />
      <div className="grid gap-6 p-8 lg:grid-cols-2">
        <ProfileForm
          restaurant={restaurant}
          refresh={refresh}
          canWrite={canWrite}
        />
        <PasswordForm />
      </div>
    </div>
  );
}

function ProfileForm({
  restaurant,
  refresh,
  canWrite,
}: {
  restaurant: ReturnType<typeof useRestaurant>["restaurant"];
  refresh: () => Promise<void>;
  canWrite: boolean;
}) {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    const form = new FormData(e.currentTarget);
    const businessName = String(form.get("business_name") ?? "").trim();
    if (!businessName) {
      setMessage({ ok: false, text: "Business name is required." });
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from("restaurants")
      .update({
        business_name: businessName,
        suburb: String(form.get("suburb") ?? "").trim() || null,
        phone: String(form.get("phone") ?? "").trim() || null,
        logo_url: String(form.get("logo_url") ?? "").trim() || null,
      })
      .eq("id", restaurant.id);
    setSaving(false);

    if (error) {
      setMessage({ ok: false, text: error.message });
      return;
    }
    await refresh();
    setMessage({ ok: true, text: "Profile updated." });
  }

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold">Restaurant profile</h2>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <Label htmlFor="business_name">Business name</Label>
          <Input
            id="business_name"
            name="business_name"
            defaultValue={restaurant.business_name}
            disabled={!canWrite}
            required
          />
        </div>
        <div>
          <Label htmlFor="suburb">Suburb</Label>
          <Input
            id="suburb"
            name="suburb"
            defaultValue={restaurant.suburb ?? ""}
            disabled={!canWrite}
          />
        </div>
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={restaurant.phone ?? ""}
            disabled={!canWrite}
          />
        </div>
        <div>
          <Label htmlFor="logo_url">Logo URL</Label>
          <Input
            id="logo_url"
            name="logo_url"
            defaultValue={restaurant.logo_url ?? ""}
            placeholder="https://…"
            disabled={!canWrite}
          />
        </div>

        {message && (
          <p className={message.ok ? "text-sm text-success" : "text-sm text-error"}>
            {message.text}
          </p>
        )}

        <Button type="submit" disabled={saving || !canWrite}>
          {saving ? "Saving…" : "Save profile"}
        </Button>
      </form>
    </Card>
  );
}

function PasswordForm() {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    const form = e.currentTarget;
    const data = new FormData(form);
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirm") ?? "");

    if (password.length < 6) {
      setMessage({ ok: false, text: "Password must be at least 6 characters." });
      return;
    }
    if (password !== confirm) {
      setMessage({ ok: false, text: "Passwords do not match." });
      return;
    }

    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);

    if (error) {
      setMessage({ ok: false, text: error.message });
      return;
    }
    form.reset();
    setMessage({ ok: true, text: "Password updated." });
  }

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold">Change password</h2>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <Label htmlFor="password">New password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
          />
        </div>
        <div>
          <Label htmlFor="confirm">Confirm new password</Label>
          <Input
            id="confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
          />
        </div>

        {message && (
          <p className={message.ok ? "text-sm text-success" : "text-sm text-error"}>
            {message.text}
          </p>
        )}

        <Button type="submit" disabled={saving}>
          {saving ? "Updating…" : "Update password"}
        </Button>
      </form>
    </Card>
  );
}
