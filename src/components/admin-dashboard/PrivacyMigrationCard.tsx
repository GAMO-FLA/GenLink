import { useState } from "react";
import { httpsCallable } from "firebase/functions";
import { ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { functions } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";

interface MigrationResult {
  dryRun: boolean;
  scanned: number;
  profilesCleaned: number;
  phonesMoved: number;
}

/**
 * Runs the one-off profile privacy migration: removes email/phone from public profiles
 * (moving phone to the private users doc). Dry run first, then apply.
 */
export function PrivacyMigrationCard() {
  const { actualTheme } = useTheme();
  const [running, setRunning] = useState<"dry" | "apply" | null>(null);
  const [result, setResult] = useState<MigrationResult | null>(null);

  const run = async (dryRun: boolean) => {
    setRunning(dryRun ? "dry" : "apply");
    try {
      const migrate = httpsCallable(functions, "maintenance");
      const response = await migrate({ action: "migrateProfilePrivacy", dryRun });
      const data = response.data as MigrationResult;
      setResult(data);
      toast.success(dryRun ? "Dry run finished" : "Profiles cleaned");
    } catch (error) {
      console.error("Privacy migration failed:", error);
      toast.error("Migration failed. Check the function logs.");
    } finally {
      setRunning(null);
    }
  };

  return (
    <Card className={cn(actualTheme === "dark" ? "bg-slate-900 border-slate-800" : "bg-white")}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-500" />
          Profile privacy migration
        </CardTitle>
        <CardDescription className={actualTheme === "dark" ? "text-slate-400" : "text-slate-600"}>
          Removes email and phone from public profiles and moves phone numbers to each user's private
          account record. Run a dry run first, then apply. Safe to run more than once. Deploy the updated
          Firestore rules only after applying.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="outline" disabled={running !== null} onClick={() => run(true)}>
            {running === "dry" && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Dry run
          </Button>
          <Button disabled={running !== null || !result?.dryRun} onClick={() => run(false)}>
            {running === "apply" && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Apply migration
          </Button>
        </div>
        {result && (
          <p className={cn("text-sm", actualTheme === "dark" ? "text-slate-300" : "text-slate-700")}>
            {result.dryRun ? "Would clean" : "Cleaned"} {result.profilesCleaned} of {result.scanned} profiles,{" "}
            {result.dryRun ? "would move" : "moved"} {result.phonesMoved} phone numbers.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
