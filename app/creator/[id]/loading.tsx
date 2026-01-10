import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="min-h-screen bg-background pt-16 lg:pl-64">
      <div className="p-4 md:p-6 lg:p-8 space-y-8">
        {/* Banner */}
        <div className="relative">
          <Skeleton className="h-48 md:h-64 w-full rounded-2xl" />
          <div className="absolute -bottom-16 left-6 flex items-end gap-6">
            <Skeleton className="w-32 h-32 rounded-2xl border-4 border-background" />
          </div>
        </div>

        {/* Profile Info */}
        <div className="pt-12 flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Skeleton className="h-9 w-40" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <Skeleton className="h-16 w-full max-w-xl mb-4" />
            <div className="flex items-center gap-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-10 w-28" />
            <Skeleton className="h-10 w-24" />
          </div>
        </div>

        {/* Scores */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="p-6 glass neon-border">
              <div className="flex items-center gap-4">
                <Skeleton className="w-16 h-16 rounded-full" />
                <div>
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-8 w-12" />
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <Skeleton className="h-10 w-64" />

        {/* Content */}
        <Card className="p-6 glass neon-border">
          <div className="flex items-center justify-between mb-6">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-8 w-28" />
          </div>
          <Skeleton className="h-[300px] w-full rounded-lg" />
        </Card>
      </div>
    </div>
  )
}
