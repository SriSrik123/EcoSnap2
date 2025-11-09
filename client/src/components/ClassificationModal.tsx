import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Leaf, Droplet } from "lucide-react";

interface ClassificationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectClassification: (classification: "pollution" | "plant") => void;
}

export function ClassificationModal({ open, onOpenChange, onSelectClassification }: ClassificationModalProps) {
  const handleSelection = (classification: "pollution" | "plant") => {
    onSelectClassification(classification);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="modal-classification">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">What did you find?</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <p className="text-muted-foreground text-center">
            Select the type of environmental report you want to create
          </p>

          <div className="grid grid-cols-2 gap-4">
            <Button
              variant="outline"
              className="h-32 flex-col gap-3 border-2 border-green-600 text-green-600 hover:bg-green-50 dark:hover:bg-green-950 hover:border-green-700"
              onClick={() => handleSelection("plant")}
              data-testid="button-select-plant"
            >
              <Leaf className="w-12 h-12" />
              <span className="text-lg font-semibold">Plant</span>
            </Button>

            <Button
              variant="outline"
              className="h-32 flex-col gap-3 border-2 border-slate-600 text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-900 hover:border-slate-700"
              onClick={() => handleSelection("pollution")}
              data-testid="button-select-pollution"
            >
              <Droplet className="w-12 h-12" />
              <span className="text-lg font-semibold">Pollution</span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
