import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { usePendingAction } from "@/hooks/usePendingAction";

export default function DeleteConfirmationButton({
  deleteSx,
  cancelSx,
  title,
  description,
  onConfirm,
}) {
  const [open, setOpen] = useState(false);
  const [isDeleting, confirm] = usePendingAction(onConfirm);

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    if (isDeleting) return;
    setOpen(false);
  };

  const handleConfirm = async () => {
    await confirm();
    setOpen(false);
  };

  return (
    <>
      <Button variant="contained" sx={deleteSx} onClick={handleOpen}>
        Delete
      </Button>

      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby={title}
        aria-describedby={description}
      >
        <DialogTitle id="confirm-dialog-title">{title}</DialogTitle>
        <DialogContent>
          <DialogContentText>{description}</DialogContentText>
          <DialogActions>
            <Button onClick={handleClose} disabled={isDeleting} sx={cancelSx}>
              Cancel
            </Button>
            <Button onClick={handleConfirm} loading={isDeleting} sx={deleteSx}>
              Delete
            </Button>
          </DialogActions>
        </DialogContent>
      </Dialog>
    </>
  );
}
