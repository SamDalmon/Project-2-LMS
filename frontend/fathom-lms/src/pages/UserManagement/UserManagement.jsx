import styles from "./UserManagement.module.css";
import UserCard from "../../components/UserCard/UserCard";
import EditUserCard from "../../components/EditUserCard/EditUserCard";
import MainLayout from "../../layouts/MainLayout/MainLayout";
import { useEffect, useState } from "react";
import { usersApi } from "../../api/usersAPI";
import { isRequestCanceled } from "../../api/apiClient";
import { useAuth } from "../../context/AuthContext";
import { runApiAction } from "../../utils/runApiAction";
import { USER_STATUS } from "../../constants";

export default function UserManagement() {
  const { user, fetchCurrentUser } = useAuth();
  const currentUserId = user.pk;
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState(null);

  //Fetch all users
  useEffect(() => {
    const controller = new AbortController();

    async function fetchUsers() {
      setLoading(true);
      setError(null);

      try {
        const data = await usersApi.getAllUsers(controller.signal);
        setUsers(data);
      } catch (err) {
        if (!isRequestCanceled(err)) {
          setError(err);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();

    return () => controller.abort();
  }, []);

  //Move current user to the start of the users list
  useEffect(() => {
    async function moveYouToTop() {
      const userPos = users.findIndex((user) => user.pk === currentUserId);
      setUsers((prevUsers) => {
        prevUsers.unshift(users.splice(userPos, 1)[0]);
      });
    }

    if (users && users[0]?.pk !== currentUserId) {
      moveYouToTop();
    }
  }, [users, currentUserId]);

  const handleUserUpdate = (updatedUser) => {
    setUsers((prevUsers) => {
      return prevUsers.map((user) => {
        return user.pk === updatedUser.pk ? updatedUser : user;
      });
    });
  };

  const handleApprove = async (user) => {
    await runApiAction(() => usersApi.approveUser(user), {
      errorMessage: `Approving user ${user.first_name} ${user.last_name} failed`,
      onSuccess: () => {
        handleUserUpdate({ ...user, status: USER_STATUS.ACTIVE });
      },
    });
  };

  const handleReject = async (user) => {
    await runApiAction(() => usersApi.rejectUser(user), {
      errorMessage: `Rejecting user ${user.first_name} ${user.last_name} failed`,
      onSuccess: () =>
        handleUserUpdate({ ...user, status: USER_STATUS.REJECTED }),
    });
  };

  const handleUserEdit = async (updatedUser) => {
    await runApiAction(() => usersApi.updateUser(updatedUser), {
      successMessage: `Updating user ${updatedUser.username} succeeded`,
      errorMessage: `Updating user ${updatedUser.username} failed`,
      onSuccess: () => {
        handleUserUpdate(updatedUser);
        setEditingId(null);
        if (updatedUser.pk === user.pk) {
          fetchCurrentUser();
        }
      },
    });
  };

  const handleCancel = () => setEditingId(null);

  const handleDelete = async (deleteUser) => {
    const fullName = `${deleteUser.first_name} ${deleteUser.last_name}`;
    await runApiAction(() => usersApi.deleteUser(deleteUser.pk), {
      successMessage: `User ${fullName} has been deleted successfully!`,
      errorMessage: `User ${fullName} failed to be deleted!`,
      onSuccess: () => {
        setUsers((prevUsers) => {
          return prevUsers.filter((user) => user.pk !== deleteUser.pk);
        });
      },
    });
  };

  if (loading) return <h2>Loading Users...</h2>;
  if (error) return <h2>Error: {error.message}</h2>;

  return (
    <MainLayout
      content={
        <div className={styles.usersContainer}>
          {users?.map((user) =>
            editingId !== user.pk ? (
              <UserCard
                key={user.pk}
                user={user}
                onEdit={() => setEditingId(user.pk)}
                onDelete={() => handleDelete(user)}
                onApprove={handleApprove}
                onReject={handleReject}
                isCurrentUser={currentUserId === user.pk}
              />
            ) : (
              <EditUserCard
                key={user.pk}
                initialUser={user}
                onSave={handleUserEdit}
                onCancel={handleCancel}
                isCurrentUser={currentUserId === user.pk}
              />
            ),
          )}
        </div>
      }
    />
  );
}
