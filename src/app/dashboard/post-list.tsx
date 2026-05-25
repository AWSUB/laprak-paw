"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Pencil, Trash2, Plus, X } from "lucide-react"

type Post = {
  id: string
  title: string
  content: string
  createdAt: string
  authorName: string
  authorEmail: string
  authorId: string
}

export function PostList({
  initialPosts,
  currentUserId,
}: {
  initialPosts: Post[]
  currentUserId: string | null
}) {
  const router = useRouter()
  const [posts, setPosts] = useState<Post[]>(initialPosts)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [editingPost, setEditingPost] = useState<Post | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)

  async function createPost(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const form = new FormData(e.currentTarget)

    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        content: form.get("content"),
      }),
    })

    if (res.ok) {
      const post = await res.json()
      setPosts([post, ...posts])
      setShowForm(false)
      router.refresh()
    }
    setLoading(false)
  }

  async function updatePost(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!editingPost) return
    setLoading(true)
    const form = new FormData(e.currentTarget)

    const res = await fetch(`/api/posts/${editingPost.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        content: form.get("content"),
      }),
    })

    if (res.ok) {
      const updated = await res.json()
      setPosts(posts.map((p) => (p.id === updated.id ? updated : p)))
      setEditingPost(null)
      router.refresh()
    }
    setLoading(false)
  }

  async function deletePost(id: string) {
    if (!confirm("Are you sure?")) return
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" })
    if (res.ok) {
      setPosts(posts.filter((p) => p.id !== id))
      router.refresh()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-center">
        {!showForm && !editingPost && (
          currentUserId ? (
            <Button onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              New Post
            </Button>
          ) : (
            <Button variant="outline" onClick={() => router.push("/login")}>
              Login to Post
            </Button>
          )
        )}
      </div>

      {(showForm || editingPost) && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">
              {editingPost ? "Edit Postingan" : "Postingan Baru"}
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowForm(false)
                setEditingPost(null)
              }}
            >
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={editingPost ? updatePost : createPost}
              className="space-y-4"
            >
              <Input
                name="title"
                placeholder="Judul"
                defaultValue={editingPost?.title || ""}
                required
              />
              <Textarea
                name="content"
                placeholder="Konten"
                rows={4}
                defaultValue={editingPost?.content || ""}
                required
              />
              <Button type="submit" disabled={loading}>
                {loading
                  ? "Menyimpan..."
                  : editingPost
                    ? "Perbarui"
                    : "Buat"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {selectedPost && !showForm && !editingPost && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">{selectedPost.title}</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedPost(null)}
            >
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-2">
              {new Date(selectedPost.createdAt).toLocaleDateString()}
            </p>
            <p className="whitespace-pre-wrap">{selectedPost.content}</p>
          </CardContent>
        </Card>
      )}

      {posts.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">
          Belum ada postingan. Buat postingan pertamamu!
        </p>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Content</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {posts.map((post) => (
                  <TableRow
                    key={post.id}
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedPost(post)
                      setShowForm(false)
                      setEditingPost(null)
                    }}
                  >
                    <TableCell className="font-medium">
                      {post.title}
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-xs truncate">
                      {post.content}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {post.authorName}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {currentUserId === post.authorId && (
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation()
                              setEditingPost(post)
                              setShowForm(false)
                              setSelectedPost(null)
                            }}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation()
                              deletePost(post.id)
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
