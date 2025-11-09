import { useState } from "react";
import { ReportModal } from "../ReportModal";
import { Button } from "@/components/ui/button";

export default function ReportModalExample() {
  const [open, setOpen] = useState(false);

  return (
    <div className="p-6">
      <Button onClick={() => setOpen(true)} data-testid="button-open-modal">
        Open Report Modal
      </Button>
      <ReportModal open={open} onOpenChange={setOpen} />
    </div>
  );
}
