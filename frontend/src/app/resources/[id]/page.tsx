import { Suspense } from "react";
import EquipmentDetailsClient from "@/components/equipment/EquipmentDetailsClient";
import LoadingSpinner from "@/components/common/LoadingSpinner";

export default function EquipmentDetailsPage() {
  return (
    <Suspense
      fallback={
        <LoadingSpinner
          fullScreen
          text="Loading equipment details..."
        />
      }
    >
      <EquipmentDetailsClient />
    </Suspense>
  );
}
