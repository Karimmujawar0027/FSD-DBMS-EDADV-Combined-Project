import { LoadingState } from "@/components/common/LoadingState";

export default function PublicRouteLoading() {
  return (
    <div className="civic-container py-10 sm:py-12">
      <LoadingState rows={4} label="Loading CivicCare view..." />
    </div>
  );
}
