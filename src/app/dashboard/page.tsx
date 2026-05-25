import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { PostList } from "./post-list"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const session = await auth()
  const currentUserId = session?.user?.id ?? null

  const raw = await prisma.post.findMany({
    include: { author: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  })

  const posts = raw.map((p) => ({
    ...p,
    authorName: p.author.name,
    authorEmail: p.author.email,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }))

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-center">Dashboard</h1>
      <PostList initialPosts={posts} currentUserId={currentUserId} />
    </div>
  )
}
