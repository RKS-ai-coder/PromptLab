import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";

export default function AuthCard() {
  const [activeTab, setActiveTab] = useState("login");

  return (
    <Card className="w-full max-w-[420px] shadow-2xl border-border/80 bg-card/95 backdrop-blur-md transition-all">
      <CardHeader className="text-center pb-4 pt-6">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground font-bold text-xl shadow-md ring-1 ring-primary/20">
          PL
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
          PromptLab
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          Prompt Management & LLM Evaluation Platform
        </CardDescription>
      </CardHeader>

      <CardContent className="px-6 pb-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-2 w-full h-10 p-1 bg-muted/80 rounded-lg">
            <TabsTrigger value="login" className="h-full text-xs sm:text-sm font-medium">
              Sign In
            </TabsTrigger>
            <TabsTrigger value="signup" className="h-full text-xs sm:text-sm font-medium">
              Sign Up
            </TabsTrigger>
          </TabsList>

          {/* Consistent container height to prevent layout shift between tabs */}
          <div className="mt-4 min-h-[360px] flex flex-col">
            <TabsContent value="login" className="flex-1 flex flex-col m-0 outline-none">
              <LoginForm />
            </TabsContent>

            <TabsContent value="signup" className="flex-1 flex flex-col m-0 outline-none">
              <SignupForm onSuccess={() => setActiveTab("login")} />
            </TabsContent>
          </div>
        </Tabs>
      </CardContent>
    </Card>
  );
}