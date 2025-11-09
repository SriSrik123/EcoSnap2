import { useState } from "react";
import { Camera, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { submitVerification } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { ObjectUploader } from "@/components/ObjectUploader";
import { auth, storage } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

interface VerificationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reportId: string;
  reportTitle: string;
  reportDescription: string;
  reportImageUrl?: string;
}

export function VerificationModal({ 
  open, 
  onOpenChange, 
  reportId, 
  reportTitle, 
  reportDescription,
  reportImageUrl 
}: VerificationModalProps) {
  const { user } = useFirebaseAuth();
  const { toast } = useToast();
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [comment, setComment] = useState("");
  const [verificationChoice, setVerificationChoice] = useState<"confirm" | "dispute" | null>(null);

  const handleGetUploadParameters = async () => {
    if (!auth.currentUser) {
      toast({
        title: "Authentication required",
        description: "Please log in to upload verification photos.",
        variant: "destructive"
      });
      throw new Error("No authentication token available");
    }

    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 15);
    const storageRef = ref(storage, `verifications/${auth.currentUser.uid}/${timestamp}-${randomId}`);
    
    return {
      method: "PUT" as const,
      url: storageRef.fullPath
    };
  };

  const handleUploadSuccess = async (result: { successful: { uploadURL: string }[] }) => {
    if (!result.successful || result.successful.length === 0) {
      throw new Error("Upload failed - no result received");
    }

    const file = result.successful[0];
    const storageRef = ref(storage, file.uploadURL);
    
    try {
      const downloadURL = await getDownloadURL(storageRef);
      setUploadedImage(downloadURL);
      
      toast({
        title: "Photo uploaded",
        description: "Your verification photo has been uploaded successfully."
      });
    } catch (error) {
      console.error("Error getting download URL:", error);
      toast({
        title: "Upload warning",
        description: "Photo uploaded but URL retrieval failed. Photo may not be accessible later.",
        variant: "destructive"
      });
    }
  };

  const handleSubmit = async (isPositive: boolean) => {
    if (!user || !uploadedImage) {
      toast({
        title: "Missing information",
        description: "Please upload a verification photo before submitting.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await submitVerification(
        reportId,
        user.uid,
        isPositive,
        uploadedImage,
        comment
      );

      toast({
        title: "Verification submitted",
        description: `You ${isPositive ? 'confirmed' : 'disputed'} this report.`
      });

      // Reset form
      setUploadedImage(null);
      setComment("");
      setVerificationChoice(null);
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      
      onOpenChange(false);
    } catch (error) {
      console.error("Error submitting verification:", error);
      toast({
        title: "Error",
        description: "Failed to submit verification. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="verification-modal">
        <DialogHeader>
          <DialogTitle data-testid="text-verification-title">Verify This Report</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Report Preview */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-muted-foreground">Report to Verify:</h3>
            <div className="border rounded-lg p-4 space-y-2">
              {reportImageUrl && (
                <img
                  src={reportImageUrl}
                  alt="Report"
                  className="w-full h-48 object-cover rounded-lg"
                  data-testid="img-report-preview"
                />
              )}
              <h4 className="font-semibold" data-testid="text-report-title">{reportTitle}</h4>
              <p className="text-sm text-muted-foreground" data-testid="text-report-description">
                {reportDescription}
              </p>
            </div>
          </div>

          {/* Upload Verification Photo */}
          <div className="space-y-3">
            <Label className="text-base font-semibold flex items-center gap-2">
              <Camera className="w-4 h-4" />
              Upload Verification Photo
            </Label>
            <p className="text-sm text-muted-foreground">
              Take a photo of the location to verify this report
            </p>

            {uploadedImage ? (
              <div className="space-y-3">
                <img
                  src={uploadedImage}
                  alt="Verification"
                  className="w-full h-64 object-cover rounded-lg"
                  data-testid="img-verification-preview"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setUploadedImage(null)}
                  data-testid="button-change-photo"
                >
                  Change Photo
                </Button>
              </div>
            ) : (
              <ObjectUploader
                onGetUploadParameters={handleGetUploadParameters}
                onComplete={handleUploadSuccess}
                maxFileSize={10 * 1024 * 1024}
              >
                <Camera className="w-4 h-4 mr-2" />
                Upload Verification Photo
              </ObjectUploader>
            )}
          </div>

          {/* Comment */}
          <div className="space-y-2">
            <Label htmlFor="verification-comment">Comment (Optional)</Label>
            <Textarea
              id="verification-comment"
              placeholder="Add any observations or notes about this verification..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              data-testid="input-verification-comment"
            />
          </div>

          {/* Verification Actions */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Your Verification</Label>
            <div className="flex gap-3">
              <Button
                className="flex-1"
                variant={verificationChoice === "confirm" ? "default" : "outline"}
                onClick={() => {
                  setVerificationChoice("confirm");
                  handleSubmit(true);
                }}
                disabled={!uploadedImage || isSubmitting}
                data-testid="button-confirm-report"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Confirm Report
              </Button>
              <Button
                className="flex-1"
                variant={verificationChoice === "dispute" ? "destructive" : "outline"}
                onClick={() => {
                  setVerificationChoice("dispute");
                  handleSubmit(false);
                }}
                disabled={!uploadedImage || isSubmitting}
                data-testid="button-dispute-report"
              >
                <XCircle className="w-4 h-4 mr-2" />
                Dispute Report
              </Button>
            </div>
            {!uploadedImage && (
              <p className="text-xs text-muted-foreground text-center">
                Upload a verification photo to enable verification
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
