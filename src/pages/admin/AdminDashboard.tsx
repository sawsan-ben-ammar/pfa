import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  Shield, 
  Clock, 
  Upload, 
  ArrowRight,
  TrendingUp,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { useMemo } from 'react';
import { useAdminFiles } from '@/contexts/AdminFilesContext';

export default function AdminDashboard() {
  const { files, activities } = useAdminFiles();

  const stats = useMemo(() => {
    const total = files.length;
    const anonymized = files.filter((file) => file.status === 'anonymized').length;
    const pending = files.filter((file) => file.status === 'uploaded').length;
    const storageBytes = files.reduce((sum, file) => sum + file.size, 0);
    const storageMb = storageBytes / (1024 * 1024);
    const storageDisplay = storageMb >= 1 ? `${storageMb.toFixed(1)} MB` : `${(storageBytes / 1024).toFixed(1)} KB`;

    return [
      { label: 'Total Files', value: total.toString(), change: 'Live', icon: FileText, gradient: 'gradient-primary' },
      { label: 'Pending Review', value: pending.toString(), change: 'Awaiting action', icon: Clock, gradient: 'gradient-warning' },
      { label: 'Anonymized', value: anonymized.toString(), change: 'Ready for use', icon: Shield, gradient: 'gradient-success' },
      { label: 'Storage Used', value: storageDisplay, change: 'Current total', icon: TrendingUp, gradient: 'gradient-secondary' },
    ];
  }, [files]);

  const recentActivity = useMemo(() => {
    return activities.slice(0, 6).map((activity) => ({
      id: activity.id,
      action:
        activity.action === 'upload'
          ? 'File uploaded'
          : activity.action === 'anonymize'
          ? 'File anonymized'
          : 'File deleted',
      file: activity.fileName,
      status: 'complete' as const,
      time: new Date(activity.timestamp).toLocaleString(),
    }));
  }, [activities]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage and anonymize medical documents</p>
        </div>
        <div className="flex gap-3">
          <Link to="/admin/upload">
            <Button className="gradient-primary text-primary-foreground">
              <Upload className="mr-2 h-4 w-4" />
              Upload Files
            </Button>
          </Link>
          <Link to="/admin/anonymize">
            <Button variant="outline">
              <Shield className="mr-2 h-4 w-4" />
              Anonymize
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="shadow-card hover:shadow-card-hover transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
                  <p className="text-sm text-muted-foreground mt-1">{stat.change}</p>
                </div>
                <div className={`h-12 w-12 rounded-xl ${stat.gradient} flex items-center justify-center`}>
                  <stat.icon className="h-6 w-6 text-primary-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <Card className="lg:col-span-2 shadow-card">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest file operations and anonymization tasks</CardDescription>
          </CardHeader>
          <CardContent>
            {recentActivity.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-8">
                No recent activity yet. Upload a file to get started.
              </div>
            ) : (
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between p-4 bg-muted/50 rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg flex items-center justify-center gradient-success">
                        {activity.status === 'complete' ? (
                          <CheckCircle className="h-5 w-5 text-primary-foreground" />
                        ) : activity.status === 'pending' ? (
                          <Clock className="h-5 w-5 text-primary-foreground" />
                        ) : (
                          <AlertCircle className="h-5 w-5 text-primary-foreground" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{activity.action}</p>
                        <p className="text-sm text-muted-foreground">{activity.file}</p>
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">{activity.time}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks at your fingertips</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link to="/admin/upload" className="block">
              <Button variant="outline" className="w-full justify-between">
                Upload New Files
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/admin/anonymize" className="block">
              <Button variant="outline" className="w-full justify-between">
                Process Pending Files
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/admin/files" className="block">
              <Button variant="outline" className="w-full justify-between">
                Manage All Files
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/admin/settings" className="block">
              <Button variant="outline" className="w-full justify-between">
                Account Settings
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
