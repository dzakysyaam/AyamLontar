import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UtensilsCrossed, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Footer } from '@/components/Footer';
import { toast } from '@/hooks/use-toast';

const POS_LOGIN_KEY = 'pos_logged_in';

export default function POSLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Prevent access to login page if already logged in
  useEffect(() => {
    const isLoggedIn = localStorage.getItem(POS_LOGIN_KEY);
    if (isLoggedIn === 'true') {
      navigate('/pos/dashboard');
    }
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast({
        title: 'Error',
        description: 'Email dan password wajib diisi',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    // Simulate login
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Demo login - in production this would be authenticated
    if (email === 'admin@ayamloncat.com' && password === 'admin123') {
      localStorage.setItem(POS_LOGIN_KEY, 'true');
      toast({
        title: 'Login Berhasil',
        description: 'Selamat datang, Admin!',
      });
      navigate('/pos/dashboard');
    } else if (email === 'karyawan@ayamloncat.com' && password === 'karyawan123') {
      localStorage.setItem(POS_LOGIN_KEY, 'true');
      toast({
        title: 'Login Berhasil',
        description: 'Selamat datang, Karyawan!',
      });
      navigate('/pos/dashboard');
    } else {
      toast({
        title: 'Login Gagal',
        description: 'Email atau password salah',
        variant: 'destructive',
      });
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-sidebar flex flex-col">
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary mb-4">
              <UtensilsCrossed className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-display font-bold text-sidebar-foreground">
              Resto Ayam Loncat
            </h1>
            <p className="text-sidebar-foreground/60 mt-1">Point of Sale System</p>
          </div>

          {/* Login Form */}
          <div className="bg-card rounded-2xl shadow-xl border border-border p-6">
            <h2 className="text-xl font-bold text-center mb-6">Masuk ke POS</h2>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@ayamloncat.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                {isLoading ? 'Memproses...' : 'Masuk'}
              </Button>
            </form>

            {/* Demo Credentials */}
            <div className="mt-6 p-4 bg-muted rounded-xl text-sm">
              <p className="font-semibold mb-2">Demo Login:</p>
              <div className="space-y-1 text-muted-foreground">
                <p><strong>Admin:</strong> admin@ayamloncat.com / admin123</p>
                <p><strong>Karyawan:</strong> karyawan@ayamloncat.com / karyawan123</p>
              </div>
            </div>
          </div>

          <Button
            variant="ghost"
            className="w-full mt-4 text-sidebar-foreground/60 hover:text-sidebar-foreground"
            onClick={() => navigate('/')}
          >
            ← Kembali ke Halaman Utama
          </Button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
