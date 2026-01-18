import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPostSchema, InsertPost } from "@shared/schema";
import { useCreatePost } from "@/hooks/use-posts";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function CreatePost() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const createPostMutation = useCreatePost();

  const form = useForm<InsertPost>({
    resolver: zodResolver(insertPostSchema),
    defaultValues: {
      title: "",
      content: "",
    },
  });

  const onSubmit = async (data: InsertPost) => {
    try {
      await createPostMutation.mutateAsync(data);
      toast({ title: "Post published successfully!" });
      setLocation("/");
    } catch (error) {
      toast({
        title: "Failed to create post",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container max-w-2xl mx-auto px-4 py-8">
        <Link href="/">
          <Button variant="ghost" className="mb-6 pl-0">
            <ArrowLeft className="mr-2 h-4 w-4" /> Cancel
          </Button>
        </Link>

        <Card className="border shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Create a new post</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-semibold">Title</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="What's interesting today?" 
                          className="text-lg py-6"
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Write a clear, descriptive title for your post.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-semibold">Content</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Share your knowledge, ask a question, or start a discussion..."
                          className="min-h-[300px] resize-none font-mono text-sm leading-relaxed"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Markdown is supported. Be kind and respectful.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end pt-4">
                  <Button 
                    type="submit" 
                    size="lg" 
                    className="w-full sm:w-auto font-semibold shadow-lg shadow-primary/25"
                    disabled={createPostMutation.isPending}
                  >
                    {createPostMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Publishing...
                      </>
                    ) : (
                      "Publish Post"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
