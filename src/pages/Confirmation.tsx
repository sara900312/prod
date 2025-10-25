import { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, CheckCircle, Mail, Phone } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

const Confirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    if (!location.state?.order) {
      navigate("/");
      return;
    }
    setOrder(location.state.order);
  }, [location, navigate]);

  if (!order) return null;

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

      {/* Confirmation Section */}
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
            </div>
            <CardTitle className="text-3xl">{t('confirmation.title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <p className="text-lg text-muted-foreground mb-4">
                {t('confirmation.thank_you')}, <span className="font-semibold text-foreground">{order.full_name}</span>!
              </p>
              <p className="text-muted-foreground">
                {t('confirmation.successMessage')}
              </p>
            </div>

            {/* Order Details */}
            <div className="bg-secondary/50 p-6 rounded-lg space-y-4">
              <div className="text-center mb-4">
                <p className="text-sm text-muted-foreground">{t('confirmation.orderNumber')}</p>
                <p className="text-2xl font-bold text-primary">{order.order_number}</p>
              </div>

              <div className="grid gap-3 text-sm">
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">{t('confirmation.email')}:</span>
                  <span className="font-medium">{order.email}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">{t('confirmation.phone')}:</span>
                  <span className="font-medium">{order.phone}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">{t('confirmation.academicLevel')}:</span>
                  <span className="font-medium capitalize">{order.academic_level}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">{t('confirmation.university')}:</span>
                  <span className="font-medium">{order.university_name}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">{t('confirmation.department')}:</span>
                  <span className="font-medium">{order.college_department}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">{t('confirmation.researchTopic')}:</span>
                  <span className="font-medium">{order.research_topic}</span>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">{t('confirmation.nextSteps')}</h3>
              <div className="space-y-3">
                <div className="flex gap-3">
                  <Mail className="h-5 w-5 text-accent mt-0.5" />
                  <div>
                    <p className="font-medium">{t('confirmation.emailConfirmation')}</p>
                    <p className="text-sm text-muted-foreground">
                      {t('confirmation.emailConfirmationDesc', { email: order.email })}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Phone className="h-5 w-5 text-accent mt-0.5" />
                  <div>
                    <p className="font-medium">{t('confirmation.contactYou')}</p>
                    <p className="text-sm text-muted-foreground">
                      {t('confirmation.contactDesc')}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button asChild className="flex-1">
                <Link to="/">{t('confirmation.returnHome')}</Link>
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <Link to="/request">{t('confirmation.submitAnother')}</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Confirmation;
