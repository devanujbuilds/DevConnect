import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import { MessageSquare, Heart, Share2, MoreHorizontal, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { useDeletePost } from "@/hooks/use-posts";
import { useToast } from "@/hooks/use-toast";

type PostCardProps = {
  post: {
    id: number;
    title: string;
    content: string;
    createdAt: string | Date | null;
    author: {
      username: string;
      name: string;
    };
    // Include minimal comment data if available in list view, or pass count
    comments?: any[];
  };
};

export function PostCard({ post }: PostCardProps) {
  const { user } = useAuth();
  const deleteMutation = useDeletePost();
  const { toast } = useToast();

  const isAuthor = user?.username === post.author.username;

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation if wrapped in Link
    if (confirm("Are you sure you want to delete this post?")) {
      try {
        await deleteMutation.mutateAsync(post.id);
        toast({ title: "Post deleted" });
      } catch (error) {
        toast({ title: "Error deleting post", variant: "destructive" });
      }
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Card className="card-hover border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
      <Link href={`/post/${post.id}`} className="block h-full cursor-pointer">
        <CardHeader className="flex flex-row items-start space-y-0 pb-2">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 border border-border/50">
              <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.username}`} />
              <AvatarFallback>{getInitials(post.author.name)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-semibold leading-none">{post.author.name}</p>
              <p className="text-xs text-muted-foreground mt-1">
                @{post.author.username} • {post.createdAt && formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>
          
          {isAuthor && (
            <div className="ml-auto" onClick={(e) => e.stopPropagation()}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Post
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </CardHeader>
        
        <CardContent className="pb-2">
          <h3 className="text-xl font-bold mb-2 text-foreground group-hover:text-primary transition-colors">
            {post.title}
          </h3>
          <p className="text-muted-foreground line-clamp-3 leading-relaxed">
            {post.content}
          </p>
        </CardContent>
        
        <CardFooter className="pt-2 pb-4 text-muted-foreground">
          <Button variant="ghost" size="sm" className="gap-2 px-2 hover:text-primary">
            <MessageSquare className="h-4 w-4" />
            <span className="text-xs font-medium">Comments</span>
          </Button>
          <Button variant="ghost" size="sm" className="gap-2 px-2 hover:text-red-500 ml-2">
            <Heart className="h-4 w-4" />
            <span className="text-xs font-medium">Like</span>
          </Button>
          <Button variant="ghost" size="sm" className="gap-2 px-2 ml-auto hover:text-blue-500">
            <Share2 className="h-4 w-4" />
          </Button>
        </CardFooter>
      </Link>
    </Card>
  );
}
