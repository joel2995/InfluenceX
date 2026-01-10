import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="min-h-screen bg-background pt-16 lg:pl-64">
      <div className="p-4 md:p-6 lg:p-8 space-y-8">
        <div>
          <Skeleton className="h-9 w-32 mb-2" />
          <Skeleton className="h-5 w-56" />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="p-5 glass neon-border">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-8 w-32 mb-1" />
              <Skeleton className="h-4 w-16" />
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-6 glass neon-border">
            <div className="flex items-center justify-between mb-6">
              <Skeleton className="h-6 w-40" />
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-8 w-12" />
                ))}
              </div>
            </div>
            <Skeleton className="h-[300px] w-full rounded-lg" />
          </Card>

          <Card className="p-6 glass neon-border">
            <Skeleton className="h-6 w-32 mb-6" />
            <Skeleton className="w-40 h-40 rounded-full mx-auto mb-6" />
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex justify-between">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card className="p-6 glass neon-border">
          <Skeleton className="h-10 w-64 mb-6" />
          <Skeleton className="h-[300px] w-full rounded-lg" />
        </Card>
      </div>
    </div>
  )
}
