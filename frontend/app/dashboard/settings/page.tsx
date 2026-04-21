"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  User, Bell, Shield, Palette, Database,
  Key, Save, Mail, Phone, Building, Clock,
  CheckCircle2, XCircle, Loader2, RefreshCw
} from "lucide-react"
import { getSettings, saveSettings, changePassword, type UserSettings } from "@/lib/api"

type Toast = { id: number; type: "success" | "error"; msg: string }

function ToastBar({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      {toasts.map(t => (
        <div key={t.id}
          className={`flex items-center gap-3 rounded-xl px-4 py-3 shadow-2xl text-sm font-medium text-white transition-all
            ${t.type === "success" ? "bg-emerald-600" : "bg-red-600"}`}>
          {t.type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
          {t.msg}
        </div>
      ))}
    </div>
  )
}

const DEFAULTS: UserSettings = {
  first_name: "", last_name: "", email: "", username: "", is_staff: false,
  phone: "", department: "",
  notif_email: true, notif_push: true, notif_sms: false,
  notif_critical: true, notif_queue: true, notif_staff: false,
  theme: "light", layout: "default",
  timezone: "ist", date_format: "dmy", language: "en",
  refresh_rate: 30, auto_logout: "30",
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<UserSettings>(DEFAULTS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" })
  const [pwSaving, setPwSaving] = useState(false)
  const [username, setUsername] = useState("")

  const toast = useCallback((type: "success" | "error", msg: string) => {
    const id = Date.now()
    setToasts(p => [...p, { id, type, msg }])
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500)
  }, [])

  useEffect(() => {
    const stored = localStorage.getItem("user")
    if (!stored) { setLoading(false); return }
    try {
      const u = JSON.parse(stored)
      const uname = u.username || ""
      setUsername(uname)
      if (!uname) { setLoading(false); return }

      getSettings(uname)
        .then(data => setSettings(data))
        .catch(() => {
          setSettings(prev => ({
            ...prev,
            first_name: u.first_name || "",
            last_name: u.last_name || "",
            email: u.email || "",
            username: uname,
            is_staff: u.is_staff || false,
          }))
        })
        .finally(() => setLoading(false))
    } catch {
      setLoading(false)
    }
  }, [])

  const set = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) =>
    setSettings(prev => ({ ...prev, [key]: value }))

  const save = async (section: string, patch: Partial<UserSettings>) => {
    if (!username) { toast("error", "Not logged in"); return }
    setSaving(section)
    try {
      const updated = await saveSettings({ username, ...patch })
      setSettings(prev => ({ ...prev, ...updated }))
      const stored = localStorage.getItem("user")
      if (stored) {
        const u = JSON.parse(stored)
        localStorage.setItem("user", JSON.stringify({
          ...u,
          first_name: updated.first_name,
          last_name: updated.last_name,
          email: updated.email,
        }))
      }
      toast("success", `${section} saved successfully`)
    } catch (e: any) {
      toast("error", e.message || "Save failed")
    } finally {
      setSaving(null)
    }
  }

  const handleChangePassword = async () => {
    if (!pwForm.current || !pwForm.next || !pwForm.confirm) {
      toast("error", "All password fields are required"); return
    }
    if (pwForm.next !== pwForm.confirm) {
      toast("error", "Passwords do not match"); return
    }
    if (pwForm.next.length < 6) {
      toast("error", "New password must be at least 6 characters"); return
    }
    setPwSaving(true)
    try {
      await changePassword({ username, current_password: pwForm.current, new_password: pwForm.next })
      setPwForm({ current: "", next: "", confirm: "" })
      toast("success", "Password updated successfully")
    } catch (e: any) {
      toast("error", e.message || "Password change failed")
    } finally {
      setPwSaving(false)
    }
  }

  const isSaving = (s: string) => saving === s

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading settings…</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <ToastBar toasts={toasts} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">Manage your account and application preferences</p>
        </div>
        {username && (
          <Badge variant="outline" className="gap-1 px-3 py-1 text-xs">
            <User className="h-3 w-3" /> {username}
          </Badge>
        )}
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:grid-cols-none lg:flex">
          <TabsTrigger value="profile" className="gap-2"><User className="h-4 w-4" /><span className="hidden sm:inline">Profile</span></TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2"><Bell className="h-4 w-4" /><span className="hidden sm:inline">Notifications</span></TabsTrigger>
          <TabsTrigger value="security" className="gap-2"><Shield className="h-4 w-4" /><span className="hidden sm:inline">Security</span></TabsTrigger>
          <TabsTrigger value="appearance" className="gap-2"><Palette className="h-4 w-4" /><span className="hidden sm:inline">Appearance</span></TabsTrigger>
          <TabsTrigger value="system" className="gap-2"><Database className="h-4 w-4" /><span className="hidden sm:inline">System</span></TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your personal and professional details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="h-20 w-20">
                  <AvatarFallback className="text-lg bg-primary/10 text-primary">
                    {settings.first_name?.[0] || "?"}{settings.last_name?.[0] || ""}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-lg">{settings.first_name} {settings.last_name}</p>
                  <p className="text-sm text-muted-foreground">{settings.email}</p>
                  <Badge className="mt-1" variant={settings.is_staff ? "default" : "secondary"}>
                    {settings.is_staff ? "Administrator" : "Staff"}
                  </Badge>
                </div>
              </div>

              <Separator />

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input id="firstName" value={settings.first_name}
                    onChange={e => set("first_name", e.target.value)} placeholder="First Name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input id="lastName" value={settings.last_name}
                    onChange={e => set("last_name", e.target.value)} placeholder="Last Name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input id="email" value={settings.email}
                      onChange={e => set("email", e.target.value)} placeholder="Email" className="pl-10" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input id="phone" value={settings.phone}
                      onChange={e => set("phone", e.target.value)} placeholder="+91 98765 43210" className="pl-10" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Select value={settings.department || "none"}
                      onValueChange={v => set("department", v === "none" ? "" : v)}>
                      <SelectTrigger className="pl-10" id="department"><SelectValue placeholder="Select department" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">— None —</SelectItem>
                        <SelectItem value="Emergency">Emergency</SelectItem>
                        <SelectItem value="Cardiology">Cardiology</SelectItem>
                        <SelectItem value="Neurology">Neurology</SelectItem>
                        <SelectItem value="Pediatrics">Pediatrics</SelectItem>
                        <SelectItem value="Orthopedics">Orthopedics</SelectItem>
                        <SelectItem value="Radiology">Radiology</SelectItem>
                        <SelectItem value="Administration">Administration</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Input id="role" value={settings.is_staff ? "Administrator" : "Staff"} disabled className="bg-muted" />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => save("Profile", {
                  first_name: settings.first_name, last_name: settings.last_name,
                  email: settings.email, phone: settings.phone, department: settings.department,
                })} disabled={isSaving("Profile")}>
                  {isSaving("Profile") ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Save Profile
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Choose how and what you want to be notified about</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Channels</h4>
                {[
                  { key: "notif_email" as const, label: "Email Notifications", desc: "Receive updates via email" },
                  { key: "notif_push" as const, label: "Push Notifications", desc: "Receive push notifications in browser" },
                  { key: "notif_sms" as const, label: "SMS Notifications", desc: "Receive text message alerts" },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <Label>{label}</Label>
                      <p className="text-sm text-muted-foreground">{desc}</p>
                    </div>
                    <Switch checked={settings[key] as boolean} onCheckedChange={v => set(key, v)} />
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Alert Types</h4>
                {[
                  { key: "notif_critical" as const, label: "Critical Patient Alerts", desc: "Urgent patient status changes", badge: true },
                  { key: "notif_queue" as const, label: "Queue Updates", desc: "Patient queue and wait time updates" },
                  { key: "notif_staff" as const, label: "Staff Changes", desc: "Shift changes and assignments" },
                ].map(({ key, label, desc, badge }) => (
                  <div key={key} className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <Label>{label}</Label>
                        {badge && <Badge variant="destructive" className="text-xs">Important</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground">{desc}</p>
                    </div>
                    <Switch checked={settings[key] as boolean} onCheckedChange={v => set(key, v)} />
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <Button onClick={() => save("Notifications", {
                  notif_email: settings.notif_email, notif_push: settings.notif_push,
                  notif_sms: settings.notif_sms, notif_critical: settings.notif_critical,
                  notif_queue: settings.notif_queue, notif_staff: settings.notif_staff,
                })} disabled={isSaving("Notifications")}>
                  {isSaving("Notifications") ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Save Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>Update your account password securely</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current Password</Label>
                <Input id="currentPassword" type="password" value={pwForm.current}
                  onChange={e => setPwForm(p => ({ ...p, current: e.target.value }))}
                  placeholder="Enter current password" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input id="newPassword" type="password" value={pwForm.next}
                  onChange={e => setPwForm(p => ({ ...p, next: e.target.value }))}
                  placeholder="At least 6 characters" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <Input id="confirmPassword" type="password" value={pwForm.confirm}
                  onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))}
                  placeholder="Repeat new password" />
                {pwForm.next && pwForm.confirm && pwForm.next !== pwForm.confirm && (
                  <p className="text-xs text-red-500 flex items-center gap-1"><XCircle className="h-3 w-3" /> Passwords do not match</p>
                )}
                {pwForm.next && pwForm.confirm && pwForm.next === pwForm.confirm && (
                  <p className="text-xs text-emerald-600 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Passwords match</p>
                )}
              </div>
              <div className="flex justify-end pt-2">
                <Button onClick={handleChangePassword} disabled={pwSaving || !username}>
                  {pwSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Key className="mr-2 h-4 w-4" />}
                  Update Password
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Session Info</CardTitle>
              <CardDescription>Your current active session</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Current Session</p>
                    <p className="text-sm text-muted-foreground">Logged in as <span className="font-mono text-primary">{username || "—"}</span></p>
                  </div>
                </div>
                <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30">Active</Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Theme & Layout</CardTitle>
              <CardDescription>Customize the look and feel of your dashboard</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label>Color Theme</Label>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { value: "light", label: "Light", preview: "bg-white border" },
                    { value: "dark", label: "Dark", preview: "bg-zinc-900" },
                    { value: "system", label: "System", preview: "bg-gradient-to-r from-white to-zinc-900" },
                  ].map(t => (
                    <button key={t.value}
                      onClick={() => set("theme", t.value)}
                      className={`rounded-xl border-2 p-4 text-center transition-all hover:scale-105
                        ${settings.theme === t.value ? "border-primary shadow-md" : "border-muted hover:border-primary/50"}`}>
                      <div className={`mb-2 h-8 w-full rounded-lg ${t.preview}`} />
                      <span className="text-sm font-medium">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>Dashboard Layout</Label>
                <Select value={settings.layout} onValueChange={v => set("layout", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default Layout</SelectItem>
                    <SelectItem value="compact">Compact View</SelectItem>
                    <SelectItem value="expanded">Expanded View</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => save("Appearance", { theme: settings.theme, layout: settings.layout })} disabled={isSaving("Appearance")}>
                  {isSaving("Appearance") ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Save Appearance
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>System Configuration</CardTitle>
              <CardDescription>Configure locale, refresh behaviour, and privacy settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Time Zone</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Select value={settings.timezone} onValueChange={v => set("timezone", v)}>
                      <SelectTrigger className="pl-10"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ist">India Standard Time (IST)</SelectItem>
                        <SelectItem value="utc">UTC</SelectItem>
                        <SelectItem value="est">Eastern Time (EST)</SelectItem>
                        <SelectItem value="pst">Pacific Time (PST)</SelectItem>
                        <SelectItem value="gmt">Greenwich Mean Time (GMT)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Date Format</Label>
                  <Select value={settings.date_format} onValueChange={v => set("date_format", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dmy">DD/MM/YYYY</SelectItem>
                      <SelectItem value="mdy">MM/DD/YYYY</SelectItem>
                      <SelectItem value="ymd">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Language</Label>
                  <Select value={settings.language} onValueChange={v => set("language", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="hi">Hindi</SelectItem>
                      <SelectItem value="es">Spanish</SelectItem>
                      <SelectItem value="fr">French</SelectItem>
                      <SelectItem value="de">German</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <RefreshCw className="h-3.5 w-3.5" /> Queue Refresh Rate
                  </Label>
                  <Select value={String(settings.refresh_rate)} onValueChange={v => set("refresh_rate", Number(v))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">Every 10 seconds</SelectItem>
                      <SelectItem value="30">Every 30 seconds</SelectItem>
                      <SelectItem value="60">Every minute</SelectItem>
                      <SelectItem value="300">Every 5 minutes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Privacy &amp; Security</h4>
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <Label>Auto-logout Timer</Label>
                    <p className="text-sm text-muted-foreground">Automatically log out after inactivity</p>
                  </div>
                  <Select value={settings.auto_logout} onValueChange={v => set("auto_logout", v)}>
                    <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="never">Never</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => save("System", {
                  timezone: settings.timezone, date_format: settings.date_format,
                  language: settings.language, refresh_rate: settings.refresh_rate,
                  auto_logout: settings.auto_logout,
                })} disabled={isSaving("System")}>
                  {isSaving("System") ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Save Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
