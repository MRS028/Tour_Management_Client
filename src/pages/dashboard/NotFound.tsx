import { Link } from "react-router";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/dashboard/empty-state";

/** Shown for unknown /admin/* routes. */
export default function NotFound() {
  return (
    <EmptyState
      icon={Compass}
      className="py-24"
      title="This page went off the map"
      description="The page you are looking for does not exist or has moved."
      action={
        <Button asChild>
          <Link to="/admin">Back to overview</Link>
        </Button>
      }
    />
  );
}
