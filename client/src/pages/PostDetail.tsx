import { useRoute, Link } from "wouter";
import { usePost, useCreateComment } from "@/hooks/use-posts";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Send, MessageSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { insertCommentSchema } from "@shared/schema";

export default function PostDetail() {
  const [, params] = useRoute("/post/:id");
  const id = parseInt(params?.id || "0");
  const { data: post, isLoading, error } = usePost(id);
  const { user } = useAuth();
  const createComment = useCreateComment(id);
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(insertCommentSchema),
    defaultValues: {
      content: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof insertCommentSchema>) => {
    if (!user) {
      toast({ title: "Please login to comment", variant: "destructive" });
      return;
    }
    try {
      await createComment.mutateAsync(data);
      form.reset();
      toast({ title: "Comment added" });
    } catch (err) {
      toast({ title: "Failed to add comment", variant: "destructive" });
    }
  };

  const getInitials = (name: string) => name.slice(0, 2).toUpperCase();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container max-w-4xl mx-auto px-4 py-8">
          <Skeleton className="h-8 w-32 mb-8" />
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-6 w-1/2 mb-8" />
          <Skeleton className="h-64 w-full" />
        </main>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container max-w-4xl mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Post not found</h1>
          <Link href="/">
            <Button>Return Home</Button>
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <Link href="/">
          <Button variant="ghost" className="mb-6 pl-0 hover:bg-transparent hover:text-primary transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Feed
          </Button>
        </Link>

        {/* Post Content */}
        <article className="bg-card rounded-2xl p-8 border shadow-sm mb-8">
          <header className="mb-6">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4 text-foreground">
              {post.title}
            </h1>
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 border">
                <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.username}`} />
                <AvatarFallback>{getInitials(post.author.name)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-sm">{post.author.name}</p>
                <p className="text-xs text-muted-foreground">
                  @{post.author.username} • {post.createdAt && formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                </p>
              </div>
            </div>
          </header>
          
          <Separator className="my-6" />
          
          <div className="prose dark:prose-invert max-w-none text-foreground/90 leading-relaxed whitespace-pre-wrap font-sans text-lg">
            {post.content}
          </div>
        </article>

        {/* Comments Section */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Comments ({post.comments?.length || 0})
          </h3>

          {/* Comment Form */}
          {user ? (
            <div className="bg-card rounded-xl p-6 border shadow-sm">
              <div className="flex gap-4">
                <Avatar className="h-8 w-8 hidden sm:block">
                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`} />
                  <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="content"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Textarea 
                                placeholder="What are your thoughts?" 
                                className="resize-none min-h-[100px] bg-background focus:ring-2 focus:ring-primary/10 transition-all"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex justify-end">
                        <Button 
                          type="submit" 
                          disabled={createComment.isPending}
                          className="shadow-md shadow-primary/20"
                        >
                          {createComment.isPending ? "Posting..." : (
                            <>
                              Post Comment <Send className="ml-2 h-3 w-3" />
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-muted/50 rounded-xl p-6 text-center border border-dashed">
              <p className="text-muted-foreground mb-4">Log in to join the conversation.</p>
              <Link href="/login">
                <Button variant="outline">Login to Comment</Button>
              </Link>
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-4">
            {post.comments && post.comments.length > 0 ? (
              post.comments.map((comment: any) => (
                <div key={comment.id} className="bg-card/50 rounded-xl p-5 border">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-8 w-8 mt-1">
                      <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.author.username}`} />
                      <AvatarFallback>{getInitials(comment.author.name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold">{comment.author.name}</p>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-8 italic">No comments yet. Be the first!</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
