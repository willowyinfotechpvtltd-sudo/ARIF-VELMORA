"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { loginSchema } from "@/schema/user-schema";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginData } from "@/types/auth";
import { IconLogout } from "@tabler/icons-react";
import Link from "next/link"; // ✅ added
import { syncLocalCartToBackend } from "@/lib/local-cart";
import { toast } from "sonner";
import { useWishlist } from "@/context/cartContext";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();
  const [isExecuting, setIsExecuting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {updateWishlistCount} = useWishlist();


  const form = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginData) => {
    setIsExecuting(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        setErrorMessage(result.error || "Login failed");
      } else {
        toast.success("Login successful");
        localStorage.setItem('user', JSON.stringify(result.user));
        await updateWishlistCount();
        await syncLocalCartToBackend();
        router.replace("/");
      }
    } catch (error) {
      console.error("Login error:", error);
      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="text-center space-y-2">
          <div className="flex justify-center">
            <IconLogout />
          </div>
          <CardTitle className="font-sans font-medium">Login to your account</CardTitle>
          <CardDescription>
            Enter your email and password to login
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="flex flex-col gap-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Email</FormLabel>
                      <FormControl>
                        <Input
                          className="bg-white"
                          placeholder="m@example.com"
                          type="email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel className="text-white">Password</FormLabel>
                      </div>
                      <FormControl>
                        <Input
                          className="bg-white"
                          type="password"
                          {...field}
                          placeholder="password"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {errorMessage && (
                  <div className="text-sm font-medium text-red-500">
                    {errorMessage}
                  </div>
                )}
                <Button type="submit" className="w-full" disabled={isExecuting}>
                  {isExecuting ? (
                    <Loader2 className="animate-spin size-4" />
                  ) : (
                    "Login"
                  )}
                </Button>
                <hr className="my-4" />
                {/* ✅ Sign Up link added here */}
                <p className="text-sm text-center text-gray-600">
                  Don’t have an account?{" "}
                  <Link href="/sign-up" className="text-blue-600 hover:underline">
                    Sign Up
                  </Link>
                </p>
                {/* ✅ Go Home link added here */}
                <p className="text-sm text-center text-gray-600">
                  <Link href="/" className="text-blue-600 hover:underline">
                    Go Home
                  </Link>
                </p>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}