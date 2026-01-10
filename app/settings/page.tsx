"use client"

import type React from "react"

import { useState } from "react"
import { Shield, Bell, Palette, Wallet, Download, AlertTriangle } from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ZKPBadge } from "@/components/ui/zkp-badge"

export default function SettingsPage() {
  const [notifications, setNotifications] = useState({
    trades: true,
    proposals: true,
    staking: true,
    marketing: false,
  })

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="font-heading text-3xl font-bold mb-1">Settings</h1>
          <p className="text-muted-foreground">Manage your account and preferences</p>
        </div>

        <Tabs defaultValue="identity">
          <TabsList className="bg-muted/30 mb-6">
            <TabsTrigger value="identity" className="gap-2">
              <Shield className="w-4 h-4" />
              ZKP Identity
            </TabsTrigger>
            <TabsTrigger value="wallets" className="gap-2">
              <Wallet className="w-4 h-4" />
              Wallets
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2">
              <Bell className="w-4 h-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="preferences" className="gap-2">
              <Palette className="w-4 h-4" />
              Preferences
            </TabsTrigger>
          </TabsList>

          <TabsContent value="identity" className="space-y-6">
            <Card className="p-6 glass neon-border">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-heading text-xl font-semibold mb-1">ZKP Identity</h2>
                  <p className="text-sm text-muted-foreground">Your zero-knowledge proof identity status</p>
                </div>
                <ZKPBadge verified={true} size="lg" />
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-muted/30">
                  <Label className="text-muted-foreground">ZKP ID</Label>
                  <p className="font-mono text-sm mt-1">zkp_0x7f8e9a2b3c4d5e6f7a8b9c0d1e2f3a4b_verified</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/30">
                  <Label className="text-muted-foreground">Verified Since</Label>
                  <p className="font-mono text-sm mt-1">December 1, 2024</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/30">
                  <Label className="text-muted-foreground">Proof Type</Label>
                  <p className="font-mono text-sm mt-1">zk-SNARK (Groth16)</p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-border">
                <Button variant="outline" className="neon-border gap-2 bg-transparent">
                  <Download className="w-4 h-4" />
                  Backup ZKP Keys
                </Button>
              </div>
            </Card>

            <Card className="p-6 glass border-chart-5/30 bg-chart-5/5">
              <div className="flex items-start gap-4">
                <AlertTriangle className="w-6 h-6 text-chart-5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-chart-5 mb-1">Important Security Notice</h3>
                  <p className="text-sm text-muted-foreground">
                    Your ZKP keys are stored locally and never leave your device. Make sure to backup your keys
                    securely. If you lose access to your keys, you will need to re-verify your identity.
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="wallets" className="space-y-6">
            <Card className="p-6 glass neon-border">
              <h2 className="font-heading text-xl font-semibold mb-6">Connected Wallets</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent" />
                    <div>
                      <p className="font-semibold">MetaMask</p>
                      <p className="text-sm text-muted-foreground font-mono">0x1234...5678</p>
                    </div>
                  </div>
                  <Badge className="bg-secondary/10 text-secondary border-secondary/30">Primary</Badge>
                </div>
              </div>
              <Button variant="outline" className="mt-4 neon-border bg-transparent">
                <Wallet className="w-4 h-4 mr-2" />
                Connect Another Wallet
              </Button>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card className="p-6 glass neon-border">
              <h2 className="font-heading text-xl font-semibold mb-6">Notification Preferences</h2>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Trade Notifications</p>
                    <p className="text-sm text-muted-foreground">Get notified about your trades and orders</p>
                  </div>
                  <Switch
                    checked={notifications.trades}
                    onCheckedChange={(checked) => setNotifications({ ...notifications, trades: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Governance Updates</p>
                    <p className="text-sm text-muted-foreground">New proposals and voting reminders</p>
                  </div>
                  <Switch
                    checked={notifications.proposals}
                    onCheckedChange={(checked) => setNotifications({ ...notifications, proposals: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Staking Rewards</p>
                    <p className="text-sm text-muted-foreground">Notifications about staking rewards</p>
                  </div>
                  <Switch
                    checked={notifications.staking}
                    onCheckedChange={(checked) => setNotifications({ ...notifications, staking: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Marketing & Updates</p>
                    <p className="text-sm text-muted-foreground">Platform news and feature updates</p>
                  </div>
                  <Switch
                    checked={notifications.marketing}
                    onCheckedChange={(checked) => setNotifications({ ...notifications, marketing: checked })}
                  />
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="preferences" className="space-y-6">
            <Card className="p-6 glass neon-border">
              <h2 className="font-heading text-xl font-semibold mb-6">Display Preferences</h2>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Dark Mode</p>
                    <p className="text-sm text-muted-foreground">Always enabled for optimal viewing</p>
                  </div>
                  <Switch checked={true} disabled />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Compact View</p>
                    <p className="text-sm text-muted-foreground">Show more content with less spacing</p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Show Animations</p>
                    <p className="text-sm text-muted-foreground">Enable smooth transitions and effects</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}

function Badge({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${className}`}>
      {children}
    </span>
  )
}
