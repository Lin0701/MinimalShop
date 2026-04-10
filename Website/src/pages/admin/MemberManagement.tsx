import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { Search, User as UserIcon, ShieldCheck, Mail, Calendar, CreditCard, Trash2, Tag } from 'lucide-react';
import { toast } from 'sonner';
import { showConfirm } from '../../utils/confirm';
import Pagination from '../../components/Pagination';

const MemberManagement: React.FC = () => {
  const { users, pagination, availableRoles, updateUser, currentUser, fetchUsers, fetchRoles } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeRoleName, setActiveRoleName] = useState('全部');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const params: any = {
      pageNumber: currentPage,
      pageSize: 10
    };
    if (searchTerm) params.searchTerm = searchTerm;
    if (activeRoleName !== '全部') params.roleName = activeRoleName;

    fetchUsers(params);
    fetchRoles();
  }, [currentPage, searchTerm, activeRoleName, fetchUsers, fetchRoles]);

  const toggleAccountStatus = async (id: string, currentStatus: boolean) => {
    await updateUser(id, { isActive: !currentStatus });
    toast.success(`帳號已${currentStatus ? '停用' : '啟用'}`);
    fetchUsers({ pageNumber: currentPage, pageSize: 10, searchTerm, roleName: activeRoleName !== '全部' ? activeRoleName : undefined });
  };

  const handleRoleToggle = async (userId: string, roleId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    if (userId === currentUser?.id) {
      toast.error('無法修改目前登入帳號的權限');
      return;
    }

    const currentRoleIds = user.roles.map(r => r.id);
    const newRoleIds = currentRoleIds.includes(roleId)
      ? currentRoleIds.filter(id => id !== roleId)
      : [...currentRoleIds, roleId];

    if (newRoleIds.length === 0) {
      toast.error('會員必須至少具備一個角色');
      return;
    }

    await updateUser(userId, { roleIds: newRoleIds });
    toast.success('權限已更新');
    fetchUsers({ pageNumber: currentPage, pageSize: 10, searchTerm, roleName: activeRoleName !== '全部' ? activeRoleName : undefined });
  };

  const handleDelete = async (id: string, name: string) => {
    if (id === currentUser?.id) {
      toast.error('無法刪除目前登入的帳號');
      return;
    }
    const result = await showConfirm('確定要刪除會員嗎？', `將永久移除「${name}」的會員資料與紀錄。`);
    if (result.isConfirmed) {
      // 這裡暫時沒實作 deleteUser 的 API 串接
      toast.error('功能尚未開放');
    }
  };

  return (
    <div className="admin-members fade-in">
      <div className="admin-filter-card" style={{
        backgroundColor: 'white', padding: '1.5rem', border: '1px solid #eee', borderRadius: '4px', marginBottom: '2rem'
      }}>
        <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
          <div style={{position: 'relative', maxWidth: '500px'}}>
            <Search size={18} style={{position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#aaa'}} />
            <input 
              placeholder="搜尋會員姓名或 Email..." 
              value={searchTerm}
              onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              style={{paddingLeft: '40px', width: '100%', fontSize: '0.9rem', border: '1px solid #eee', backgroundColor: '#fcfcfc', height: '42px'}}
            />
          </div>

          <div style={{display: 'flex', alignItems: 'center', gap: '1.5rem'}}>
            <span style={{fontSize: '0.75rem', fontWeight: 'bold', color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em'}}>快速篩選角色</span>
            <div style={{display: 'flex', gap: '0.4rem'}}>
              <button onClick={() => { setActiveRoleName('全部'); setCurrentPage(1); }} style={{
                padding: '4px 14px', fontSize: '0.75rem', borderRadius: '20px', border: '1px solid',
                borderColor: activeRoleName === '全部' ? 'var(--color-accent)' : '#eee',
                backgroundColor: activeRoleName === '全部' ? 'var(--color-accent)' : 'white',
                color: activeRoleName === '全部' ? 'white' : '#666', cursor: 'pointer'
              }}>全部</button>
              {availableRoles.map(role => (
                <button key={role.id} onClick={() => { setActiveRoleName(role.name); setCurrentPage(1); }} style={{
                  padding: '4px 14px', fontSize: '0.75rem', borderRadius: '20px', border: '1px solid',
                  borderColor: activeRoleName === role.name ? 'var(--color-accent)' : '#eee',
                  backgroundColor: activeRoleName === role.name ? 'var(--color-accent)' : 'white',
                  color: activeRoleName === role.name ? 'white' : '#666', cursor: 'pointer'
                }}>{role.description}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>會員資訊</th>
              <th>角色權限設定</th>
              <th>累計消費</th>
              <th>註冊日期</th>
              <th>狀態</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {users.length > 0 ? users.map((u) => (
              <tr key={u.id}>
                <td>
                  <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
                    <div style={{width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', fontWeight: 'bold'}}>
                      {u.name.charAt(0)}
                    </div>
                    <div>
                      <div style={{fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px'}}>
                        {u.name} {u.roles?.some(r => r.name === 'admin') && <ShieldCheck size={14} color="var(--color-accent)" />}
                      </div>
                      <div style={{fontSize: '0.75rem', color: '#888', display: 'flex', alignItems: 'center', gap: '4px'}}>
                        <Mail size={12} /> {u.email}
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <div style={{display: 'flex', gap: '4px', flexWrap: 'wrap'}}>
                    {availableRoles.map(role => {
                      const hasRole = u.roles?.some(r => r.id === role.id);
                      return (
                        <button 
                          key={role.id}
                          onClick={() => handleRoleToggle(u.id, role.id)}
                          style={{
                            padding: '2px 8px', borderRadius: '4px', fontSize: '0.7rem', cursor: 'pointer',
                            border: '1px solid',
                            borderColor: hasRole ? 'var(--color-accent)' : '#ddd',
                            backgroundColor: hasRole ? '#fff1f0' : 'white',
                            color: hasRole ? 'var(--color-accent)' : '#999',
                            display: 'flex', alignItems: 'center', gap: '4px'
                          }}
                        >
                          <Tag size={10} /> {role.description}
                        </button>
                      );
                    })}
                  </div>
                </td>
                <td>
                  <div style={{display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '500'}}>
                    <CreditCard size={14} color="#888" />
                    NT$ {(u.totalSpent || 0).toLocaleString()}
                  </div>
                </td>
                <td>
                  <div style={{fontSize: '0.8rem', color: '#666', display: 'flex', alignItems: 'center', gap: '4px'}}>
                    <Calendar size={12} /> {new Date(u.createdAt).toLocaleDateString()}
                  </div>
                </td>
                <td>
                  <button 
                    onClick={() => toggleAccountStatus(u.id, u.isActive)}
                    disabled={u.id === currentUser?.id}
                    style={{
                      padding: '2px 10px', borderRadius: '12px', fontSize: '0.7rem', border: 'none', cursor: 'pointer',
                      backgroundColor: u.isActive ? '#e6f4ea' : '#fff1f0',
                      color: u.isActive ? '#1e7e34' : '#d9534f',
                      fontWeight: 'bold', transition: 'all 0.2s'
                    }}
                  >
                    {u.isActive ? '正常' : '已停用'}
                  </button>
                </td>
                <td className="actions-cell">
                  <button 
                    className="btn-icon delete" 
                    onClick={() => handleDelete(u.id, u.name)}
                    disabled={u.id === currentUser?.id}
                    title="移除會員"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={6} style={{textAlign: 'center', padding: '4rem', color: '#aaa'}}>找不到相關會員</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination 
        currentPage={pagination.users.currentPage}
        totalPages={pagination.users.totalPages}
        totalCount={pagination.users.totalCount}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default MemberManagement;
