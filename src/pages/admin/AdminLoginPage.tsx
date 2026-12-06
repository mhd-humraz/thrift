import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { SeoHead } from '@/components/common/SeoHead';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/admin/login`,
        });
        if (error) throw error;
        toast.success('Password reset link sent to your email.');
        setMode('login');
      } else {
        await signIn(email, password);
        toast.success('Signed in');
        navigate('/admin');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101010] text-[#F5F3ED] flex items-center justify-center p-4">
      <SeoHead title="Admin Login" canonicalPath="/admin/login" />
      <div className="max-w-md w-full bg-[#F5F3ED] text-[#101010] border-2 border-[#C4FF45] p-8 brutal-shadow space-y-6">
        <div>
          <p className="font-mono text-xs uppercase text-[#2455FF]">Thrift Brands</p>
          <h1 className="font-display text-4xl uppercase">
            {mode === 'login' ? 'Admin Login' : 'Reset Password'}
          </h1>
          <p className="text-xs text-[#737373] mt-1">
            Authorized store owners only. Public registration is disabled.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="font-mono text-xs uppercase block mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#101010] bg-white text-sm"
            />
          </div>

          {mode === 'login' && (
            <div>
              <label className="font-mono text-xs uppercase block mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#101010] bg-white text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#101010] text-[#C4FF45] font-heading font-bold text-sm uppercase tracking-wider hover:bg-[#2455FF] hover:text-white transition-colors"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Send Reset Email'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setMode(mode === 'login' ? 'forgot' : 'login')}
          className="font-mono text-xs underline text-[#737373] hover:text-[#101010]"
        >
          {mode === 'login' ? 'Forgot password?' : 'Back to login'}
        </button>
      </div>
    </div>
  );
}
