import { usePosts } from "@/hooks/use-posts";
import { PostCard } from "@/components/PostCard";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PlusCircle, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";

export default function Feed() {
  const { data: posts, isLoading, error } = usePosts();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Feed Column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold tracking-tight">Community Feed</h1>
              {user && (
                <Link href="/create-post" className="lg:hidden">
                  <Button size="sm" className="gap-2">
                    <PlusCircle className="h-4 w-4" /> New Post
                  </Button>
                </Link>
              )}
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-6 rounded-xl border bg-card space-y-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-12 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-200 dark:border-red-900">
                <p className="text-red-600 dark:text-red-400 font-medium">Failed to load posts</p>
                <Button variant="link" onClick={() => window.location.reload()}>Try again</Button>
              </div>
            ) : posts?.length === 0 ? (
              <div className="text-center py-16 bg-card rounded-xl border border-dashed">
                <div className="mx-auto h-12 w-12 text-muted-foreground mb-4">
                  <PlusCircle className="h-full w-full" />
                </div>
                <h3 className="text-lg font-medium">No posts yet</h3>
                <p className="text-muted-foreground mb-6">Be the first to share something with the community!</p>
                <Link href="/create-post">
                  <Button>Create Post</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {posts?.map((post: any) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="hidden lg:block lg:col-span-4 space-y-6">
            <div className="sticky top-24 space-y-6">
              {/* Trending / Welcome Card */}
              <div className="bg-card rounded-xl p-6 border shadow-sm">
                <h2 className="font-bold text-lg mb-4">Welcome to DevConnect</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  The premier community for developers to share knowledge, ask questions, and connect.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm p-2 bg-muted/50 rounded-lg">
                    <span>Total Members</span>
                    <span className="font-mono font-bold">1,240</span>
                  </div>
                  <div className="flex items-center justify-between text-sm p-2 bg-muted/50 rounded-lg">
                    <span>Active Posts</span>
                    <span className="font-mono font-bold">856</span>
                  </div>
                </div>
              </div>

              {/* Tags / Topics (Static for now) */}
              <div className="bg-card rounded-xl p-6 border shadow-sm">
                <h2 className="font-bold text-lg mb-4">Popular Topics</h2>
                <div className="flex flex-wrap gap-2">
                  {["javascript", "react", "webdev", "career", "rust", "backend"].map(tag => (
                    <span key={tag} className="px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-medium cursor-pointer hover:bg-primary/10 hover:text-primary transition-colors">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
              
              <footer className="text-xs text-muted-foreground text-center">
                © 2024 DevConnect. Open Source Community.
              </footer>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
