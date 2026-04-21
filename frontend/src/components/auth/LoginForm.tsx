import { LogIn } from 'lucide-react';
import type { LoginCredentials } from '../../types';
import { Alert } from '../common/Alert';

type LoginFormProps = {
  form: LoginCredentials;
  loading: boolean;
  error: string;
  onChange: (field: keyof LoginCredentials, value: string) => void;
  onSubmit: () => void;
};

export function LoginForm({ form, loading, error, onChange, onSubmit }: LoginFormProps) {
  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon"><LogIn size={26} /></div>
          <div>
            <h1>Huu WMS</h1>
            <p>Đăng nhập để quản lý kho và thao tác các nghiệp vụ WMS.</p>
          </div>
        </div>
        <div className="form-grid single">
          <label>
            Tên đăng nhập
            <input value={form.username} onChange={(e) => onChange('username', e.target.value)} />
          </label>
          <label>
            Mật khẩu
            <input type="password" value={form.password} onChange={(e) => onChange('password', e.target.value)} />
          </label>
        </div>
        <Alert message={error} />
        <button className="primary-btn full" onClick={onSubmit} disabled={loading}>
          {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
        <p className="hint">Tài khoản demo: admin / 123456</p>
      </div>
    </div>
  );
}
