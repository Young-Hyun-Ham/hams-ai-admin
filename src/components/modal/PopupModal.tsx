import ConfirmModal, {
  ConfirmModalProps,
} from '@/components/modal/ConfirmModal';

export default function PopupModal({
  open,
  title,
  message,
  onConfirm,
  onCancel,
  confirmButton = 'OK',
  type = 'POPUP',
  options = { size: 'md' },
}: ConfirmModalProps) {
  return (
    <ConfirmModal
      open={open}
      title={title}
      message={message}
      onConfirm={onConfirm}
      onCancel={onCancel}
      confirmButton={confirmButton}
      type={type}
      options={options}
    />
  );
}
