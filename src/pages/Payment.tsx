import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Upload, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { supabase } from "@/integrations/supabase/client";

const Payment = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestData, setRequestData] = useState<any>(null);
  const [paymentReceipt, setPaymentReceipt] = useState<File | null>(null);

  useEffect(() => {
    const data = sessionStorage.getItem("researchRequestData");
    if (!data) {
      toast({
        title: t('payment.noRequestData'),
        description: t('payment.noRequestDataError'),
        variant: "destructive",
      });
      navigate("/request");
      return;
    }
    setRequestData(JSON.parse(data));
  }, [navigate, toast, t]);

  const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: t('payment.fileTooLarge'),
          description: t('payment.fileSizeError'),
          variant: "destructive",
        });
        return;
      }
      setPaymentReceipt(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!paymentReceipt) {
      toast({
        title: t('payment.receiptRequired'),
        description: t('payment.receiptError'),
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      let paymentReceiptUrl = null;

      // Upload payment receipt
      if (paymentReceipt) {
        const fileExt = paymentReceipt.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random()}.${fileExt}`;
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('payment-receipts')
          .upload(fileName, paymentReceipt);

        if (uploadError) throw uploadError;
        
        const { data: { publicUrl } } = supabase.storage
          .from('payment-receipts')
          .getPublicUrl(fileName);
        
        paymentReceiptUrl = publicUrl;
      }

      // Insert order into database
      const { data: orderData, error: orderError } = await supabase
        .from('research_orders')
        .insert({
          order_number: `ORD-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          full_name: requestData.fullName,
          email: requestData.email,
          phone: requestData.phone,
          academic_level: requestData.academicLevel as "bachelor" | "master" | "phd" | "seminar",
          university_name: requestData.universityName,
          college_department: requestData.collegeDepartment,
          research_topic: requestData.researchTopic,
          additional_notes: requestData.additionalNotes || null,
          payment_receipt_url: paymentReceiptUrl,
          status: 'pending' as const,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Clear session storage
      sessionStorage.removeItem("researchRequestData");
      
      // Navigate to confirmation with order data
      navigate("/confirmation", { state: { order: orderData } });

      toast({
        title: t('common.success'),
        description: "Your order has been submitted successfully",
      });

    } catch (error: any) {
      console.error("Error submitting order:", error);
      toast({
        title: t('payment.submissionFailed'),
        description: error.message || t('payment.submissionError'),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!requestData) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-primary">{t('header.title')}</h1>
          </div>
          <LanguageSwitcher />
        </div>
      </header>

      {/* Payment Section */}
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">{t('payment.title')}</CardTitle>
            <CardDescription>
              {t('payment.description')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Order Summary */}
            <div className="bg-secondary/50 p-6 rounded-lg space-y-3">
              <h3 className="text-lg font-semibold">{t('payment.orderSummary')}</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('payment.name')}:</span>
                  <span className="font-medium">{requestData.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('payment.email')}:</span>
                  <span className="font-medium">{requestData.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('payment.academicLevel')}:</span>
                  <span className="font-medium capitalize">{requestData.academicLevel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('payment.university')}:</span>
                  <span className="font-medium">{requestData.universityName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('payment.researchTopic')}:</span>
                  <span className="font-medium">{requestData.researchTopic}</span>
                </div>
              </div>
            </div>

            {/* Payment Instructions */}
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 bg-accent/10 border border-accent/30 rounded-lg">
                <CreditCard className="h-6 w-6 text-accent mt-0.5" />
                <div>
                  <h4 className="font-semibold mb-2">{t('payment.paymentRequired')}</h4>
                  <p className="text-sm text-muted-foreground">
                    {t('payment.paymentInstructions')}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="receipt">{t('payment.receipt')} *</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="receipt"
                      type="file"
                      onChange={handleReceiptChange}
                      accept="image/*,.pdf"
                      required
                      className="cursor-pointer"
                    />
                    <Upload className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t('payment.uploadReceipt')}
                  </p>
                  {paymentReceipt && (
                    <p className="text-sm text-accent">{t('requestForm.selected')}: {paymentReceipt.name}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={isSubmitting || !paymentReceipt}
                >
                  {isSubmitting ? t('payment.submitting') : t('payment.submitOrder')}
                </Button>
              </form>
            </div>

            <div className="text-center text-sm text-muted-foreground">
              <p>{t('payment.confirmationEmail')}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Payment;
