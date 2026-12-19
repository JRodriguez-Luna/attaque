import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

type ModalProps = {
  children: ReactNode;
  isOpen: boolean | undefined;
  onClose: () => void;
};

export const Modal = ({ children, isOpen, onClose }: ModalProps) => {
  const modal = useRef<HTMLDialogElement>(null);

  // check to see if the modal is triggered for open or close.
  useEffect(() => {
    if (isOpen) {
      modal.current?.showModal();
    } else {
      modal.current?.close();
    }
  }, [isOpen]); // Dependency will check if isOpen is triggered

  // Do not render anything if modal is not triggered
  if (!isOpen) return null;

  return (
    // m-auto centers the dialog — <dialog> normally centers itself with margin: auto,
    // but Tailwind's Preflight resets margins to 0, so we restore it.
    <dialog
      className='m-auto w-[min(90vw,26rem)] rounded-lg relative p-6 bg-active border-muted border-2 backdrop:bg-black/50'
      onClose={onClose} // Esc
      ref={modal}
    >
      {/* Visual Cancellation */}
      <button
        type='button'
        onClick={onClose}
        aria-label='Close'
        className='absolute right-4 top-4 cursor-pointer text-red-500 hover:text-red-400'
      >
        <X size={20} />
      </button>
      {children}
    </dialog>
  );
};
