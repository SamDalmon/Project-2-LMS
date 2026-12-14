import styles from "./UserCard.module.css";
import React from "react";
import { AccountCircle } from "@mui/icons-material";
import { Stack, Button } from "@mui/material";
import DeleteConfirmationButton from "../DeleteConfirmationButton";
import { usePendingAction } from "../../hooks/usePendingAction";
import { USER_STATUS } from "../../constants";

const STATUS_ICON_CLASS = {
  [USER_STATUS.ACTIVE]: styles.statusActive,
  [USER_STATUS.PENDING]: styles.statusPending,
  [USER_STATUS.REJECTED]: styles.statusRejected,
};

export default function UserCard({
  user,
  onEdit,
  onDelete,
  onApprove,
  onReject,
  isCurrentUser,
}) {
  const [pendingReject, reject] = usePendingAction(onReject);
  const [pendingApprove, approve] = usePendingAction(onApprove);

  const userInfo = {
    username: user.username,
    email: user.email,
    fullName: `${user.first_name} ${user.last_name}`,
    role: user.role,
  };

  const handleReject = () => reject(user);
  const handleApprove = () => approve(user);

  const statusIconClass = STATUS_ICON_CLASS[user.status] ?? "";

  return (
    <div className={styles.cardContainer}>
      <div className={styles.accountIconContainer}>
        <AccountCircle
          className={`${styles.accountIcon} ${statusIconClass}`}
          sx={{ fontSize: "50px" }}
        />
        {isCurrentUser && <p>(You)</p>}
      </div>
      <dl className={styles.userInfoContainer}>
        {Object.entries(userInfo).map(([key, value]) => (
          <React.Fragment key={key}>
            <dt className={styles.infoKey}>{key}</dt>
            <dd className={styles.infoValue}>{value}</dd>
          </React.Fragment>
        ))}
      </dl>
      <Stack
        className={styles.buttonContainer}
        spacing={0.5}
        direction="column"
        sx={{ width: "90px" }}
      >
        {user.status === USER_STATUS.PENDING && (
          <>
            <Button
              id="approve-button"
              onClick={() => handleApprove()}
              variant="contained"
              loading={pendingApprove}
              disabled={pendingReject}
              sx={{ backgroundColor: "var(--primary-theme)" }}
            >
              Approve
            </Button>
            <Button
              id="reject-button"
              onClick={() => handleReject()}
              variant="contained"
              loading={pendingReject}
              disabled={pendingApprove}
              sx={{ backgroundColor: "var(--secondary-theme)" }}
            >
              Reject
            </Button>
          </>
        )}
        {user.status !== USER_STATUS.PENDING && (
          <>
            <Button
              id="edit-button"
              onClick={onEdit}
              variant="contained"
              sx={{
                backgroundColor: "var(--button-grey)",
              }}
            >
              Edit
            </Button>
            {!isCurrentUser && (
              <DeleteConfirmationButton
                deleteSx={{
                  color: "white",
                  backgroundColor: "var(--delete-button-red)",
                }}
                cancelSx={{
                  color: "white",
                  backgroundColor: "var(--button-grey)",
                }}
                title={`Delete User ${userInfo.fullName}?`}
                description={`Are you sure you want to delete the user ${userInfo.fullName}?`}
                onConfirm={onDelete}
              />
            )}
          </>
        )}
      </Stack>
    </div>
  );
}
