import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { z } from "zod";

const formSchema = z.object({
  fullName: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Invalid email address").max(255),
  phone: z.string().trim().min(10, "Phone number must be at least 10 digits").max(20),
  academicLevel: z.enum(["bachelor", "master", "phd", "seminar"]),
  universityName: z.string().trim().min(2, "University name required").max(200),
  collegeDepartment: z.string().trim().min(2, "College/Department required").max(200),
  researchTopic: z.string().trim().min(5, "Research topic required").max(500),
  additionalNotes: z.string().max(2000).optional(),
});

const RequestForm = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    academicLevel: "",
    universityName: "",
    collegeDepartment: "",
    researchTopic: "",
    additionalNotes: "",
  });
  
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: t('requestForm.fileTooLarge'),
          description: t('requestForm.fileSizeError'),
          variant: "destructive",
        });
        return;
      }
      setAttachmentFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Validate form data
      const validated = formSchema.parse(formData);
      
      setIsSubmitting(true);
      
      // Store in session storage to pass to payment page
      sessionStorage.setItem("researchRequestData", JSON.stringify({
        ...validated,
        attachmentFile: attachmentFile?.name || null,
      }));
      
      // If there's an attachment, also store it temporarily
      if (attachmentFile) {
        // In a real app, you might upload this to a temporary storage
        // For now, we'll just pass the filename
        sessionStorage.setItem("attachmentFileName", attachmentFile.name);
      }
      
      navigate("/payment");
      
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: t('requestForm.validationError'),
          description: error.errors[0].message,
          variant: "destructive",
        });
      } else {
        toast({
          title: t('requestForm.error'),
          description: t('requestForm.errorMessage'),
          variant: "destructive",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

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

      {/* Form Section */}
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">{t('requestForm.title')}</CardTitle>
            <CardDescription>
              {t('requestForm.description')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t('requestForm.personalInfo')}</h3>

                <div className="space-y-2">
                  <Label htmlFor="fullName">{t('requestForm.fullName')} *</Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange("fullName", e.target.value)}
                    placeholder={t('requestForm.placeholders.fullName')}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">{t('requestForm.email')} *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder={t('requestForm.placeholders.email')}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">{t('requestForm.phone')} *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    placeholder={t('requestForm.placeholders.phone')}
                    required
                  />
                </div>
              </div>

              {/* Academic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t('requestForm.academicInfo')}</h3>

                <div className="space-y-2">
                  <Label htmlFor="academicLevel">{t('requestForm.academicLevel')} *</Label>
                  <Select
                    value={formData.academicLevel}
                    onValueChange={(value) => handleInputChange("academicLevel", value)}
                    required
                  >
                    <SelectTrigger id="academicLevel">
                      <SelectValue placeholder={t('requestForm.selectLevel')} />
                    </SelectTrigger>
                    <SelectContent className="bg-popover">
                      <SelectItem value="bachelor">{t('requestForm.bachelor')}</SelectItem>
                      <SelectItem value="master">{t('requestForm.master')}</SelectItem>
                      <SelectItem value="phd">{t('requestForm.phd')}</SelectItem>
                      <SelectItem value="seminar">{t('requestForm.seminar')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="universityName">{t('requestForm.universityName')} *</Label>
                  <Input
                    id="universityName"
                    value={formData.universityName}
                    onChange={(e) => handleInputChange("universityName", e.target.value)}
                    placeholder={t('requestForm.placeholders.universityName')}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="collegeDepartment">{t('requestForm.collegeDepartment')} *</Label>
                  <Input
                    id="collegeDepartment"
                    value={formData.collegeDepartment}
                    onChange={(e) => handleInputChange("collegeDepartment", e.target.value)}
                    placeholder={t('requestForm.placeholders.collegeDepartment')}
                    required
                  />
                </div>
              </div>

              {/* Research Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t('requestForm.researchDetails')}</h3>

                <div className="space-y-2">
                  <Label htmlFor="researchTopic">{t('requestForm.researchTopic')} *</Label>
                  <Input
                    id="researchTopic"
                    value={formData.researchTopic}
                    onChange={(e) => handleInputChange("researchTopic", e.target.value)}
                    placeholder={t('requestForm.placeholders.researchTopic')}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="additionalNotes">{t('requestForm.additionalNotes')}</Label>
                  <Textarea
                    id="additionalNotes"
                    value={formData.additionalNotes}
                    onChange={(e) => handleInputChange("additionalNotes", e.target.value)}
                    placeholder={t('requestForm.placeholders.additionalNotes')}
                    rows={5}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="attachment">{t('requestForm.attachment')}</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="attachment"
                      type="file"
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx"
                      className="cursor-pointer"
                    />
                    <Upload className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t('requestForm.fileInfo')}
                  </p>
                  {attachmentFile && (
                    <p className="text-sm text-accent">{t('requestForm.selected')}: {attachmentFile.name}</p>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? t('requestForm.processing') : t('requestForm.submit')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RequestForm;
