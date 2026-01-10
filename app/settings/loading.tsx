import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="min-h-screen bg-background pt-16 lg:pl-64">
      <div className="p-4 md:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div>
            <Skeleton className="h-9 w-28 mb-2" />
            <Skeleton className="h-5 w-56" />
          </div>

          <Skeleton className="h-10 w-96 mb-6" />

          <Card className="p-6 glass neon-border">
            <div className="flex items-center justify-between mb-6">
              <div>
                <Skeleton className="h-6 w-32 mb-2" />
                <Skeleton className="h-4 w-56" />
              </div>
              <Skeleton className="h-8 w-24 rounded-full" />
            </div>

            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full rounded-lg" />
              ))}
            </div>

            <Skeleton className="h-10 w-40 mt-6" />
          </Card>
        </div>
      </div>
    </div>
  )
}
