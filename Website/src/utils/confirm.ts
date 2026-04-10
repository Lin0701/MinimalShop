import Swal from 'sweetalert2';

export const showConfirm = async (title: string, text: string, icon: 'warning' | 'error' | 'success' | 'info' = 'warning') => {
  return Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonText: '確定',
    cancelButtonText: '取消',
    confirmButtonColor: '#1A1A1A', // var(--color-accent)
    cancelButtonColor: '#888888', // var(--color-text-light)
    background: '#FFFFFF',
    color: '#333333',
    reverseButtons: true,
    padding: '2rem',
    customClass: {
      popup: 'swal-minimal-popup',
      title: 'swal-minimal-title',
      confirmButton: 'swal-minimal-confirm',
      cancelButton: 'swal-minimal-cancel'
    }
  });
};
