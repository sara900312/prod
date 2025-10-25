import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GraduationCap, LogOut, Eye, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface Order {
  id: string;
  order_number: string;
  full_name: string;
  email: string;
  phone: string;
  academic_level: string;
  university_name: string;
  college_department: string;
  research_topic: string;
  additional_notes: string | null;
  payment_receipt_url: string | null;
  status: string;
  created_at: string;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    checkAuth();
    fetchOrders();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/admin");
      return;
    }

    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', session.user.id)
      .eq('role', 'admin')
      .single();

    if (!roles) {
      navigate("/admin");
    }
  };

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('research_orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error: any) {
      toast({
        title: t('common.error'),
        description: t('adminDashboard.fetchError'),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('research_orders')
        .update({ status: newStatus as "pending" | "confirmed" | "completed" })
        .eq('id', orderId);

      if (error) throw error;

      toast({
        title: t('adminDashboard.statusUpdated'),
        description: t('adminDashboard.statusUpdateSuccess'),
      });

      fetchOrders();
    } catch (error: any) {
      toast({
        title: t('common.error'),
        description: t('adminDashboard.updateError'),
        variant: "destructive",
      });
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm(t('adminDashboard.deleteConfirm'))) return;

    try {
      const { error } = await supabase
        .from('research_orders')
        .delete()
        .eq('id', orderId);

      if (error) throw error;

      toast({
        title: t('adminDashboard.orderDeleted'),
        description: t('adminDashboard.orderDeletedSuccess'),
      });

      fetchOrders();
    } catch (error: any) {
      toast({
        title: t('common.error'),
        description: t('adminDashboard.deleteError'),
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin");
    toast({
      title: t('adminDashboard.loggedOut'),
      description: t('adminDashboard.logoutSuccess'),
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'default';
      case 'confirmed':
        return 'secondary';
      case 'completed':
        return 'default';
      default:
        return 'default';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-primary">{t('adminDashboard.title')}</h1>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              {t('adminDashboard.logout')}
            </Button>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>{t('adminDashboard.researchOrders')}</CardTitle>
            <CardDescription>
              {t('adminDashboard.manageOrders')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">{t('adminDashboard.loading')}</div>
            ) : orders.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {t('adminDashboard.noOrders')}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('adminDashboard.orderNumber')}</TableHead>
                      <TableHead>{t('adminDashboard.name')}</TableHead>
                      <TableHead>{t('adminDashboard.email')}</TableHead>
                      <TableHead>{t('adminDashboard.phone')}</TableHead>
                      <TableHead>{t('adminDashboard.level')}</TableHead>
                      <TableHead>{t('adminDashboard.university')}</TableHead>
                      <TableHead>{t('adminDashboard.topic')}</TableHead>
                      <TableHead>{t('adminDashboard.status')}</TableHead>
                      <TableHead>{t('adminDashboard.actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.order_number}</TableCell>
                        <TableCell>{order.full_name}</TableCell>
                        <TableCell>{order.email}</TableCell>
                        <TableCell>{order.phone}</TableCell>
                        <TableCell className="capitalize">{order.academic_level}</TableCell>
                        <TableCell>{order.university_name}</TableCell>
                        <TableCell className="max-w-xs truncate">{order.research_topic}</TableCell>
                        <TableCell>
                          <Select
                            value={order.status}
                            onValueChange={(value) => handleStatusChange(order.id, value)}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue>
                                <Badge variant={getStatusColor(order.status)} className="capitalize">
                                  {order.status}
                                </Badge>
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent className="bg-popover">
                              <SelectItem value="pending">{t('adminDashboard.pending')}</SelectItem>
                              <SelectItem value="confirmed">{t('adminDashboard.confirmed')}</SelectItem>
                              <SelectItem value="completed">{t('adminDashboard.completed')}</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedOrder(order);
                                setIsDialogOpen(true);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteOrder(order.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Order Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t('adminDashboard.orderDetails')}</DialogTitle>
            <DialogDescription>
              {t('adminDashboard.completeInformation')}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{t('adminDashboard.orderNumberLabel')}</p>
                  <p className="font-semibold">{selectedOrder.order_number}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('adminDashboard.status')}</p>
                  <Badge variant={getStatusColor(selectedOrder.status)} className="capitalize">
                    {t(`adminDashboard.${selectedOrder.status}`)}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('adminDashboard.fullName')}</p>
                  <p className="font-semibold">{selectedOrder.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('adminDashboard.emailLabel')}</p>
                  <p className="font-semibold">{selectedOrder.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('adminDashboard.phoneLabel')}</p>
                  <p className="font-semibold">{selectedOrder.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('adminDashboard.academicLevel')}</p>
                  <p className="font-semibold capitalize">{selectedOrder.academic_level}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('adminDashboard.universityLabel')}</p>
                  <p className="font-semibold">{selectedOrder.university_name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('adminDashboard.collegeDepartment')}</p>
                  <p className="font-semibold">{selectedOrder.college_department}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">{t('adminDashboard.researchTopic')}</p>
                <p className="font-semibold">{selectedOrder.research_topic}</p>
              </div>
              {selectedOrder.additional_notes && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{t('adminDashboard.additionalNotes')}</p>
                  <p className="text-sm whitespace-pre-wrap">{selectedOrder.additional_notes}</p>
                </div>
              )}
              {selectedOrder.payment_receipt_url && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">{t('adminDashboard.paymentReceipt')}</p>
                  <Button
                    variant="outline"
                    onClick={() => window.open(selectedOrder.payment_receipt_url!, '_blank')}
                  >
                    {t('adminDashboard.viewReceipt')}
                  </Button>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground">{t('adminDashboard.submittedAt')}</p>
                <p className="text-sm">
                  {new Date(selectedOrder.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
