import { Button } from "@/components/ui/button";
import { GraduationCap, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function LoginWall() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-sm text-center space-y-8"
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-2xl bg-primary flex items-center justify-center shadow-float">
            <GraduationCap className="w-10 h-10 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-800 text-foreground">
              FeeTracker
            </h1>
            <p className="text-muted-foreground mt-1 font-body text-sm">
              Home Coaching Fee Management
            </p>
          </div>
        </div>

        <div className="bg-card rounded-2xl p-6 shadow-card border border-border space-y-4">
          <p className="text-sm text-muted-foreground">
            Track student fees, record payments, and stay on top of pending dues
            — all in one place.
          </p>
          <Button
            onClick={() => login()}
            disabled={isLoggingIn}
            className="w-full h-12 text-base font-semibold"
            data-ocid="login.primary_button"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Connecting...
              </>
            ) : (
              "Login to Continue"
            )}
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          Secured with Internet Identity
        </p>
      </motion.div>
    </div>
  );
}
